export const els = {
  sleepHours: document.getElementById("sleep-hours"),
  prepBuffer: document.getElementById("prep-buffer"),
  defaultWake: document.getElementById("default-wake"),
  saveSettings: document.getElementById("save-settings"),
  signinBtn: document.getElementById("signin-btn"),
  status: document.getElementById("status"),
  calendarCard: document.getElementById("calendar-card"),
  calendarSelect: document.getElementById("calendar-select"),
  resultCard: document.getElementById("result-card"),
  bedtimeValue: document.getElementById("bedtime-value"),
  bedtimeDate: document.getElementById("bedtime-date"),
  waketimeValue: document.getElementById("waketime-value"),
  waketimeDate: document.getElementById("waketime-date"),
  basisNote: document.getElementById("basis-note"),
  eventsCard: document.getElementById("events-card"),
  eventsList: document.getElementById("events-list"),
};

export function setStatus(message) {
  els.status.textContent = message;
}

export function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
