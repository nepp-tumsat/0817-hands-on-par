import { els, escapeHtml } from "./dom.js";
import { formatTime } from "./format.js";
import { authFetch } from "./auth.js";

export function getTomorrowRange() {
  const now = new Date();
  const tomorrowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  const tomorrowEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 23, 59, 59, 999);
  return { tomorrowStart, tomorrowEnd };
}

export async function fetchTomorrowEvents(calendarId) {
  const { tomorrowStart, tomorrowEnd } = getTomorrowRange();
  const params = new URLSearchParams({
    timeMin: tomorrowStart.toISOString(),
    timeMax: tomorrowEnd.toISOString(),
    singleEvents: "true",
    orderBy: "startTime",
  });

  const res = await authFetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${params.toString()}`
  );
  if (!res.ok) {
    throw new Error(`Calendar API error: ${res.status}`);
  }
  const data = await res.json();
  return { events: data.items || [], tomorrowStart };
}

export function renderEvents(events) {
  els.eventsList.innerHTML = "";
  if (events.length === 0) {
    els.eventsCard.hidden = true;
    return;
  }
  els.eventsCard.hidden = false;
  for (const ev of events) {
    const li = document.createElement("li");
    const timeLabel = ev.start.dateTime ? formatTime(new Date(ev.start.dateTime)) : "終日";
    li.innerHTML = `<span>${escapeHtml(ev.summary || "(タイトルなし)")}</span><span class="event-time">${timeLabel}</span>`;
    els.eventsList.appendChild(li);
  }
}
