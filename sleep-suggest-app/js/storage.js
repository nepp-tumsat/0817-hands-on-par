const STORAGE_KEY = "sleepSuggestSettings";

export function getStoredSettings() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
}

export function updateStoredSettings(patch) {
  const settings = { ...getStoredSettings(), ...patch };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  return settings;
}
