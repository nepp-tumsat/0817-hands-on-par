import { els, setStatus } from "./dom.js";
import { getStoredSettings, updateStoredSettings } from "./storage.js";
import { authFetch } from "./auth.js";

export async function fetchCalendarList() {
  try {
    const res = await authFetch("https://www.googleapis.com/calendar/v3/users/me/calendarList");
    if (!res.ok) {
      throw new Error(`Calendar List API error: ${res.status}`);
    }
    const data = await res.json();
    const calendars = data.items || [];
    renderCalendarList(calendars);
    setStatus(
      calendars.length === 0
        ? "カレンダーが見つかりませんでした。"
        : `カレンダー一覧を${calendars.length}件取得しました。`
    );
    return calendars;
  } catch (err) {
    setStatus(`カレンダー一覧の取得に失敗しました: ${err.message}`);
    return [];
  }
}

function renderCalendarList(calendars) {
  els.calendarSelect.innerHTML = "";
  els.calendarCard.hidden = calendars.length === 0;

  for (const cal of calendars) {
    const option = document.createElement("option");
    option.value = cal.id;
    option.textContent = cal.primary ? `${cal.summary || cal.id}（プライマリ）` : cal.summary || cal.id;
    els.calendarSelect.appendChild(option);
  }

  const storedId = getStoredSettings().calendarId || "";
  if (storedId && calendars.some((cal) => cal.id === storedId)) {
    els.calendarSelect.value = storedId;
  } else {
    const primary = calendars.find((cal) => cal.primary);
    els.calendarSelect.value = primary ? primary.id : (calendars[0] ? calendars[0].id : "");
  }
}

export function getSelectedCalendarId() {
  return els.calendarSelect.value;
}

export function setSelectedCalendarId(calendarId) {
  updateStoredSettings({ calendarId });
}
