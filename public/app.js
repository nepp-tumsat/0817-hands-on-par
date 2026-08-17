const startTimeInput = document.getElementById('start-time');
const travelInput = document.getElementById('travel-minutes');
const sleepInput = document.getElementById('sleep-hours');
const form = document.getElementById('sleep-form');

const prepItemsContainer = document.getElementById('prep-items');
const addPrepItemBtn = document.getElementById('add-prep-item');
const prepTotalValue = document.getElementById('prep-total-value');

const resultSection = document.getElementById('result');
const resultLeave = document.getElementById('result-leave');
const resultWake = document.getElementById('result-wake');
const resultBed = document.getElementById('result-bed');
const resultWarning = document.getElementById('result-warning');

const googleNotConfigured = document.getElementById('google-not-configured');
const googleSignedOut = document.getElementById('google-signed-out');
const googleSignedIn = document.getElementById('google-signed-in');
const loadEventsBtn = document.getElementById('load-events-btn');
const logoutBtn = document.getElementById('logout-btn');
const eventsList = document.getElementById('events-list');

const DEFAULT_PREP_ITEMS = [
  { name: 'シャワー', minutes: 15 },
  { name: '着替え', minutes: 10 },
  { name: '朝食', minutes: 20 },
];

function pad(n) {
  return String(n).padStart(2, '0');
}

function toLocalInputValue(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function formatDisplay(date) {
  const weekday = ['日', '月', '火', '水', '木', '金', '土'][date.getDay()];
  return `${date.getMonth() + 1}/${date.getDate()}(${weekday}) ${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}`;
}

// --- 準備時間の内訳 ---

function addPrepItem(name = '', minutes = 0) {
  const row = document.createElement('div');
  row.className = 'prep-item';

  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.className = 'prep-item-name';
  nameInput.placeholder = '項目名';
  nameInput.value = name;

  const minutesInput = document.createElement('input');
  minutesInput.type = 'number';
  minutesInput.className = 'prep-item-minutes';
  minutesInput.min = '0';
  minutesInput.step = '1';
  minutesInput.value = String(minutes);

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'prep-item-remove';
  removeBtn.textContent = '×';
  removeBtn.addEventListener('click', () => {
    row.remove();
    updatePrepTotal();
  });

  row.appendChild(nameInput);
  row.appendChild(minutesInput);
  row.appendChild(removeBtn);
  prepItemsContainer.appendChild(row);
}

function getPrepTotalMinutes() {
  const minutesInputs = prepItemsContainer.querySelectorAll('.prep-item-minutes');
  let total = 0;
  minutesInputs.forEach((input) => {
    total += Number(input.value || 0);
  });
  return total;
}

function updatePrepTotal() {
  prepTotalValue.textContent = String(getPrepTotalMinutes());
  if (!resultSection.classList.contains('hidden')) {
    calculate();
  }
}

DEFAULT_PREP_ITEMS.forEach((item) => addPrepItem(item.name, item.minutes));

addPrepItemBtn.addEventListener('click', () => {
  addPrepItem();
  updatePrepTotal();
});

prepItemsContainer.addEventListener('input', updatePrepTotal);

// --- 計算 ---

function calculate() {
  const startValue = startTimeInput.value;
  if (!startValue) return;

  const start = new Date(startValue);
  const travelMs = Number(travelInput.value || 0) * 60 * 1000;
  const prepMs = getPrepTotalMinutes() * 60 * 1000;
  const sleepMs = Number(sleepInput.value || 0) * 60 * 60 * 1000;

  const leave = new Date(start.getTime() - travelMs);
  const wake = new Date(leave.getTime() - prepMs);
  const bed = new Date(wake.getTime() - sleepMs);

  resultLeave.textContent = formatDisplay(leave);
  resultWake.textContent = formatDisplay(wake);
  resultBed.textContent = formatDisplay(bed);

  const now = new Date();
  if (bed < now) {
    resultWarning.textContent = '推奨の就寝時刻がすでに過ぎています。開始時刻を見直すか、睡眠時間を調整してください。';
    resultWarning.classList.remove('hidden');
  } else {
    resultWarning.classList.add('hidden');
  }

  resultSection.classList.remove('hidden');
}

// デフォルトの開始時刻: 明日の同時刻
const defaultStart = new Date();
defaultStart.setDate(defaultStart.getDate() + 1);
startTimeInput.value = toLocalInputValue(defaultStart);

form.addEventListener('submit', (e) => {
  e.preventDefault();
  calculate();
});

updatePrepTotal();
calculate();

// --- Google連携 ---

async function initGoogleUi() {
  const configRes = await fetch('/api/config');
  const config = await configRes.json();

  if (!config.googleConfigured) {
    googleNotConfigured.classList.remove('hidden');
    return;
  }

  const meRes = await fetch('/api/me');
  const me = await meRes.json();

  if (me.authenticated) {
    googleSignedIn.classList.remove('hidden');
  } else {
    googleSignedOut.classList.remove('hidden');
  }
}

loadEventsBtn?.addEventListener('click', async () => {
  eventsList.innerHTML = '読み込み中...';
  eventsList.classList.remove('hidden');

  const res = await fetch('/api/events');
  if (!res.ok) {
    eventsList.innerHTML = '予定の取得に失敗しました。再度連携し直してください。';
    return;
  }

  const data = await res.json();
  if (!data.events || data.events.length === 0) {
    eventsList.innerHTML = '直近7日間の予定が見つかりませんでした。';
    return;
  }

  eventsList.innerHTML = '';
  data.events.forEach((ev) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'event-item';

    const eventDate = new Date(ev.start);
    const timeLabel = ev.allDay ? '終日' : formatDisplay(eventDate);

    const titleSpan = document.createElement('span');
    titleSpan.textContent = ev.summary;
    const timeSpan = document.createElement('span');
    timeSpan.className = 'event-time';
    timeSpan.textContent = timeLabel;

    btn.appendChild(titleSpan);
    btn.appendChild(timeSpan);

    btn.addEventListener('click', () => {
      const target = ev.allDay
        ? new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate(), 9, 0)
        : eventDate;
      startTimeInput.value = toLocalInputValue(target);
      calculate();
      eventsList.classList.add('hidden');
    });

    eventsList.appendChild(btn);
  });
});

logoutBtn?.addEventListener('click', async () => {
  await fetch('/auth/logout', { method: 'POST' });
  googleSignedIn.classList.add('hidden');
  eventsList.classList.add('hidden');
  googleSignedOut.classList.remove('hidden');
});

initGoogleUi();
