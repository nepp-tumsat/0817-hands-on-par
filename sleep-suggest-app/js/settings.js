import { els, setStatus } from "./dom.js";
import { getStoredSettings, updateStoredSettings } from "./storage.js";

export function loadSettings() {
  const saved = getStoredSettings();
  els.sleepHours.value = saved.sleepHours || 7;
  els.prepBuffer.value = saved.prepBuffer ?? 60;
  els.defaultWake.value = saved.defaultWake || "07:00";
}

export function saveSettings() {
  updateStoredSettings({
    sleepHours: parseFloat(els.sleepHours.value) || 7,
    prepBuffer: parseInt(els.prepBuffer.value, 10) || 0,
    defaultWake: els.defaultWake.value || "07:00",
  });
  setStatus("設定を保存しました。");
}

export function getNumberSetting(key, fallback) {
  return getStoredSettings()[key] ?? fallback;
}
