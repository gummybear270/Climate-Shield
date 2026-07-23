// =========================================================
// EMERGENCY KIT CHECKLIST — kit.js
// localStorage key: "cs_emergency_kit"
// =========================================================

const STORAGE_KEY = "cs_emergency_kit";

const CATEGORIES = [
  {
    id: "water-food",
    label: "Water & Food",
    icon: "💧",
    iconClass: "water",
    items: [
      "1 gallon of water per person per day (3-day minimum supply)",
      "Non-perishable food for at least 3 days",
      "Manual can opener",
      "Infant formula and baby food (if applicable)",
      "Pet food and extra water for pets",
      "Waterproof food storage containers",
    ],
  },
  {
    id: "health-safety",
    label: "Health & Safety",
    icon: "🩺",
    iconClass: "health",
    items: [
      "First aid kit (bandages, antiseptic, gauze)",
      "Prescription medications (7-day supply)",
      "Over-the-counter medications (pain reliever, antacids)",
      "Face masks or N95 respirators",
      "Hand sanitizer and disinfectant wipes",
      "Extra pair of eyeglasses or contact lens supplies",
      "Sanitary items and personal hygiene products",
    ],
  },
  {
    id: "documents-money",
    label: "Documents & Money",
    icon: "📄",
    iconClass: "docs",
    items: [
      "Copies of personal ID, passport, and driver's license",
      "Insurance documents (health, home, vehicle)",
      "Bank account records and credit card information",
      "Emergency contact list (printed)",
      "Cash in small bills (ATMs may be unavailable)",
      "USB drive with digital copies of critical documents",
    ],
  },
  {
    id: "tools-power",
    label: "Tools & Power",
    icon: "🔦",
    iconClass: "tools",
    items: [
      "Flashlight with extra batteries",
      "Battery-powered or hand-crank radio",
      "Portable phone charger (power bank)",
      "Whistle (to signal for help)",
      "Multi-purpose tool or Swiss Army knife",
      "Duct tape and plastic sheeting",
      "Extra blankets or sleeping bags",
      "Local maps (paper, in case GPS is unavailable)",
    ],
  },
  {
    id: "communication",
    label: "Communication",
    icon: "📻",
    iconClass: "comms",
    items: [
      "Emergency contact list (family, neighbours, doctor)",
      "Battery-powered or hand-crank emergency radio",
      "Backup phone battery or solar charger",
      "Notepad and waterproof pen",
      "Know your local emergency broadcast station",
      "Agreed family meeting point if separated",
    ],
  },
];

// ── STATE ──────────────────────────────────────────────────

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ── RENDER ─────────────────────────────────────────────────

function renderKit() {
  const state = loadState();
  const grid = document.getElementById("categories-grid");
  if (!grid) return;

  grid.innerHTML = "";

  CATEGORIES.forEach((cat) => {
    const checkedInCat = cat.items.filter(
      (item) => state[`${cat.id}::${item}`]
    ).length;

    const card = document.createElement("div");
    card.className = "category-card";
    card.innerHTML = `
      <div class="category-header">
        <div class="category-icon ${cat.iconClass}" aria-hidden="true">${cat.icon}</div>
        <div>
          <div class="category-title">${cat.label}</div>
          <div class="category-progress" id="prog-${cat.id}">${checkedInCat}/${cat.items.length} items</div>
        </div>
      </div>
      <ul class="checklist" id="list-${cat.id}"></ul>
    `;

    const list = card.querySelector(`#list-${cat.id}`);

    cat.items.forEach((item) => {
      const key = `${cat.id}::${item}`;
      const checked = !!state[key];

      const li = document.createElement("li");
      li.className = "checklist-item" + (checked ? " checked" : "");

      const cbId = `cb-${key.replace(/\s+/g, "-").replace(/::/g, "-")}`;
      li.innerHTML = `
        <input type="checkbox" id="${cbId}" ${checked ? "checked" : ""} aria-label="${item}">
        <label for="${cbId}">${item}</label>
      `;

      li.querySelector("input").addEventListener("change", (e) => {
        const s = loadState();
        s[key] = e.target.checked;
        saveState(s);
        li.classList.toggle("checked", e.target.checked);
        updateProgress();
        updateCategoryProgress(cat);
      });

      list.appendChild(li);
    });

    grid.appendChild(card);
  });

  updateProgress();
}

// ── PROGRESS ───────────────────────────────────────────────

function updateProgress() {
  const state = loadState();
  const total = CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);
  const done = CATEGORIES.reduce(
    (sum, cat) =>
      sum + cat.items.filter((item) => state[`${cat.id}::${item}`]).length,
    0
  );

  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const fill = document.getElementById("progress-fill");
  const countEl = document.getElementById("progress-count");
  const textEl = document.getElementById("progress-text");

  if (fill) fill.style.width = `${pct}%`;
  if (countEl) countEl.textContent = `${done} / ${total} items`;
  if (textEl) {
    if (pct === 100) {
      textEl.textContent = "✅ Kit Complete!";
    } else if (pct >= 50) {
      textEl.textContent = `${pct}% ready — keep going`;
    } else {
      textEl.textContent = `${pct}% prepared`;
    }
  }
}

function updateCategoryProgress(cat) {
  const state = loadState();
  const done = cat.items.filter(
    (item) => state[`${cat.id}::${item}`]
  ).length;
  const el = document.getElementById(`prog-${cat.id}`);
  if (el) el.textContent = `${done}/${cat.items.length} items`;
}

// ── RESET ──────────────────────────────────────────────────

function resetKit() {
  if (
    window.confirm(
      "Reset all checkboxes? This cannot be undone."
    )
  ) {
    localStorage.removeItem(STORAGE_KEY);
    renderKit();
  }
}

// ── SCROLL TO TOP ──────────────────────────────────────────

const scrollBtn = document.getElementById("scrollTopBtn");
if (scrollBtn) {
  window.addEventListener("scroll", () => {
    scrollBtn.classList.toggle("show", window.scrollY > 300);
  });
  scrollBtn.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );
}

// ── INIT ───────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  renderKit();

  const resetBtn = document.getElementById("reset-btn");
  if (resetBtn) resetBtn.addEventListener("click", resetKit);
});
