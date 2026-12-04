const adminUsername = "admin123";
const adminPassword = "Admin@123";
const registrationStorageKey = "goc-nho-user-registrations";
const legacyRegistrationStorageKey = "goc-nho-user-registration";

const loginCard = document.querySelector(".admin-login-card");
const loginForm = document.querySelector("#admin-login-form");
const loginStatus = document.querySelector("#admin-login-status");
const dashboard = document.querySelector(".admin-dashboard");
const accountList = document.querySelector("#account-list");
const accountCount = document.querySelector("#account-count");
const dataStatus = document.querySelector("#admin-data-status");
const emptyAccounts = document.querySelector("#empty-accounts");

function parseRegistrationData(value) {
  let parsed;
  try {
    parsed = JSON.parse(value);
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new DOMException("Stored registration data is invalid.", "DataError");
    }
    throw error;
  }

  if (!Array.isArray(parsed)) {
    throw new DOMException("Stored registration data is not a list.", "DataError");
  }

  return parsed.map((registration) => {
    const verifier = registration?.passwordVerifier;
    if (
      !registration ||
      typeof registration.name !== "string" ||
      typeof registration.email !== "string" ||
      typeof registration.registeredAt !== "string" ||
      typeof verifier?.salt !== "string" ||
      typeof verifier?.hash !== "string"
    ) {
      throw new DOMException("Stored registration data is invalid.", "DataError");
    }

    return {
      ...registration,
      id: registration.id || verifier.salt,
    };
  });
}

function readRegistrations() {
  const savedList = window.localStorage.getItem(registrationStorageKey);
  if (savedList !== null) {
    return parseRegistrationData(savedList);
  }

  const legacyEntry = window.localStorage.getItem(legacyRegistrationStorageKey);
  if (legacyEntry === null) {
    return [];
  }

  let legacyRegistration;
  try {
    legacyRegistration = JSON.parse(legacyEntry);
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new DOMException("Stored registration data is invalid.", "DataError");
    }
    throw error;
  }
  return parseRegistrationData(JSON.stringify([legacyRegistration]));
}

function setStorageError(error, statusElement) {
  if (!(error instanceof DOMException)) {
    throw error;
  }

  if (error.name === "DataError") {
    statusElement.textContent = "Dữ liệu đăng ký lưu trên thiết bị bị lỗi hoặc không đúng định dạng.";
  } else if (error.name === "SecurityError") {
    statusElement.textContent = "Trình duyệt đang chặn truy cập LocalStorage.";
  } else {
    statusElement.textContent = "Không thể đọc hoặc cập nhật dữ liệu tài khoản trên thiết bị này.";
  }
  statusElement.className = "form-status is-error";
  console.error("Could not access locally stored registrations.", error);
}

function createCell(text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  return cell;
}

function formatRegistrationDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Không rõ";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

function renderRegistrations() {
  try {
    const registrations = readRegistrations();
    const rows = document.createDocumentFragment();

    for (const registration of registrations.slice().reverse()) {
      const row = document.createElement("tr");
      row.append(
        createCell(registration.name),
        createCell(registration.email),
        createCell(formatRegistrationDate(registration.registeredAt)),
      );

      const actionCell = document.createElement("td");
      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-account-button";
      deleteButton.type = "button";
      deleteButton.dataset.deleteId = registration.id;
      deleteButton.textContent = "Xóa";
      deleteButton.setAttribute("aria-label", `Xóa tài khoản ${registration.email}`);
      actionCell.append(deleteButton);
      row.append(actionCell);
      rows.append(row);
    }

    accountList.replaceChildren(rows);
    accountCount.textContent = `(${registrations.length})`;
    emptyAccounts.hidden = registrations.length > 0;
    dataStatus.textContent = "";
    dataStatus.className = "form-status";
  } catch (error) {
    setStorageError(error, dataStatus);
  }
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = document.querySelector("#admin-username").value.trim();
  const password = document.querySelector("#admin-password").value;

  if (!username || !password) {
    loginStatus.textContent = "Vui lòng nhập tên đăng nhập và mật khẩu.";
    loginStatus.className = "form-status is-error";
    return;
  }

  if (username !== adminUsername || password !== adminPassword) {
    loginStatus.textContent = "Tên đăng nhập hoặc mật khẩu không chính xác.";
    loginStatus.className = "form-status is-error";
    return;
  }

  loginForm.reset();
  loginCard.hidden = true;
  dashboard.hidden = false;
  renderRegistrations();
});

document.querySelector("#admin-logout").addEventListener("click", () => {
  dashboard.hidden = true;
  loginCard.hidden = false;
  loginStatus.textContent = "";
  loginStatus.className = "form-status";
});

accountList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-delete-id]");
  if (!deleteButton || !window.confirm("Bạn có chắc muốn xóa tài khoản này khỏi thiết bị?")) {
    return;
  }

  try {
    const registrations = readRegistrations();
    const remaining = registrations.filter(
      (registration) => registration.id !== deleteButton.dataset.deleteId,
    );
    if (remaining.length === registrations.length) {
      dataStatus.textContent = "Không tìm thấy tài khoản cần xóa.";
      dataStatus.className = "form-status is-error";
      return;
    }

    window.localStorage.setItem(registrationStorageKey, JSON.stringify(remaining));
    window.localStorage.removeItem(legacyRegistrationStorageKey);
    renderRegistrations();
    dataStatus.textContent = "Đã xóa tài khoản khỏi thiết bị này.";
    dataStatus.className = "form-status is-success";
  } catch (error) {
    setStorageError(error, dataStatus);
  }
});
