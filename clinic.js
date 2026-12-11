"use strict";

window.ClinicAppointments = (() => {
  const storageKey = "carePointAppointments";
  const statuses = ["Chờ xác nhận", "Đã xác nhận", "Đã hủy"];

  function getAll() {
    const stored = localStorage.getItem(storageKey);

    if (stored === null) {
      return [];
    }

    const appointments = JSON.parse(stored);
    if (!Array.isArray(appointments)) {
      throw new Error("Dữ liệu lịch hẹn không đúng định dạng.");
    }

    return appointments;
  }

  function saveAll(appointments) {
    localStorage.setItem(storageKey, JSON.stringify(appointments));
  }

  function formatDate(dateString) {
    const parts = dateString.split("-");
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) {
      element.className = className;
    }
    if (text !== undefined) {
      element.textContent = text;
    }
    return element;
  }

  return { storageKey, statuses, getAll, saveAll, formatDate, createElement };
})();
