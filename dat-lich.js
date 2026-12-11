"use strict";

const bookingForm = document.querySelector("#booking-form");
const bookingDate = document.querySelector("#visit-date");
const bookingMessage = document.querySelector("#booking-message");
const bookingDialog = document.querySelector("#booking-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogMessage = document.querySelector("#dialog-message");
const dialogSymbol = document.querySelector("#dialog-symbol");
const bookingCodeBox = document.querySelector("#booking-code-box");
const bookingCode = document.querySelector("#booking-code");

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function appointmentCode(date, existingCodes) {
  const [year, month, day] = date.split("-");
  const datePart = `${day}${month}${year}`;

  for (let attempt = 0; attempt < 10000; attempt += 1) {
    const randomNumber = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
    const code = `CC-${randomNumber}-${datePart}`;
    if (!existingCodes.has(code)) {
      return code;
    }
  }

  throw new Error("Không thể tạo mã lịch hẹn duy nhất. Vui lòng thử lại.");
}

function showBookingMessage(title, message, isError, code) {
  dialogTitle.textContent = title;
  dialogMessage.textContent = message;
  dialogSymbol.textContent = isError ? "!" : "✓";
  dialogSymbol.classList.toggle("dialog-symbol-warning", isError);
  bookingCodeBox.hidden = !code;
  bookingCode.textContent = code || "";
  bookingDialog.showModal();
}

bookingDate.min = localDateString(new Date());

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  bookingMessage.textContent = "";

  if (!bookingForm.reportValidity()) {
    return;
  }

  const formData = new FormData(bookingForm);
  const phone = String(formData.get("phone")).trim();
  const visitDate = String(formData.get("date"));
  const today = localDateString(new Date());

  if (!/^0\d{9}$/.test(phone)) {
    document.querySelector("#patient-phone").setCustomValidity("Số điện thoại phải có 10 chữ số và bắt đầu bằng 0.");
    document.querySelector("#patient-phone").reportValidity();
    return;
  }
  document.querySelector("#patient-phone").setCustomValidity("");

  if (visitDate < today) {
    bookingDate.setCustomValidity("Ngày khám không được nằm trong quá khứ.");
    bookingDate.reportValidity();
    return;
  }
  bookingDate.setCustomValidity("");

  try {
    const appointments = window.ClinicAppointments.getAll();
    const code = appointmentCode(visitDate, new Set(appointments.map((appointment) => appointment.code)));
    appointments.push({
      code,
      name: String(formData.get("name")).trim(),
      phone,
      email: String(formData.get("email")).trim(),
      department: String(formData.get("department")),
      date: visitDate,
      time: String(formData.get("time")),
      symptoms: String(formData.get("symptoms")).trim(),
      status: "Chờ xác nhận",
      createdAt: new Date().toISOString()
    });
    window.ClinicAppointments.saveAll(appointments);
    bookingForm.reset();
    bookingDate.min = localDateString(new Date());
    showBookingMessage("Đặt lịch thành công", "Lịch hẹn đã được lưu. Hãy lưu lại mã lịch để tiện tra cứu.", false, code);
  } catch (error) {
    showBookingMessage("Chưa thể lưu lịch hẹn", "Trình duyệt không thể lưu dữ liệu lịch hẹn. Vui lòng kiểm tra bộ nhớ trình duyệt và thử lại.", true);
    bookingMessage.textContent = error instanceof Error ? error.message : "Đã xảy ra lỗi khi lưu lịch hẹn.";
  }
});

document.querySelector("#patient-phone").addEventListener("input", (event) => {
  event.currentTarget.setCustomValidity("");
});
bookingDate.addEventListener("input", () => bookingDate.setCustomValidity(""));
document.querySelector("#dialog-close").addEventListener("click", () => bookingDialog.close());
bookingDialog.addEventListener("click", (event) => {
  if (event.target === bookingDialog) {
    bookingDialog.close();
  }
});
