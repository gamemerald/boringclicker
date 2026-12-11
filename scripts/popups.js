const MILLIONAIRE_IMAGE_URL = "https://gamemerald.github.io/boringclicker/assests/img/millionaire.jpg";
export const SETTINGS_STORAGE_KEY = "boring_clicker_settings_v1";

export const HELP_CONTENT = {
  "clicker-upgrade-help": {
    title: "Click Power Upgrade",
    summary: "Increases how much your main clicker adds on each manual and auto click.",
    html: `
      <p>Each level raises your <strong>Value</strong> per click.</p>
      <ul>
        <li><strong>Best for:</strong> Active clicking early in a run.</li>
        <li><strong>Tip:</strong> <em>Upgrade Level Two</em> unlocks once you max Click Power and Auto Clicker</li>
      </ul>
      <div class="help-callout">Formula: <code>+0.1 worth</code> per level</div>
    `,
  },
  "clicker-auto-help": {
    title: "Auto Clicker Upgrade",
    summary: "Generates passive progress automatically every second without clicking.",
    html: `
      <p>Adds automatic ticks to your <strong>Per Second</strong> rate.</p>
      <ul>
        <li><strong>Best for:</strong> Steady background income while you manage upgrades.</li>
        <li><strong>Tip:</strong> Scales nicely when combined with click multipliers.</li>
      </ul>
    `,
  },
  "clicker-golden-help": {
    title: "Golden Clicker Upgrade",
    summary: "Unlocks golden bonus chances",
    html: `
      <p>Boosts golden click odds (2x click value) <strong>Golden Status</strong>. Stacks with Auto Clicker</p>
      <ul>
        <li><strong>Best for:</strong> Burst gains</li>
        <li><strong>Tip:</strong> Watch for a golden click.</li>
      </ul>
    `,
  },
  "clicker-upgrade2-help": {
    title: "Upgrade Level Two",
    summary: "Higher tier upgrades for early upgrades",
    html: `
      <p>A heavier investment designed to increase early-game max level for upgrades.</p>
      <ul>
        <li><strong>Cost:</strong> <code>16,000</code>.</li>
      </ul>
    `,
  },
  "clicker-fasterauto-help": {
    title: "Faster Autoclicker",
    summary: "Speeds up rate of autoclicking",
    html: `
      <p>Max out your autoclicker's usefulness</p>
      <ul>
        <li><strong>Cost:</strong> <code>50,000</code>.</li>
      </ul>
    `,
  },
  "rolling-in-the-deep-popup": {
    title: "Rolling in the deep",
    summary: "Make your first one hundred thousand!",
    html: `
      <p>Brag to your friends</p>
      <ul>
        <li style="color: green;"><strong>Best for:</strong> Becoming rich rich</li>
        <li><strong>Unlocked:</strong> Golden Cursor (Can be turned off in settings).</li>
      </ul>
    `,
  },
  "millionaire-popup": {
    title: "Millionaire's Club",
    summary: "Make your first one million!",
    html: `
      <p>Brag to your friends</p>
      <ul>
        <li style="color: green;"><strong>Best for:</strong> Being rich</li>
      </ul>
    `,
  },
};

let helpModalInstance = null;

function createHelpModal() {
  const backdrop = document.createElement("div");
  backdrop.id = "help-modal-backdrop";
  backdrop.className = "help-backdrop";
  backdrop.hidden = true;
  backdrop.innerHTML = `
    <div class="help-modal" role="dialog" aria-modal="true" aria-labelledby="help-modal-title">
      <div class="help-modal-header">
        <h4 id="help-modal-title"></h4>
        <button type="button" id="help-modal-close" class="help-close-btn" aria-label="Close help popup">×</button>
      </div>
      <p id="help-modal-summary" class="help-modal-summary"></p>
      <div id="help-modal-body" class="help-modal-body"></div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const closeBtn = backdrop.querySelector("#help-modal-close");
  const titleEl = backdrop.querySelector("#help-modal-title");
  const summaryEl = backdrop.querySelector("#help-modal-summary");
  const bodyEl = backdrop.querySelector("#help-modal-body");

  let lastFocusedButton = null;

  function openHelp(buttonId, triggerEl) {
    const data = HELP_CONTENT[buttonId];
    if (!data) return;

    lastFocusedButton = triggerEl || document.activeElement;
    titleEl.textContent = data.title;
    summaryEl.textContent = data.summary;
    bodyEl.innerHTML = data.html;

    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add("is-open"));
    closeBtn.focus();
  }

  function closeHelp() {
    if (backdrop.hidden) return;
    backdrop.classList.remove("is-open");
    backdrop.hidden = true;
    if (lastFocusedButton && typeof lastFocusedButton.focus === "function") {
      lastFocusedButton.focus();
    }
  }

  closeBtn.addEventListener("click", closeHelp);

  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) {
      closeHelp();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !backdrop.hidden) {
      closeHelp();
    }
  });

  return { openHelp, closeHelp };
}

function getHelpModal() {
  if (!helpModalInstance) {
    helpModalInstance = createHelpModal();
  }
  return helpModalInstance;
}

export function showPopup(popupId, triggerEl = null) {
  getHelpModal().openHelp(popupId, triggerEl);
}

export function hidePopup() {
  if (helpModalInstance) {
    helpModalInstance.closeHelp();
  }
}

function getDefaultSettings() {
  return {
    bgColor: "#f4f4f9",
    soundEnabled: true,
    imageEnabled: true,
    hasShownMillionaire: false,
    hasShownHundredThousand: false,
    goldenCursorEnabled: true,
  };
}

function loadSettings() {
  const defaults = getDefaultSettings();
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaults;

    return {
      bgColor: typeof parsed.bgColor === "string" ? parsed.bgColor : defaults.bgColor,
      soundEnabled:
        typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : defaults.soundEnabled,
      imageEnabled:
        typeof parsed.imageEnabled === "boolean" ? parsed.imageEnabled : defaults.imageEnabled,
      hasShownMillionaire:
        typeof parsed.hasShownMillionaire === "boolean"
          ? parsed.hasShownMillionaire
          : defaults.hasShownMillionaire,
      hasShownHundredThousand:
        typeof parsed.hasShownHundredThousand === "boolean"
          ? parsed.hasShownHundredThousand
          : defaults.hasShownHundredThousand,
      goldenCursorEnabled:
        typeof parsed.goldenCursorEnabled === "boolean"
          ? parsed.goldenCursorEnabled
          : defaults.goldenCursorEnabled,
    };
  } catch (err) {
    console.warn("Failed to load settings from localStorage:", err);
    return defaults;
  }
}

export const settings = loadSettings();

export function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn("Failed to save settings to localStorage:", err);
  }
}

function applyBackgroundImage() {
  if (!settings.imageEnabled || !settings.hasShownMillionaire) {
    document.body.style.backgroundImage = "";
    return;
  }
  document.body.style.backgroundImage = `url("${MILLIONAIRE_IMAGE_URL}")`;
}

function applyGoldenCursor(isRich = settings.hasShownHundredThousand) {
  const shouldUseGoldCursor = Boolean(settings.goldenCursorEnabled) && Boolean(isRich);

  if (shouldUseGoldCursor) {
    document.body.classList.add("gold-cursor");
  } else {
    document.body.classList.remove("gold-cursor");
    document.body.style.cursor = "";
  }
}

export function applySettings() {
  const bgColorInput = document.getElementById("bg-color-input");
  const soundToggle = document.getElementById("sound-toggle");
  const bgImgToggle = document.getElementById("bg-image-toggle");
  const cursorToggle = document.getElementById("cursor-toggle");

  document.body.style.backgroundColor = settings.bgColor;
  applyBackgroundImage();
  applyGoldenCursor();

  if (bgColorInput) bgColorInput.value = settings.bgColor;
  if (soundToggle) soundToggle.checked = settings.soundEnabled;
  if (bgImgToggle) bgImgToggle.checked = settings.imageEnabled;
  if (cursorToggle) cursorToggle.checked = settings.goldenCursorEnabled;

  saveSettings();
}

export function applyDefaultSettings() {
  Object.assign(settings, getDefaultSettings());
  applySettings();
}

export function checkHundredThousandMilestone(lifetimeMoney, threshold = 100000) {
  if (lifetimeMoney >= threshold) {
    
    if(!settings.hasShownHundredThousand){
      settings.hasShownHundredThousand = true;
      if (!settings.hasShownMillionaire) {
        showPopup("rolling-in-the-deep-popup");
      }
    }
    
    applyGoldenCursor(true);
    saveSettings();
  }else{
    applyGoldenCursor(false);
  }
}

export function checkMillionaireMilestone(lifetimeMoney, threshold = 1000000) {
  if (lifetimeMoney >= threshold) {
    if (!settings.hasShownMillionaire) {
      settings.hasShownMillionaire = true;
      showPopup("millionaire-popup");
    }

    applyBackgroundImage();
    applyGoldenCursor(true);
    saveSettings();
  } else {
    document.body.style.backgroundImage = "";
    document.body.style.backgroundColor = settings.bgColor;
    applyGoldenCursor(false);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const helpModal = getHelpModal();

  Object.keys(HELP_CONTENT).forEach((btnId) => {
    const btn = document.getElementById(btnId);
    if (!btn) return;

    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      helpModal.openHelp(btnId, btn);
    });
  });

  const openBtn = document.getElementById("open-settings-btn");
  const closeBtn = document.getElementById("close-settings-btn");
  const modal = document.getElementById("settings-modal");
  const form = document.getElementById("settings-form");
  const bgColorInput = document.getElementById("bg-color-input");
  const soundToggle = document.getElementById("sound-toggle");
  const bgImgToggle = document.getElementById("bg-image-toggle");
  const cursorToggle = document.getElementById("cursor-toggle");

  if (openBtn && modal) {
    openBtn.addEventListener("click", () => {
      applySettings();
      modal.showModal();
    });
  }

  if (closeBtn && modal) {
    closeBtn.addEventListener("click", () => {
      modal.close();
    });
  }

  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        modal.close();
      }
    });
  }

  if (form && modal) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (bgColorInput) settings.bgColor = bgColorInput.value;
      if (soundToggle) settings.soundEnabled = soundToggle.checked;
      if (bgImgToggle) settings.imageEnabled = bgImgToggle.checked;
      if (cursorToggle) settings.goldenCursorEnabled = cursorToggle.checked;
      applySettings();
      modal.close();
    });
  }

  applySettings();
});
