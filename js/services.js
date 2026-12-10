/* =========================================================
   services.js — نمایش لیست خدمات و فیلتر دسته‌بندی
   ========================================================= */

const serviceListEl = document.getElementById("serviceList");
const filterBarEl = document.getElementById("filterBar");

let currentCategory = "همه";

/* ---------- ساخت دکمه‌های فیلتر ---------- */
function renderFilters() {
  const categories = ["همه", ...new Set(SERVICES.map(s => s.category))];
  filterBarEl.innerHTML = categories.map(cat => `
    <button class="filter-btn ${cat === currentCategory ? "active" : ""}"
            data-cat="${cat}">
      ${cat}
    </button>
  `).join("");

  filterBarEl.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      currentCategory = btn.dataset.cat;
      renderFilters();
      renderServices();
    });
  });
}

/* ---------- ساخت کارت خدمات ---------- */
function renderServices() {
  const list = currentCategory === "همه"
    ? SERVICES
    : SERVICES.filter(s => s.category === currentCategory);

  if (!list.length) {
    serviceListEl.innerHTML = `<p class="empty">خدمتی در این دسته وجود ندارد.</p>`;
    return;
  }

  serviceListEl.innerHTML = list.map(s => `
    <div class="service-row">
      <div class="service-icon">
        <i class="fa-solid ${s.icon}"></i>
      </div>

      <div class="service-info">
        <h3>${s.name}</h3>
        <p>${s.desc}</p>
        <span class="service-meta">
          <i class="fa-regular fa-clock"></i> ${s.duration} دقیقه
        </span>
      </div>

      <div class="service-side">
        <span class="price">${formatPrice(s.price)}</span>
        <a href="booking.html?service=${s.id}" class="btn btn-gold btn-sm">
          رزرو
        </a>
      </div>
    </div>
  `).join("");
}

/* ---------- شروع ---------- */
renderFilters();
renderServices();