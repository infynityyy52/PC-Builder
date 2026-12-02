const STORAGE_KEY = 'pcBuilder_v06';
const EARN_TAB_KEY = 'pcBuilder_earn_tab';
const SAVE_SLOT_PREFIX = 'pcBuilder_save_slot_';
const SAVE_SLOT_COUNT = 10;
const SHARED_SAVE_SLOTS_KEY = 'pcBuilder_shared_save_slots_v223';
let saveSlotContext = 'game';
const $ = (id) => document.getElementById(id);

let state = null;
let pendingResetAfterSave = false;
let activeGame = null;
let gameCleanup = null;
let shopView = 'catalog';
let replacementCategory = null;
let blackMarketFire = null;
let blackMarketFireTimer = null;
let blackMarketFireToken = 0;
let orderEmpireExpanded = false;
let activeEarnTab = ['afk', 'ai', 'programming'].includes(localStorage.getItem(EARN_TAB_KEY)) ? localStorage.getItem(EARN_TAB_KEY) : 'games';
let afkMode = 'normal';
let afkTimer = null;
let afkOverheatTimer = null;
let afkCoolTimer = null;
let afkRunning = false;
let afkExitPending = false;
let afkOverheated = false;
let afkCoolProgress = 0;
let afkComponents = { CPU: true, Storage: false, GPU: false };
let afkNextPayoutAt = 0;
let afkLastPayoutAt = 0;
let afkHeatDeadline = 0;
let afkComponentTask = null;
let afkTasks = {};
let afkNextTaskAt = 0;
let afkTaskCounter = 0;
let afkSpawnTimers = [];
let afkStorageStopListeners = [];
let aiRunning = false;
let aiFileTaskCleanup = null;
let aiTasks = [];
let aiTaskIndex = 0;
let aiTaskTimer = null;
let aiTaskInterval = null;
let aiTaskState = null;
const AI_TASKS = ['wires', 'word', 'download', 'file', 'windows'];
const MIN_AFK_CPU_POWER = 34; // i5-10400F / Ryzen 5 3600 tier
const MIN_AFK_OS_POWER = 7; // Linux Mint tier
const MIN_AI_OS_POWER = 16; // Windows 11 Home tier
const MIN_AI_CPU_POWER = 25; // i3-12100F tier
const MIN_PROGRAMMING_CPU_POWER = 10; // Intel Pentium J2900 tier
const MIN_PROGRAMMING_RAM_GB = 4;
const PROGRAMMING_LANGUAGES = ['JavaScript', 'HTML', 'Python', 'C++', 'Java'];

function installedSourceFor(category) {
  return state?.installedSource?.[category] === 'black' ? 'black' : 'catalog';
}
function sourceBrokenMap(source = 'catalog') {
  if (!state) return {};
  if (source === 'black') {
    state.blackMarketBroken = state.blackMarketBroken || {};
    return state.blackMarketBroken;
  }
  state.broken = state.broken || {};
  return state.broken;
}
function isSourceItemBroken(item, source = 'catalog') {
  return !!(item && sourceBrokenMap(source)[item.id]);
}
function brokenInfoFor(item, source = 'catalog') {
  return item ? sourceBrokenMap(source)[item.id] || null : null;
}
function isItemBroken(item) {
  if (!item) return false;
  const installed = state?.installed?.[item.category];
  const source = installed === item.id ? installedSourceFor(item.category) : 'catalog';
  return isSourceItemBroken(item, source);
}
function brokenInfo(item) {
  if (!item) return null;
  const installed = state?.installed?.[item.category];
  const source = installed === item.id ? installedSourceFor(item.category) : 'catalog';
  return brokenInfoFor(item, source);
}
function isDiscreteGpu(item) { return !!(item && item.category === 'GPU' && !/integrated|встроенн/i.test(item.name || '')); }
// A starter label such as "Встроенная графика" is not a physical graphics device.
// A build can render only with a working discrete GPU or an iGPU actually present in its CPU.
function graphicsOutputStatus() {
  const cpu = installedItem('CPU');
  const gpu = installedItem('GPU');
  const gpuName = String(gpu?.name || '');
  // Starter GPUs can be real discrete cards (easy mode) or a placeholder for iGPU (hard modes).
  // Distinguish them by the actual catalog label rather than rejecting every starter-* id.
  const isPhysicalDiscreteGpu = !!(gpu && gpu.category === 'GPU' && isDiscreteGpu(gpu));
  const discreteReady = isPhysicalDiscreteGpu && !isItemBroken(gpu);
  let integratedScore = null;
  if (cpu && !isItemBroken(cpu) && typeof practiceIntegratedGraphicsScore === 'function') {
    integratedScore = practiceIntegratedGraphicsScore(cpu);
  }
  const integratedReady = Number.isFinite(Number(integratedScore)) && Number(integratedScore) > 0;
  if (discreteReady) return { available: true, type: 'discrete', cpu, gpu, message: 'Установлена рабочая дискретная видеокарта.' };
  if (integratedReady) return { available: true, type: 'integrated', cpu, gpu, message: 'Используется встроенная графика процессора.' };
  const cpuName = cpu?.name || 'процессор не установлен';
  const isFModel = /(?:\d|[- ])F$/i.test(cpuName) || /(?:\d|-)f$/i.test(String(cpu?.id || ''));
  const placeholderMessage = gpu && !isPhysicalDiscreteGpu
    ? `Слот GPU содержит запись «${gpuName}», но это только обозначение встроенной графики, а не отдельная видеокарта.`
    : 'Рабочая дискретная видеокарта не установлена.';
  const cpuMessage = isFModel
    ? `${cpuName} не имеет встроенной графики (суффикс F).`
    : (cpu ? `Для ${cpuName} в каталоге не указана работающая встроенная графика.` : 'Без установленного CPU встроенная графика недоступна.');
  return { available: false, type: 'none', cpu, gpu, message: `${placeholderMessage} ${cpuMessage} Установи рабочую дискретную видеокарту или процессор со встроенной графикой.` };
}
function requireGraphicsOutput(activity = 'Заработок') {
  const graphics = graphicsOutputStatus();
  if (graphics.available) return true;

  // Route this blocker through the same diagnostic modal used by the rest of
  // the compatibility system. In Hardcore, openDiagnostic intentionally hides
  // the cause and displays only the generic error screen.
  if ($('gameResult')) $('gameResult').textContent = '';
  const activityLabel = activity === 'Мини-игры'
    ? 'Мини-игры и заработок недоступны'
    : `${activity} и заработок недоступны`;
  const graphicsIssue = {
    category: 'GPU',
    title: 'ПК не может выводить изображение',
    detail: `❌ ${activityLabel}: ПК не может выводить изображение. ${graphics.message}`,
    fixCategory: 'GPU'
  };
  if (typeof openDiagnostic === 'function') openDiagnostic([graphicsIssue]);
  return false;
}
function repairBaseValue(item) {
  if (!item) return 100;
  if (Number(item.basePrice) > 0) return Number(item.basePrice);
  const starterPrices = { 'starter-easy-cpu': 500, 'starter-easy-gpu': 350, 'starter-easy-storage': 220, 'starter-hard-cpu': 220, 'starter-hard-gpu': 80, 'starter-hard-storage': 70, 'starter-hardcore-cpu': 60, 'starter-hardcore-gpu': 20 };
  return starterPrices[item.id] || 100;
}
function repairMultiplier() { return state?.mode === 'light' ? 1 : state?.mode === 'hardcore' ? 4 : state?.mode === 'hard' ? 3 : 2; }
function repairCost(item, source = 'catalog') { const info = brokenInfoFor(item, source); if (!item || !info) return 0; const damage = Math.max(10, Math.min(100, Number(info.damage) || 10)); return Math.max(10, Math.ceil(repairBaseValue(item) * damage / 100 * repairMultiplier())); }
function normaliseAfkComponents() {
  if (!state) return;
  if (!state.afkComponents) state.afkComponents = { CPU: true, Storage: false, GPU: false };
  const cpu = installedItem('CPU'), storage = installedItem('Storage'), gpu = installedItem('GPU');
  if (!cpu || isItemBroken(cpu)) state.afkComponents.CPU = false;
  if (!storage || isItemBroken(storage)) state.afkComponents.Storage = false;
  if (!gpu || isItemBroken(gpu) || !isDiscreteGpu(gpu)) state.afkComponents.GPU = false;
  afkComponents = { ...state.afkComponents };
}
function syncAfkComponents() { normaliseAfkComponents(); if (state) state.afkComponents = { ...afkComponents }; return afkComponents; }
function activeAfkComponents() { syncAfkComponents(); return ['CPU','Storage','GPU'].filter(c => afkComponents[c] && installedItem(c)); }
function applyPayoutPenalty(amount) {
  const value = Math.max(0, Number(amount) || 0);
  return state?.money < 0 ? Math.max(1, Math.floor(value * 0.90)) : value;
}
function isPurchaseBlockedByDebt() {
  if (Number(state?.money) < 0) {
    if ($('gameResult')) $('gameResult').textContent = '🚫 Покупки заблокированы: баланс отрицательный. Стабилизируй баланс до $0 или выше.';
    return true;
  }
  return false;
}
function afkBaseIncome() { return Math.max(1, Math.floor(state.baseReward * pcMultiplier())); }
function isXeonCpu(item) { return !!(item && item.category === 'CPU' && item.group === 'Intel' && item.series === 'Xeon'); }
function isCoreUltraCpu(item) { return !!(item && item.category === 'CPU' && item.group === 'Intel' && /^Core Ultra(?: \d+)?$/.test(item.series || '')); }
function isRyzenCpu(item) { return !!(item && item.category === 'CPU' && item.group === 'AMD' && /^Ryzen \d+$/.test(item.series || '')); }
function xeonBreakChance() {
  const cpu = installedItem('CPU');
  if (!isXeonCpu(cpu) || isItemBroken(cpu)) return 0;
  return afkMode === 'overclock' ? 0.025 : 0.01;
}
function maybeBreakXeonAfterPayout() {
  const chance = xeonBreakChance();
  if (!chance || Math.random() >= chance) return false;
  const broken = breakInstalledComponent('CPU');
  if (!broken) return false;
  stopAfk();
  render();
  showBreakdownWarning(broken);
  return true;
}
function afkGpuBonus(item) { if (!item || !isDiscreteGpu(item)) return 0; return Math.min(0.75, 0.15 + (Number(item.performance) || 0) / 220); }
function afkPayoutInterval() { return afkComponents.Storage ? afkStorageInterval() : 10000; }
function afkAveragePerSecond() {
  if (!graphicsOutputStatus().available) return 0;
  const cpu = installedItem('CPU');
  if (!afkComponents.CPU || !cpu || isItemBroken(cpu)) return 0;
  const storage = installedItem('Storage'), gpu = installedItem('GPU');
  const interval = afkPayoutInterval() / 1000;
  let payout = afkBaseIncome() * interval;
  if (afkComponents.Storage && storage) payout *= 1 + afkStorageBonus(storage);
  if (afkComponents.GPU && gpu) payout *= 1 + afkGpuBonus(gpu);
  if (isXeonCpu(cpu)) payout *= 3;
  const afkOs = installedItem('OS');
  if (afkOs && afkOs.group === 'Linux') payout *= 1.5;
  if (afkMode === 'overclock') payout *= 5;
  return payout / interval;
}
function afkPayoutAmount() {
  if (!graphicsOutputStatus().available) return 0;
  return applyPayoutPenalty(Math.max(1, Math.floor((afkAveragePerSecond() * afkPayoutInterval() / 1000) / 5)));
}
function couponGiveawayActive() {
  return !!(state?.market?.eventActive && state?.market?.event?.id === 'coupon_giveaway' && eventIsActive());
}
function normalCouponDropChance() { return couponGiveawayActive() ? 0.20 : 0.10; }
function extraCouponDropChance() { return couponGiveawayActive() ? 0.01 : 0.005; }
function showCouponCelebration(type = 'extra', percent = null) {
  const toast = $('extraCouponToast');
  if (toast) {
    toast.classList.remove('show', 'coupon-normal', 'coupon-extra');
    toast.classList.add(type === 'normal' ? 'coupon-normal' : 'coupon-extra');
    const title = toast.querySelector('.extra-coupon-toast-text strong');
    const text = toast.querySelector('.extra-coupon-toast-text span');
    const icon = toast.querySelector('.extra-coupon-toast-icon');
    if (type === 'normal') {
      if (title) title.textContent = 'COUPON!';
      if (text) text.textContent = percent ? `Скидка -${percent}% на следующую покупку.` : 'Купон на скидку получен.';
      if (icon) icon.textContent = '🎟️';
    } else {
      if (title) title.textContent = 'EXTRA COUPON!';
      if (text) text.textContent = 'Можно купить одну деталь даже при SOLD OUT.';
      if (icon) icon.textContent = '🎟️';
    }
    requestAnimationFrame(() => toast.classList.add('show'));
    if (window.extraCouponToastTimer) clearTimeout(window.extraCouponToastTimer);
    window.extraCouponToastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
  }
  launchConfetti();
}
function showExtraCouponCelebration() { showCouponCelebration('extra'); }
function maybeGrantExtraCouponFromAfkPayout() {
  if (!state || afkMode === 'overclock' || state.extraCoupon) return false;
  if (Math.random() >= extraCouponDropChance()) return false;
  state.extraCoupon = true;
  showExtraCouponCelebration();
  $('gameResult').textContent = '🎟️ EXTRA COUPON получен! Теперь можно купить одну деталь даже при SOLD OUT.';
  return true;
}
function resetAfkTimersOnly() {
  if (afkTimer) clearInterval(afkTimer); if (afkOverheatTimer) clearTimeout(afkOverheatTimer); if (afkCoolTimer) clearInterval(afkCoolTimer);
  afkTimer = null; afkOverheatTimer = null; afkCoolTimer = null;
}


function normalisePsuIds() {
  if (!state) return;
  const map = {
    'starter-easy-psu': 'psu-450',
    'starter-hard-psu': 'psu-300',
    'starter-hardcore-psu': 'psu-180',
    'psu-psu-180': 'psu-180',
    'psu-psu-300': 'psu-300',
    'psu-psu-400': 'psu-400',
    'psu-psu-450': 'psu-450',
    'psu-psu-550-bronze': 'psu-550-bronze',
    'psu-psu-650-bronze': 'psu-650-bronze',
    'psu-psu-750-bronze': 'psu-750-bronze',
    'psu-psu-850-gold': 'psu-850-gold',
    'psu-psu-1000-gold': 'psu-1000-gold'
  };
  if (state.installed?.PSU && map[state.installed.PSU]) state.installed.PSU = map[state.installed.PSU];
  if (state.owned) {
    Object.entries(map).forEach(([oldId, newId]) => {
      if (state.owned[oldId]) { state.owned[newId] = true; delete state.owned[oldId]; }
      if (state.broken?.[oldId]) { state.broken[newId] = state.broken[oldId]; delete state.broken[oldId]; }
    });
  }
}

function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function saveSlotKey(slot) { return `${SAVE_SLOT_PREFIX}${slot}`; }
function normalizeSaveRecord(value) {
  if (!value || typeof value !== 'object') return null;
  if (value.kind === 'game' && value.snapshot) return value;
  if (value.kind === 'work' && value.snapshot) return value;
  // Compatibility with saves created before the unified slots were introduced.
  if (value.mode && MODE_CONFIG[value.mode]) return { kind: 'game', snapshot: value, savedAt: value.savedAt || null };
  if (value.state && typeof value.state === 'object' && Number.isFinite(Number(value.state.day))) {
    return { kind: 'work', snapshot: value.state, savedAt: value.savedAt || null };
  }
  if (Number.isFinite(Number(value.day)) && value.clients && value.inventory) {
    return { kind: 'work', snapshot: value, savedAt: value.savedAt || null };
  }
  return null;
}
function saveRecordTimestamp(record) {
  const raw = record?.savedAt || record?.snapshot?.savedAt;
  if (typeof raw === 'number') return raw;
  const parsed = Date.parse(raw || '');
  return Number.isFinite(parsed) ? parsed : 0;
}
function ensureSharedSaveSlots() {
  try {
    const existing = JSON.parse(localStorage.getItem(SHARED_SAVE_SLOTS_KEY) || 'null');
    if (Array.isArray(existing)) return Array.from({ length: SAVE_SLOT_COUNT }, (_, i) => normalizeSaveRecord(existing[i]) || null);
  } catch {}

  const legacy = [];
  // Previous game saves occupied individual keys.
  for (let slot = 1; slot <= 10; slot++) {
    try {
      const raw = JSON.parse(localStorage.getItem(saveSlotKey(slot)) || 'null');
      const record = normalizeSaveRecord(raw);
      if (record) legacy.push(record);
    } catch {}
  }
  // Work Mode used a separate 10-slot store in v2.2.2. Fold those saves into the same pool.
  try {
    const oldWorkSlots = JSON.parse(localStorage.getItem('pcBuilder_work_mode_slots_v222') || 'null');
    if (Array.isArray(oldWorkSlots)) oldWorkSlots.forEach(slot => {
      const record = normalizeSaveRecord(slot);
      if (record) legacy.push(record);
    });
  } catch {}
  // Keep the latest autosaved Work Mode career as a recoverable entry if it was not manually slotted.
  try {
    const activeWork = JSON.parse(localStorage.getItem('pcBuilder_work_mode_v222') || 'null');
    const current = normalizeSaveRecord(activeWork);
    if (current && !legacy.some(record => record.kind === 'work' && JSON.stringify(record.snapshot) === JSON.stringify(current.snapshot))) legacy.push(current);
  } catch {}

  legacy.sort((a, b) => saveRecordTimestamp(b) - saveRecordTimestamp(a));
  const slots = Array.from({ length: SAVE_SLOT_COUNT }, (_, i) => legacy[i] || null);
  try { localStorage.setItem(SHARED_SAVE_SLOTS_KEY, JSON.stringify(slots)); } catch {}
  return slots;
}
function persistSharedSaveSlots(slots) {
  try { localStorage.setItem(SHARED_SAVE_SLOTS_KEY, JSON.stringify(slots)); return true; }
  catch { if (typeof workSetFeedback === 'function' && saveSlotContext === 'work') workSetFeedback('Не удалось сохранить: хранилище браузера заполнено.', 'error'); return false; }
}
function loadSaveSlot(slot) {
  if (!Number.isInteger(Number(slot)) || Number(slot) < 1 || Number(slot) > SAVE_SLOT_COUNT) return null;
  const slots = ensureSharedSaveSlots();
  return slots[Number(slot) - 1] || null;
}
function saveGameSlot(slot) {
  const index = Number(slot) - 1;
  if (!Number.isInteger(index) || index < 0 || index >= SAVE_SLOT_COUNT) return false;
  const isWorkSave = saveSlotContext === 'work';
  if (isWorkSave && !(typeof workState !== 'undefined' && workState)) return false;
  if (!isWorkSave && !state) return false;
  const slots = ensureSharedSaveSlots();
  const existing = slots[index];
  if (existing && !window.confirm(currentLanguage() === 'en' ? `Slot ${slot} is already occupied. Overwrite it?` : `Ячейка ${slot} уже занята. Перезаписать сохранение?`)) return false;

  let record;
  if (isWorkSave) {
    workSave?.();
    const snapshot = JSON.parse(JSON.stringify(workState));
    record = { kind: 'work', snapshot, savedAt: new Date().toISOString(), saveVersion: GAME_VERSION };
  } else {
    checkAchievements();
    const snapshot = JSON.parse(JSON.stringify({ ...state, savedAt: new Date().toISOString(), saveVersion: GAME_VERSION }));
    record = { kind: 'game', snapshot, savedAt: snapshot.savedAt, saveVersion: GAME_VERSION };
  }
  slots[index] = record;
  if (!persistSharedSaveSlots(slots)) return false;
  renderSaveSlots();
  if (isWorkSave) {
    if (typeof workSetFeedback === 'function') workSetFeedback(`Прогресс мастерской сохранён в ячейку ${slot}.`, 'success');
  } else if ($('gameResult')) {
    $('gameResult').textContent = `💾 Игра сохранена в ячейку ${slot}.`;
  }
  if (pendingResetAfterSave && !isWorkSave) {
    pendingResetAfterSave = false;
    closeSaveModal();
    resetGameNow();
    return true;
  }
  if (!isWorkSave && typeof pendingExamExitAfterSave !== 'undefined' && pendingExamExitAfterSave) {
    pendingExamExitAfterSave = false;
    closeSaveModal();
    if (typeof finishExamExitToMenu === 'function') finishExamExitToMenu(true);
    return true;
  }
  return true;
}
function loadGameSlot(slot) {
  cancelOsInstall();
  const record = loadSaveSlot(Number(slot));
  if (!record) return;
  closeGame(); closeShop(); closeDiagnostic(); closeResetConfirm(); closeSaveModal();
  stopAfk();
  if (record.kind === 'work') {
    if (typeof workLoadSharedSnapshot !== 'function' || !workLoadSharedSnapshot(record.snapshot)) return;
    saveSlotContext = 'work';
    if (typeof openWorkMode === 'function') openWorkMode(true);
    if (typeof workSetFeedback === 'function') workSetFeedback(`Загружено сохранение мастерской из ячейки ${slot}.`, 'success');
    return;
  }
  const snapshot = record.snapshot || record;
  if (!MODE_CONFIG[snapshot.mode]) return;
  $('workScreen')?.classList.add('hidden');
  state = snapshot;
  ensureRequiredModeStarters();
  ensureRamMemoryState();
  normalisePsuIds();
  delete state.savedAt;
  delete state.saveVersion;
  normaliseInstalledForAchievements();
  normaliseStarterProtection();
  if (!state.broken) state.broken = {};
  if (!state.achievements || typeof state.achievements !== 'object') state.achievements = {};
  if (typeof state.extraCoupon !== 'boolean') state.extraCoupon = !!state.extraCoupon;
  ensureMarket();
  state.power = currentPower();
  normaliseAfkComponents();
  checkAchievements();
  save();
  activeEarnTab = 'games';
  localStorage.setItem(EARN_TAB_KEY, activeEarnTab);
  saveSlotContext = 'game';
  render();
  $('gameResult').textContent = `↩ Загружено сохранение из ячейки ${slot}.`;
}
function saveSlotLabel(record) {
  const snapshot = record?.snapshot || record;
  if (record?.kind === 'work') {
    const mode = `Работа · День ${Number(snapshot?.day) || 1}`;
    const money = formatMoney(Number(snapshot?.cash) || 0);
    const completed = Number(snapshot?.completed) || 0;
    const date = record?.savedAt ? new Date(record.savedAt).toLocaleString(currentLanguage() === 'ru' ? 'ru-RU' : 'en-US') : 'Дата неизвестна';
    return { mode, money, date, detail: `${completed} заказов выполнено` };
  }
  const mode = MODE_CONFIG[snapshot?.mode]?.label || 'Неизвестный режим';
  const money = formatMoney(Number(snapshot?.money) || 0);
  const date = snapshot?.savedAt ? new Date(snapshot.savedAt).toLocaleString(currentLanguage() === 'ru' ? 'ru-RU' : 'en-US') : (currentLanguage() === 'en' ? 'Date unknown' : 'Дата неизвестна');
  return { mode, money, date, detail: '' };
}
function renderSaveSlots(view = 'manage') {
  const wrap = $('saveSlots');
  if (!wrap) return;
  const loadOnly = view === 'load';
  const slots = ensureSharedSaveSlots();
  wrap.innerHTML = Array.from({ length: SAVE_SLOT_COUNT }, (_, index) => {
    const slot = index + 1;
    const record = slots[index];
    if (!record) {
      return `<article class="save-slot"><div class="save-slot-head"><span class="save-slot-title">Ячейка ${slot}</span><span class="badge">Пусто</span></div><div class="save-slot-empty">Здесь пока нет сохранения.</div><div class="save-slot-actions ${loadOnly ? 'single-action' : ''}">${loadOnly ? '<button class="small" disabled>Загрузить</button>' : `<button class="primary" data-save-slot="${slot}">Сохранить сюда</button><button class="small" disabled>Загрузить</button>`}</div></article>`;
    }
    const info = saveSlotLabel(record);
    return `<article class="save-slot occupied ${record.kind === 'work' ? 'work-save-record' : 'game-save-record'}"><div class="save-slot-head"><span class="save-slot-title">Ячейка ${slot}</span><span class="badge">${record.kind === 'work' ? 'Работа' : 'Занято'}</span></div><div class="save-slot-meta"><b>${info.mode}</b><br>💰 $${info.money}<br>${info.detail ? `${info.detail}<br>` : ''}🕒 ${info.date}</div><div class="save-slot-actions ${loadOnly ? 'single-action' : ''}">${loadOnly ? `<button class="primary" data-load-slot="${slot}">Загрузить</button>` : `<button class="primary" data-save-slot="${slot}">Перезаписать</button><button class="small" data-load-slot="${slot}">Загрузить</button>`}</div></article>`;
  }).join('');
  wrap.querySelectorAll('[data-save-slot]').forEach((btn) => btn.addEventListener('click', () => saveGameSlot(Number(btn.dataset.saveSlot))));
  wrap.querySelectorAll('[data-load-slot]').forEach((btn) => btn.addEventListener('click', () => loadGameSlot(Number(btn.dataset.loadSlot))));
}
function openSaveModal() {
  if (!state) return;
  saveSlotContext = 'game';
  renderSaveSlots('manage');
  $('saveTitle').textContent = '💾 Общие сохранения';
  $('saveHint').textContent = pendingResetAfterSave ? 'Сначала выбери ячейку для сохранения. После успешного сохранения прохождение будет сброшено.' : '10 общих слотов для всех режимов. Сохранение нового прохождения заменяет выбранную ячейку.';
  $('saveModal').classList.remove('hidden');
  $('saveModal').setAttribute('aria-hidden','false');
}
function openWorkSaveModal() {
  if (!(typeof workState !== 'undefined' && workState)) return;
  saveSlotContext = 'work';
  renderSaveSlots('manage');
  $('saveTitle').textContent = '💾 Общие сохранения';
  $('saveHint').textContent = 'Те же 10 слотов используются во всех режимах. Сохрани мастерскую сюда или загрузи любое прохождение.';
  $('saveModal').classList.remove('hidden');
  $('saveModal').setAttribute('aria-hidden','false');
}
function openLoadModal() {
  saveSlotContext = state ? 'game' : (typeof workState !== 'undefined' && workState ? 'work' : 'game');
  renderSaveSlots('load');
  $('saveTitle').textContent = '📂 Общие сохранения';
  $('saveHint').textContent = 'Выбери сохранение любого режима из общих 10 ячеек.';
  $('saveModal').classList.remove('hidden');
  $('saveModal').setAttribute('aria-hidden','false');
}
function closeSaveModal() {
  $('saveModal').classList.add('hidden');
  $('saveModal').setAttribute('aria-hidden','true');
}
function closeResetConfirm() {
  $('resetConfirmModal').classList.add('hidden');
  $('resetConfirmModal').setAttribute('aria-hidden','true');
}
function resetGameNow() {
  cancelOsInstall();
  closeGame(); closeShop(); closeDiagnostic(); closeSaveModal(); closeResetConfirm(); stopAfk();
  state = null;
  localStorage.removeItem(STORAGE_KEY);
  showMainMenu();
}
function openResetConfirm() {
  if (!state) { resetGameNow(); return; }
  closeGame();
  $('resetConfirmModal').classList.remove('hidden');
  $('resetConfirmModal').setAttribute('aria-hidden','false');
}
function todayKey() { return new Date().toLocaleDateString('sv-SE'); }

function seededRandom(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
function hashSeed(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 16777619); }
  return hash >>> 0;
}

const MARKET_REFRESH_MS = 2 * 60 * 1000;
