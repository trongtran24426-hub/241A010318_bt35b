"use strict";

const lookupForm = document.querySelector("#lookup-form");
const lookupPhone = document.querySelector("#lookup-phone");
const lookupMessage = document.querySelector("#lookup-message");
const lookupResults = document.querySelector("#lookup-results");
const patientAppointmentList = document.querySelector("#patient-appointment-list");
const cancelDialog = document.querySelector("#lookup-dialog");
let currentPhone = "";
let pendingCancellationCode = "";

function renderPatientAppointments() {
  let appointments;
  try {
    appointments = window.ClinicAppointments.getAll();
  } catch (error) {
    lookupMessage.textContent = error instanceof Error ? error.message : "Không thể đọc dữ liệu lịch hẹn.";
    lookupResults.hidden = true;
    return;
  }

  const matches = appointments
    .filter((appointment) => appointment.phone === currentPhone)
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));

  patientAppointmentList.replaceChildren();
  document.querySelector("#lookup-heading").textContent = `Tìm thấy ${matches.length} lịch hẹn`;
  lookupResults.hidden = false;

  if (matches.length === 0) {
    const empty = window.ClinicAppointments.createElement("div", "empty-state patient-empty");
    empty.append(
      window.ClinicAppointments.createElement("span", "", "⌕"),
      window.ClinicAppointments.createElement("h3", "", "Chưa tìm thấy lịch hẹn"),
      window.ClinicAppointments.createElement("p", "", "Kiểm tra lại số điện thoại hoặc đặt lịch khám mới.")
    );
    patientAppointmentList.append(empty);
    return;
  }

  matches.forEach((appointment) => {
    const card = window.ClinicAppointments.createElement("article", "patient-appointment-card");
    const cardTop = window.ClinicAppointments.createElement("div", "patient-card-top");
    const titleGroup = document.createElement("div");
    titleGroup.append(
      window.ClinicAppointments.createElement("span", "appointment-code-label", "MÃ LỊCH HẸN"),
      window.ClinicAppointments.createElement("strong", "code-cell", appointment.code)
    );
    const statusClass = appointment.status === "Đã xác nhận" ? "status-badge status-confirmed" : appointment.status === "Đã hủy" ? "status-badge status-cancelled" : "status-badge status-pending";
    cardTop.append(titleGroup, window.ClinicAppointments.createElement("span", statusClass, appointment.status));

    const details = window.ClinicAppointments.createElement("div", "patient-card-details");
    [
      ["Bệnh nhân", appointment.name],
      ["Chuyên khoa", appointment.department],
      ["Ngày khám", window.ClinicAppointments.formatDate(appointment.date)],
      ["Khung giờ", appointment.time],
      ["Triệu chứng", appointment.symptoms]
    ].forEach(([label, value]) => {
      const detail = window.ClinicAppointments.createElement("div", "patient-detail-item");
      detail.append(window.ClinicAppointments.createElement("span", "", label), window.ClinicAppointments.createElement("b", "", value));
      details.append(detail);
    });

    card.append(cardTop, details);
    if (appointment.status === "Chờ xác nhận") {
      const cancelButton = window.ClinicAppointments.createElement("button", "button button-quiet cancel-appointment", "Hủy lịch hẹn");
      cancelButton.type = "button";
      cancelButton.addEventListener("click", () => {
        pendingCancellationCode = appointment.code;
        document.querySelector("#cancel-description").textContent = `Bạn có chắc muốn hủy lịch ${appointment.code}?`;
        cancelDialog.showModal();
      });
      card.append(cancelButton);
    }
    patientAppointmentList.append(card);
  });
}

lookupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  lookupMessage.textContent = "";
  lookupPhone.setCustomValidity("");
  if (!lookupForm.reportValidity()) {
    return;
  }
  if (!/^0\d{9}$/.test(lookupPhone.value.trim())) {
    lookupPhone.setCustomValidity("Số điện thoại phải có 10 chữ số và bắt đầu bằng 0.");
    lookupPhone.reportValidity();
    return;
  }
  currentPhone = lookupPhone.value.trim();
  renderPatientAppointments();
});

document.querySelector("#cancel-dismiss").addEventListener("click", () => cancelDialog.close());
document.querySelector("#cancel-confirm").addEventListener("click", () => {
  try {
    const appointments = window.ClinicAppointments.getAll();
    const appointment = appointments.find((item) => item.code === pendingCancellationCode && item.phone === currentPhone);
    if (!appointment) {
      throw new Error("Không tìm thấy lịch hẹn cần hủy. Vui lòng tra cứu lại.");
    }
    if (appointment.status !== "Chờ xác nhận") {
      throw new Error("Chỉ có thể hủy lịch đang chờ xác nhận.");
    }
    appointment.status = "Đã hủy";
    window.ClinicAppointments.saveAll(appointments);
    cancelDialog.close();
    lookupMessage.textContent = `Đã hủy lịch ${appointment.code}.`;
    renderPatientAppointments();
  } catch (error) {
    lookupMessage.textContent = error instanceof Error ? error.message : "Không thể hủy lịch hẹn.";
    cancelDialog.close();
  }
});
lookupPhone.addEventListener("input", () => lookupPhone.setCustomValidity(""));
cancelDialog.addEventListener("click", (event) => {
  if (event.target === cancelDialog) {
    cancelDialog.close();
  }
});
window.addEventListener("storage", (event) => {
  if (event.key === window.ClinicAppointments.storageKey && currentPhone) {
    renderPatientAppointments();
  }
});
