import { els, setStatus } from "./dom.js";
import { loadSettings, saveSettings } from "./settings.js";
import { updateSigninAvailability, signIn } from "./auth.js";
import { fetchCalendarList, getSelectedCalendarId, setSelectedCalendarId } from "./calendars.js";
import { fetchTomorrowEvents, renderEvents } from "./events.js";
import { renderSuggestion } from "./suggestion.js";

async function loadScheduleFor(calendarId) {
  try {
    setStatus("予定を取得中...");
    const { events, tomorrowStart } = await fetchTomorrowEvents(calendarId);
    setStatus(`明日の予定を${events.length}件取得しました。`);
    renderEvents(events);
    renderSuggestion(events, tomorrowStart);
  } catch (err) {
    setStatus(`取得に失敗しました: ${err.message}`);
  }
}

async function handleLoginSuccess() {
  setStatus("ログインに成功しました。カレンダー一覧を取得中...");
  const calendars = await fetchCalendarList();
  if (calendars.length === 0) return;
  loadScheduleFor(getSelectedCalendarId());
}

els.saveSettings.addEventListener("click", saveSettings);
els.signinBtn.addEventListener("click", () => signIn(handleLoginSuccess));
els.calendarSelect.addEventListener("change", () => {
  const calendarId = getSelectedCalendarId();
  setSelectedCalendarId(calendarId);
  loadScheduleFor(calendarId);
});

loadSettings();
updateSigninAvailability();
