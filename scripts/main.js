import {
  checkMillionaireMilestone,
  checkHundredThousandMilestone,
  applyDefaultSettings,
  saveSettings,
  SETTINGS_STORAGE_KEY,
} from "./popups.js";

import {
  evaluateAchievements,
  lockAllAchievements,
} from "./achievements.js";

const CONFIG = {
  initialCount: 0,
  initialClickWorth: 1,
  initialAutoCount: 0,

  upgradeBaseCost: 50,
  upgradeCostMultiplier: 1.15,
  upgradeStep: 0.1,
  upgradeMaxLevel: 20,

  autoBaseCost: 100,
  autoCostMultiplier: 1.2,
  autoMaxLevel: 20,

  goldenBaseCost: 1200,
  goldenCostMultiplier: 1.3,
  goldenMaxLevel: 10,
  goldenMultiplier: 2,
  goldenChancePerLevel: 0.05, // 5% per level (75% max at Lv. 15)
  goldenUnlockAutoLevel: 5,

  upgrade2Cost: 16000,
  upgrade2MaxLevel: 1,
  levelTwoMaxBonus: {
    upgrade: 20, // 20 -> 40
    auto: 20,    // 20 -> 40
    golden: 10,  // 10 -> 20
    autofast: 2, // 4 -> 6
  },

  autoFastBaseCost: 50000,
  autoFastCostMultiplier: 1.17,
  autoFastMaxLevel: 4,
  autoFastSpeedBonusPerLevel: 0.25, // +25% auto speed per level

  autoTickMs: 1000,
  backgroundTickMs: 1500,
  storageKey: "boring_clicker_save_v1",
  settingsStorageKey: SETTINGS_STORAGE_KEY,
};

const els = {
  clicker: document.getElementById("clicker"),
  upgrade: document.getElementById("upgrade"),
  auto: document.getElementById("auto"),
  golden: document.getElementById("golden-clicker"),
  upgrade2: document.getElementById("upgrade_two"),
  autofast: document.getElementById("autotwice"),

  // Dev
  zero: document.getElementById("zero"),
  unlock: document.getElementById("unlock-upgrades"),
  setMoneyInput: document.getElementById("set-money-input"),
  setMoneyBtn: document.getElementById("set-money-btn"),

  // Level text
  autoLvl: document.getElementById("auto-lvl"),
  upgradeLvl: document.getElementById("upgrade-lvl"),
  goldenLvl: document.getElementById("golden-lvl"),
  upgrade2Lvl: document.getElementById("upgrade_two-lvl"),
  autoFastLvl: document.getElementById("autotwice-lvl"),

  // Clicker area text
  counter: document.getElementById("counter"),
  worth: document.getElementById("worth"),
  autoCounter: document.getElementById("auto-count"),
  perSecond: document.getElementById("per-second"),
  goldenStatus: document.getElementById("golden-status"),

  // Stats
  statClicks: document.getElementById("stat-clicks"),
  statMoney: document.getElementById("stat-money"),

  // Help buttons
  goldenhelp: document.getElementById("clicker-golden-help"),
  upgrade2help: document.getElementById("clicker-upgrade2-help"),
};

function getDefaultState() {
  return {
    count: CONFIG.initialCount,
    clickWorth: CONFIG.initialClickWorth,
    upgradeCount: 0,
    autoCount: CONFIG.initialAutoCount,
    goldenCount: 0,
    upgrade2Count: 0,
    autofastCount: 0,
    lastClickWasGolden: false,
    devUnlockAll: false,
    lifetimeClicks: 0,
    lifetimeMoney: CONFIG.initialCount,
  };
}

function addDecimal(a, b) {
  return Math.round((a + b) * 10) / 10;
}

function loadState() {
  const defaultState = getDefaultState();

  try {
    const raw = localStorage.getItem(CONFIG.storageKey);
    if (!raw) return defaultState;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaultState;

    const safeNumber = (val, fallback, min = 0, max = Infinity) => {
      if (typeof val !== "number" || !Number.isFinite(val)) return fallback;
      return Math.min(max, Math.max(min, val));
    };

    const upgrade2Count = Math.floor(
      safeNumber(parsed.upgrade2Count, 0, 0, CONFIG.upgrade2MaxLevel)
    );
    const hasBonus = upgrade2Count >= 1;

    const upgradeCount = Math.floor(
      safeNumber(
        parsed.upgradeCount,
        0,
        0,
        CONFIG.upgradeMaxLevel + (hasBonus ? CONFIG.levelTwoMaxBonus.upgrade : 0)
      )
    );
    const autoCount = Math.floor(
      safeNumber(
        parsed.autoCount,
        CONFIG.initialAutoCount,
        0,
        CONFIG.autoMaxLevel + (hasBonus ? CONFIG.levelTwoMaxBonus.auto : 0)
      )
    );
    const goldenCount = Math.floor(
      safeNumber(
        parsed.goldenCount,
        0,
        0,
        CONFIG.goldenMaxLevel + (hasBonus ? CONFIG.levelTwoMaxBonus.golden : 0)
      )
    );
    const autofastCount = Math.floor(
      safeNumber(
        parsed.autofastCount ?? parsed.autoFastCount,
        0,
        0,
        CONFIG.autoFastMaxLevel + (hasBonus ? CONFIG.levelTwoMaxBonus.autofast : 0)
      )
    );

    const expectedClickWorth = addDecimal(
      CONFIG.initialClickWorth,
      upgradeCount * CONFIG.upgradeStep
    );

    return {
      count: safeNumber(parsed.count, CONFIG.initialCount, 0),
      clickWorth: safeNumber(parsed.clickWorth, expectedClickWorth, CONFIG.initialClickWorth),
      upgradeCount,
      autoCount,
      goldenCount,
      upgrade2Count,
      autofastCount,
      lastClickWasGolden: Boolean(parsed.lastClickWasGolden),
      devUnlockAll: Boolean(parsed.devUnlockAll),
      lifetimeClicks: Math.floor(
        safeNumber(parsed.lifetimeClicks ?? parsed.totalClicks, 0, 0)
      ),
      lifetimeMoney: safeNumber(parsed.lifetimeMoney, CONFIG.initialCount, 0),
    };
  } catch (err) {
    console.warn("Failed to load save from localStorage:", err);
    return defaultState;
  }
}

const state = loadState();

function saveState() {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(state));
    saveSettings();
  } catch (err) {
    console.warn("Failed to save state to localStorage:", err);
  }
}

function checkAchievementsAndMilestones() {
  checkMillionaireMilestone(state.lifetimeMoney);
  checkHundredThousandMilestone(state.lifetimeMoney);
  evaluateAchievements(state);
}

// Progression & cost helpers
function hasLevelTwoBonus() {
  return (state.upgrade2Count ?? 0) >= 1;
}

function getEffectiveUpgradeMaxLevel() {
  return CONFIG.upgradeMaxLevel + (hasLevelTwoBonus() ? CONFIG.levelTwoMaxBonus.upgrade : 0);
}

function getEffectiveAutoMaxLevel() {
  return CONFIG.autoMaxLevel + (hasLevelTwoBonus() ? CONFIG.levelTwoMaxBonus.auto : 0);
}

function getEffectiveGoldenMaxLevel() {
  return CONFIG.goldenMaxLevel + (hasLevelTwoBonus() ? CONFIG.levelTwoMaxBonus.golden : 0);
}

function getEffectiveAutoFastMaxLevel() {
  return CONFIG.autoFastMaxLevel + (hasLevelTwoBonus() ? CONFIG.levelTwoMaxBonus.autofast : 0);
}

function isUpgradeMaxed() {
  return state.upgradeCount >= getEffectiveUpgradeMaxLevel();
}

function isAutoMaxed() {
  return state.autoCount >= getEffectiveAutoMaxLevel();
}

function isGoldenMaxed() {
  return state.goldenCount >= getEffectiveGoldenMaxLevel();
}

function isUpgrade2Maxed() {
  return (state.upgrade2Count ?? 0) >= CONFIG.upgrade2MaxLevel;
}

function isAutoFastMaxed() {
  return (state.autofastCount ?? 0) >= getEffectiveAutoFastMaxLevel();
}

function isUpgrade2Unlocked() {
  return (
    state.devUnlockAll ||
    (state.autoCount >= CONFIG.autoMaxLevel && state.upgradeCount >= CONFIG.upgradeMaxLevel)
  );
}

function isGoldenUnlocked() {
  return state.devUnlockAll || state.autoCount >= CONFIG.goldenUnlockAutoLevel;
}

function getGoldenChance() {
  return Math.min(1, state.goldenCount * CONFIG.goldenChancePerLevel);
}

function getExponentialCost(baseCost, multiplier, ownedCount) {
  return Math.ceil(baseCost * Math.pow(multiplier, ownedCount));
}

function getUpgradeCost() {
  if (isUpgradeMaxed()) return null;
  return getExponentialCost(CONFIG.upgradeBaseCost, CONFIG.upgradeCostMultiplier, state.upgradeCount);
}

function getAutoCost() {
  if (isAutoMaxed()) return null;
  return getExponentialCost(CONFIG.autoBaseCost, CONFIG.autoCostMultiplier, state.autoCount);
}

function getGoldenCost() {
  if (isGoldenMaxed()) return null;
  return getExponentialCost(CONFIG.goldenBaseCost, CONFIG.goldenCostMultiplier, state.goldenCount);
}

function getUpgrade2Cost() {
  if (isUpgrade2Maxed()) return null;
  return CONFIG.upgrade2Cost;
}

function getAutoFastCost() {
  if (isAutoFastMaxed()) return null;
  return getExponentialCost(
    CONFIG.autoFastBaseCost,
    CONFIG.autoFastCostMultiplier,
    state.autofastCount ?? 0
  );
}

function getAutoFastMultiplier() {
  return 1 + (state.autofastCount ?? 0) * CONFIG.autoFastSpeedBonusPerLevel;
}

function getBasePerSecond() {
  if (state.autoCount <= 0) return 0;
  const ticksPerSecond = 1000 / CONFIG.autoTickMs;
  return state.clickWorth * state.autoCount * ticksPerSecond * getAutoFastMultiplier();
}

function getPerSecond() {
  const basePerSecond = getBasePerSecond();
  if (basePerSecond <= 0) return 0;
  const goldenFactor = 1 + getGoldenChance() * (CONFIG.goldenMultiplier - 1);
  return basePerSecond * goldenFactor;
}

function formatWorth(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

// Rendering
function render() {
  const upgradeMaxed = isUpgradeMaxed();
  const autoMaxed = isAutoMaxed();
  const goldenMaxed = isGoldenMaxed();
  const upgrade2Maxed = isUpgrade2Maxed();
  const autofastMaxed = isAutoFastMaxed();
  const goldenUnlocked = isGoldenUnlocked();
  const upgrade2Unlocked = isUpgrade2Unlocked();
  const upgradeCost = getUpgradeCost();
  const autoCost = getAutoCost();
  const goldenCost = getGoldenCost();
  const upgrade2Cost = getUpgrade2Cost();
  const autoFastCost = getAutoFastCost();
  const perSecond = getPerSecond();

  if (els.counter) {
    els.counter.textContent = "$" + String(Math.floor(state.count));
  }
  if (els.worth) {
    els.worth.textContent = `Click Power: ${formatWorth(state.clickWorth)}x`;
  }
  if (els.autoCounter) {
    els.autoCounter.textContent = `Auto Clickers: ${state.autoCount}`;
  }
  if (els.perSecond) {
    els.perSecond.textContent = `$/Per Second: ${formatWorth(perSecond)}`;
  }

  if (els.upgrade) {
    if (upgradeMaxed) {
      els.upgrade.textContent = "Click Power (MAX)";
      els.upgrade.disabled = true;
    } else {
      els.upgrade.textContent = `Click Power (${upgradeCost})`;
      els.upgrade.disabled = state.count < upgradeCost;
    }
  }

  if (els.auto) {
    if (autoMaxed) {
      els.auto.textContent = "Auto Clicker (MAX)";
      els.auto.disabled = true;
    } else {
      els.auto.textContent = `Auto Clicker (${autoCost})`;
      els.auto.disabled = state.count < autoCost;
    }
  }

  if (els.golden) {
    els.golden.hidden = !goldenUnlocked;
    if (els.goldenhelp) els.goldenhelp.hidden = !goldenUnlocked;

    if (goldenMaxed) {
      els.golden.textContent = "Golden Clicker (MAX)";
      els.golden.disabled = true;
    } else {
      els.golden.textContent = `Golden Clicker (${goldenCost})`;
      els.golden.disabled = !goldenUnlocked || state.count < goldenCost;
    }
  }

  if (els.upgrade2) {
    els.upgrade2.hidden = !upgrade2Unlocked;
    if (els.upgrade2help) els.upgrade2help.hidden = !upgrade2Unlocked;

    if (upgrade2Maxed) {
      els.upgrade2.textContent = "Upgrade Level Two (MAX)";
      els.upgrade2.disabled = true;
    } else {
      els.upgrade2.textContent = `Upgrade Level Two (${upgrade2Cost})`;
      els.upgrade2.disabled = !upgrade2Unlocked || state.count < upgrade2Cost;
    }
  }

  if (els.autofast) {
    if (autofastMaxed) {
      els.autofast.textContent = "Faster Autoclicker (MAX)";
      els.autofast.disabled = true;
    } else {
      els.autofast.textContent = `Faster Auto Clicker (${autoFastCost})`;
      els.autofast.disabled = state.count < autoFastCost;
    }
  }

  if (els.upgradeLvl) {
    els.upgradeLvl.textContent = upgradeMaxed ? `Lv. ${state.upgradeCount} (MAX)` : `Lv. ${state.upgradeCount}`;
  }

  if (els.autoLvl) {
    els.autoLvl.textContent = autoMaxed ? `Lv. ${state.autoCount} (MAX)` : `Lv. ${state.autoCount}`;
  }

  if (els.goldenLvl) {
    els.goldenLvl.hidden = !goldenUnlocked;
    const chancePct = Math.round(getGoldenChance() * 100);
    els.goldenLvl.textContent = goldenMaxed
      ? `Lv. ${state.goldenCount} (MAX · ${chancePct}%)`
      : `Lv. ${state.goldenCount} (${chancePct}%)`;
  }

  if (els.upgrade2Lvl) {
    els.upgrade2Lvl.hidden = !upgrade2Unlocked;
    els.upgrade2Lvl.textContent = upgrade2Maxed ? `Lv. ${state.upgrade2Count} (MAX)` : `Lv. ${state.upgrade2Count}`;
  }
  
  if(els.autoFastLvl){
    els.autoFastLvl.textContent = autofastMaxed ? `Lv. ${state.autofastCount} (MAX)` : `Lv. ${state.autofastCount}`;
  }

  if (els.goldenStatus) {
    els.goldenStatus.hidden = !goldenUnlocked;
    els.goldenStatus.textContent = state.lastClickWasGolden
      ? `Golden Click! (${CONFIG.goldenMultiplier}x)`
      : "";
  }

  if (els.statClicks) {
    els.statClicks.textContent = `Clicks: ${state.lifetimeClicks}`;
  }

  if (els.statMoney) {
    els.statMoney.textContent = `Money: $${Math.floor(state.lifetimeMoney)}`;
  }

  checkAchievementsAndMilestones();
  saveState();
}

// Event handlers
function applyMoneyFromInput() {
  if (!els.setMoneyInput) return;
  const rawValue = els.setMoneyInput.value.trim();
  if (rawValue === "") return;

  const parsed = Number(rawValue);
  if (!Number.isFinite(parsed)) return;

  state.count = Math.max(0, parsed);
  state.lifetimeMoney = Math.max(state.lifetimeMoney, state.count);
  els.setMoneyInput.value = "";
  render();
}

els.clicker?.addEventListener("click", () => {
  const isGolden = state.goldenCount > 0 && Math.random() < getGoldenChance();
  const multiplier = isGolden ? CONFIG.goldenMultiplier : 1;
  const earned = state.clickWorth * multiplier;

  state.lastClickWasGolden = isGolden;
  state.count += earned;
  state.lifetimeClicks += 1;
  state.lifetimeMoney += earned;

  render();
});

els.upgrade?.addEventListener("click", () => {
  if (isUpgradeMaxed()) return;
  const cost = getUpgradeCost();
  if (state.count < cost) return;
  state.count -= cost;
  state.upgradeCount += 1;
  state.clickWorth = addDecimal(state.clickWorth, CONFIG.upgradeStep);
  render();
});

els.auto?.addEventListener("click", () => {
  if (isAutoMaxed()) return;
  const cost = getAutoCost();
  if (state.count < cost) return;
  state.count -= cost;
  state.autoCount += 1;
  render();
});

els.golden?.addEventListener("click", () => {
  if (isGoldenMaxed()) return;
  const cost = getGoldenCost();
  if (state.count < cost) return;
  state.count -= cost;
  state.goldenCount += 1;
  render();
});

els.upgrade2?.addEventListener("click", () => {
  if (isUpgrade2Maxed()) return;
  const cost = getUpgrade2Cost();
  if (state.count < cost) return;
  state.count -= cost;
  state.upgrade2Count = (state.upgrade2Count ?? 0) + 1;
  render();
});

els.autofast?.addEventListener("click", () => {
  if (isAutoFastMaxed()) return;
  const cost = getAutoFastCost();
  if (cost == null || state.count < cost) return;
  state.count -= cost;
  state.autofastCount = (state.autofastCount ?? 0) + 1;
  render();
});

els.zero?.addEventListener("click", () => {
  Object.assign(state, getDefaultState());
  applyDefaultSettings();
  lockAllAchievements();

  localStorage.removeItem(CONFIG.storageKey);
  localStorage.removeItem(CONFIG.settingsStorageKey);
  render();
});

els.unlock?.addEventListener("click", () => {
  state.devUnlockAll = true;
  render();
});

els.setMoneyBtn?.addEventListener("click", applyMoneyFromInput);

els.setMoneyInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    applyMoneyFromInput();
  }
});

// Loops & init
const autoTimerId = setInterval(() => {
  const perSecond = getPerSecond();
  if (perSecond <= 0) return;
  const earned = perSecond * (CONFIG.autoTickMs / 1000);
  state.count += earned;
  state.lifetimeMoney += earned;

  render();
}, CONFIG.autoTickMs);

const backgroundTickId = setInterval(() => {
  checkAchievementsAndMilestones();
}, CONFIG.backgroundTickMs);

render();

window.debug = {
  state,
  render,
};
