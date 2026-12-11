const ACHIEVEMENTS_STORAGE_KEY = "boring_clicker_achievements_v1";

const DEFAULT_ACHIEVEMENTS = [
  {
    id: "first-click",
    title: "First Tap",
    summary: "Make your very first manual click.",
    unlocked: false,
    renderHtml: (ach) => `
      <div class="ach-meta">
        <span class="ach-badge ${ach.unlocked ? "unlocked" : "locked"}">${ach.unlocked ? "Unlocked" : "Locked"}</span>
        <span class="ach-reward">Reward: <code>+5%</code> bragging rights</span>
      </div>
      <p>Every boring clicker journey starts with one press of <strong>#clicker</strong>.</p>
    `,
  },
  {
    id: "hundred-clicks",
    title: "Warming Up",
    summary: "Reach 100 total clicks.",
    unlocked: false,
    renderHtml: (ach) => `
      <div class="ach-meta">
        <span class="ach-badge ${ach.unlocked ? "unlocked" : "locked"}">${ach.unlocked ? "Unlocked" : "Locked"}</span>
        <span class="ach-reward">Goal: <code>100</code> total clicks</span>
      </div>
      <p>Keep clicking or let <strong>Auto Counter</strong> do the heavy lifting.</p>
    `,
  },
  {
    id: "first-upgrade",
    title: "Investing Early",
    summary: "Buy any upgrade from the Upgrades box.",
    unlocked: false,
    renderHtml: (ach) => `
      <div class="ach-meta">
        <span class="ach-badge ${ach.unlocked ? "unlocked" : "locked"}">${ach.unlocked ? "Unlocked" : "Locked"}</span>
        <span class="ach-reward">Goal: <code>Lv. 1+</code> in any upgrade</span>
      </div>
      <p>Turn raw clicks into stronger <strong>Worth</strong>, <strong>Per Second</strong> income, or <strong>Golden</strong> bonuses.</p>
    `,
  },
  {
    id: "high-roller",
    title: "Big Spender",
    summary: "Reach $16,000 or save up for Upgrade Level Two.",
    unlocked: false,
    renderHtml: (ach) => `
      <div class="ach-meta">
        <span class="ach-badge ${ach.unlocked ? "unlocked" : "locked"}">${ach.unlocked ? "Unlocked" : "Locked"}</span>
        <span class="ach-reward">Goal: <code>$16,000</code></span>
      </div>
      <p>Unlock late-game scaling—or test it fast with the <strong>Dev</strong> controls.</p>
    `,
  },
];

function loadAchievements() {
  const list = DEFAULT_ACHIEVEMENTS.map((item) => ({ ...item }));
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) return list;
    const savedIds = JSON.parse(raw);
    if (!Array.isArray(savedIds)) return list;

    const unlockedSet = new Set(savedIds);
    list.forEach((item) => {
      item.unlocked = unlockedSet.has(item.id);
    });
  } catch (err) {
    console.warn("Failed to load achievements:", err);
  }
  return list;
}

const achievements = loadAchievements();
let achievementsModalInstance = null;

function saveAchievements() {
  try {
    const unlockedIds = achievements.filter((item) => item.unlocked).map((item) => item.id);
    localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(unlockedIds));
  } catch (err) {
    console.warn("Failed to save achievements:", err);
  }
}

function createAchievementsModal() {
  const backdrop = document.createElement("div");
  backdrop.id = "achievements-modal-backdrop";
  backdrop.className = "ach-backdrop";
  backdrop.hidden = true;
  backdrop.innerHTML = `
    <div class="ach-modal" role="dialog" aria-modal="true" aria-labelledby="achievements-modal-title">
      <div class="ach-modal-header">
        <div>
          <h4 id="achievements-modal-title">Achievements</h4>
          <p id="achievements-progress" class="ach-progress"></p>
        </div>
        <button type="button" id="achievements-modal-close" class="ach-close-btn" aria-label="Close achievements popup">&times;</button>
      </div>
      <div id="achievements-list" class="ach-list"></div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const closeBtn = backdrop.querySelector("#achievements-modal-close");
  const progressEl = backdrop.querySelector("#achievements-progress");
  const listEl = backdrop.querySelector("#achievements-list");

  let lastFocusedButton = null;

  function renderAchievements() {
    const unlockedCount = achievements.filter((item) => item.unlocked).length;
    progressEl.textContent = `${unlockedCount} / ${achievements.length} Unlocked`;

    listEl.innerHTML = achievements
      .map((ach) => {
        const bodyHtml = typeof ach.renderHtml === "function" ? ach.renderHtml(ach) : "";
        return `
          <article class="ach-card ${ach.unlocked ? "is-unlocked" : "is-locked"}">
            <div class="ach-card-top">
              <h5>${ach.title}</h5>
              <span class="ach-status-pill">${ach.unlocked ? "Unlocked" : "Locked"}</span>
            </div>
            <p class="ach-card-summary">${ach.summary}</p>
            <div class="ach-card-custom">${bodyHtml}</div>
          </article>
        `;
      })
      .join("");
  }

  function openAchievements(triggerEl) {
    lastFocusedButton = triggerEl || document.activeElement;
    renderAchievements();
    backdrop.hidden = false;
    closeBtn.focus();
  }

  function closeAchievements() {
    if (backdrop.hidden) return;
    backdrop.hidden = true;
    if (lastFocusedButton && typeof lastFocusedButton.focus === "function") {
      lastFocusedButton.focus();
    }
  }

  function unlockAchievement(id) {
    const target = achievements.find((item) => item.id === id);
    if (target && !target.unlocked) {
      target.unlocked = true;
      saveAchievements();
      if (!backdrop.hidden) {
        renderAchievements();
      }
    }
  }

  function lockAchievement(id) {
    const target = achievements.find((item) => item.id === id);
    if (target && target.unlocked) {
      target.unlocked = false;
      saveAchievements();
      if (!backdrop.hidden) {
        renderAchievements();
      }
    }
  }

  function lockAllAchievements() {
    achievements.forEach((item) => {
      item.unlocked = false;
    });
    saveAchievements();
    if (!backdrop.hidden) {
      renderAchievements();
    }
  }

  closeBtn.addEventListener("click", closeAchievements);

  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) {
      closeAchievements();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !backdrop.hidden) {
      closeAchievements();
    }
  });

  return {
    openAchievements,
    closeAchievements,
    unlockAchievement,
    lockAchievement,
    lockAllAchievements,
  };
}

function getAchievementsModal() {
  if (!achievementsModalInstance) {
    achievementsModalInstance = createAchievementsModal();
  }
  return achievementsModalInstance;
}

export function unlockAchievement(id) {
  getAchievementsModal().unlockAchievement(id);
}

export function lockAllAchievements() {
  getAchievementsModal().lockAllAchievements();
}

export function evaluateAchievements(state) {
  if (state.lifetimeClicks >= 1) {
    unlockAchievement("first-click");
  }
  if (state.lifetimeClicks >= 100) {
    unlockAchievement("hundred-clicks");
  }
  if (
    state.upgradeCount >= 1 ||
    state.autoCount >= 1 ||
    state.goldenCount >= 1 ||
    state.upgrade2Count >= 1
  ) {
    unlockAchievement("first-upgrade");
  }
  if (state.count >= 16000 || state.lifetimeMoney >= 16000 || state.upgrade2Count >= 1) {
    unlockAchievement("high-roller");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const achModal = getAchievementsModal();
  const triggerBtn = document.getElementById("open-achievements-btn");

  if (triggerBtn) {
    triggerBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      achModal.openAchievements(triggerBtn);
    });
  }

  window.unlockAchievement = unlockAchievement;
});