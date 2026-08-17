import { els } from "./dom.js";
import { formatTime, formatDateLabel } from "./format.js";
import { getNumberSetting } from "./settings.js";

export function renderSuggestion(events, tomorrowStart) {
  const sleepHours = getNumberSetting("sleepHours", 7);
  const prepBufferMin = getNumberSetting("prepBuffer", 60);
  const defaultWake = getNumberSetting("defaultWake", "07:00");

  const firstTimedEvent = events.find((ev) => !!ev.start.dateTime);

  let wakeTime;
  let basis;
  if (firstTimedEvent) {
    const firstStart = new Date(firstTimedEvent.start.dateTime);
    wakeTime = new Date(firstStart.getTime() - prepBufferMin * 60000);
    basis = `明日最初の予定「${firstTimedEvent.summary || "(タイトルなし)"}」（${formatTime(firstStart)}開始）の${prepBufferMin}分前を起床時刻としています。`;
  } else {
    const [h, m] = defaultWake.split(":").map(Number);
    wakeTime = new Date(tomorrowStart);
    wakeTime.setHours(h, m, 0, 0);
    basis = "明日は予定が無いため、既定の起床時刻を使用しています。";
  }

  const bedTime = new Date(wakeTime.getTime() - sleepHours * 3600000);

  els.resultCard.hidden = false;
  els.waketimeValue.textContent = formatTime(wakeTime);
  els.waketimeDate.textContent = formatDateLabel(wakeTime);
  els.bedtimeValue.textContent = formatTime(bedTime);
  els.bedtimeDate.textContent = formatDateLabel(bedTime);
  els.basisNote.textContent = basis;
}
