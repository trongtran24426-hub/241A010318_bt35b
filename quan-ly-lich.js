"use strict";

const appointmentRows = document.querySelector("#appointment-rows");
const appointmentSearch = document.querySelector("#appointment-search");
const dateSort = document.querySelector("#date-sort");
const adminMessage = document.querySelector("#admin-message");
const emptyState = document.querySelector("#empty-state");

function renderAppointments() {
  let appointments;
  try {
    appointments = window.ClinicAppointments.getAll();
  } catch (error) {
    adminMessage.textContent = error instanceof Error ? error.message : "Không thể đọc lịch hẹn.";
    appointmentRows.replaceChildren();
    emptyState.hidden = false;
    return;
  }
  adminMessage.textContent = "";

  document.querySelector("#stat-total").textContent = appointments.length;
  document.querySelector("#stat-pending").textContent = appointments.filter((item) => item.status === "Chờ xác nhận").length;
  document.querySelector("#stat-confirmed").textContent = appointments.filter((item) => item.status === "Đã xác nhận").length;
  document.querySelector("#stat-cancelled").textContent = appointments.filter((item) => item.status === "Đã hủy").length;

  const searchTerm = appointmentSearch.value.trim().toLocaleLowerCase("vi");
  const filtered = appointments
    .filter((appointment) => appointment.phone.toLocaleLowerCase("vi").includes(searchTerm)
      || appointment.code.toLocaleLowerCase("vi").includes(searchTerm))
    .sort((a, b) => {
      const direction = dateSort.value === "ascending" ? 1 : -1;
      return direction * `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
    });

  document.querySelector("#results-count").textContent = `Đang hiển thị ${filtered.length} / ${appointments.length} lịch hẹn`;
  appointmentRows.replaceChildren();
  emptyState.hidden = filtered.length !== 0;

  filtered.forEach((appointment) => {
    const row = document.createElement("tr");
    const codeCell = window.ClinicAppointments.createElement("td", "code-cell", appointment.code);
    const nameCell = window.ClinicAppointments.createElement("td", "patient-cell", appointment.name);
    const phoneCell = window.ClinicAppointments.createElement("td", "", appointment.phone);
    const departmentCell = window.ClinicAppointments.createElement("td", "", appointment.department);
    const dateCell = window.ClinicAppointments.createElement(
      "td",
      "date-cell",
      `${window.ClinicAppointments.formatDate(appointment.date)} · ${appointment.time}`
    );
    const statusCell = document.createElement("td");
    const statusSelect = document.createElement("select");
    statusSelect.className = `status-select ${appointment.status === "Đã xác nhận" ? "status-confirmed" : appointment.status === "Đã hủy" ? "status-cancelled" : "status-pending"}`;
    statusSelect.setAttribute("aria-label", `Trạng thái lịch ${appointment.code}`);

    window.ClinicAppointments.statuses.forEach((status) => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      option.selected = status === appointment.status;
      statusSelect.append(option);
    });

    statusSelect.addEventListener("change", () => {
      try {
        const latestAppointments = window.ClinicAppointments.getAll();
        const current = latestAppointments.find((item) => item.code === appointment.code);
        if (!current) {
          throw new Error("Lịch hẹn không còn tồn tại. Vui lòng tải lại trang.");
        }
        current.status = statusSelect.value;
        window.ClinicAppointments.saveAll(latestAppointments);
        renderAppointments();
      } catch (error) {
        adminMessage.textContent = error instanceof Error ? error.message : "Không thể cập nhật trạng thái lịch hẹn.";
        renderAppointments();
      }
    });

    statusCell.append(statusSelect);
    row.append(codeCell, nameCell, phoneCell, departmentCell, dateCell, statusCell);
    appointmentRows.append(row);
  });
}

appointmentSearch.addEventListener("input", renderAppointments);
dateSort.addEventListener("change", renderAppointments);
window.addEventListener("storage", (event) => {
  if (event.key === window.ClinicAppointments.storageKey) {
    renderAppointments();
  }
});

renderAppointments();
