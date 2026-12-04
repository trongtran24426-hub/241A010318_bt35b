const durationMilliseconds = 10 * 60 * 1000;

const countdownTime = document.querySelector("#countdown-time");
const timerStatus = document.querySelector("#timer-status");
const pauseButton = document.querySelector("#pause-button");
const resetButton = document.querySelector("#reset-button");
const finishDialog = document.querySelector("#finish-dialog");

let remainingMilliseconds = durationMilliseconds;
let deadline = 0;
let intervalId = null;
let isPaused = false;

function renderTime(milliseconds) {
  const totalSeconds = Math.ceil(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  countdownTime.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  countdownTime.setAttribute("aria-label", `Còn ${minutes} phút ${seconds} giây`);
  countdownTime.classList.toggle("is-warning", totalSeconds < 60);
}

function stopInterval() {
  if (intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }
}

function finishTimer() {
  stopInterval();
  remainingMilliseconds = 0;
  isPaused = true;
  renderTime(remainingMilliseconds);
  pauseButton.disabled = true;
  timerStatus.textContent = "Đã hết thời gian.";

  if (!finishDialog.open) {
    finishDialog.showModal();
  }
}

function updateTimer() {
  remainingMilliseconds = Math.max(0, deadline - Date.now());
  renderTime(remainingMilliseconds);

  if (remainingMilliseconds === 0) {
    finishTimer();
  }
}

function startInterval() {
  if (intervalId !== null) {
    return;
  }

  intervalId = window.setInterval(updateTimer, 1000);
  updateTimer();
}

function startTimer() {
  if (remainingMilliseconds <= 0 || intervalId !== null) {
    return;
  }

  deadline = Date.now() + remainingMilliseconds;
  isPaused = false;
  pauseButton.disabled = false;
  pauseButton.textContent = "Tạm dừng";
  timerStatus.textContent = "Đồng hồ đang chạy.";
  startInterval();
}

function pauseTimer() {
  if (intervalId === null) {
    return;
  }

  remainingMilliseconds = Math.max(0, deadline - Date.now());
  stopInterval();

  if (remainingMilliseconds === 0) {
    finishTimer();
    return;
  }

  isPaused = true;
  renderTime(remainingMilliseconds);
  pauseButton.textContent = "Tiếp tục";
  timerStatus.textContent = "Đồng hồ đang tạm dừng.";
}

function resetTimer() {
  stopInterval();
  if (finishDialog.open) {
    finishDialog.close();
  }

  remainingMilliseconds = durationMilliseconds;
  isPaused = false;
  renderTime(remainingMilliseconds);
  startTimer();
}

pauseButton.addEventListener("click", () => {
  if (intervalId === null) {
    startTimer();
  } else {
    pauseTimer();
  }
});

resetButton.addEventListener("click", resetTimer);
document.querySelector("#close-dialog-button").addEventListener("click", () => {
  finishDialog.close();
});
document.querySelector("#restart-dialog-button").addEventListener("click", resetTimer);

window.addEventListener("pagehide", stopInterval);
window.addEventListener("pageshow", () => {
  if (!isPaused && deadline > 0 && remainingMilliseconds > 0) {
    startInterval();
  }
});

renderTime(remainingMilliseconds);
startTimer();
