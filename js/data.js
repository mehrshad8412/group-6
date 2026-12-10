/* =========================================================
   data.js — داده‌های اولیه و توابع ذخیره‌سازی (localStorage)
   ========================================================= */

/* ---------- خدمات آرایشگاه ---------- */
const SERVICES = [
  {
    id: 1,
    name: "کوتاهی مو",
    desc: "کوتاهی حرفه‌ای با جدیدترین متدها و مشاوره رایگان",
    price: 250000,
    duration: 30,
    icon: "fa-scissors",
    category: "مو"
  },
  {
    id: 2,
    name: "اصلاح ریش",
    desc: "فرم‌دهی و اصلاح ریش با تیغ سنتی و حوله گرم",
    price: 150000,
    duration: 20,
    icon: "fa-razor",
    category: "ریش"
  },
  {
    id: 3,
    name: "کوتاهی + اصلاح (پکیج)",
    desc: "کوتاهی مو و اصلاح ریش به‌صورت یکجا با تخفیف ویژه",
    price: 350000,
    duration: 45,
    icon: "fa-star",
    category: "پکیج"
  },
  {
    id: 4,
    name: "رنگ و مش",
    desc: "رنگ‌آمیزی و مش با مواد درجه‌یک و بدون آسیب به مو",
    price: 450000,
    duration: 90,
    icon: "fa-spray-can-sparkles",
    category: "رنگ"
  },
  {
    id: 5,
    name: "اصلاح ابرو",
    desc: "فرم‌دهی دقیق ابرو متناسب با فرم صورت",
    price: 80000,
    duration: 15,
    icon: "fa-eye",
    category: "صورت"
  },
  {
    id: 6,
    name: "ماساژ سر و صورت",
    desc: "ماساژ آرامش‌بخش سر و صورت با روغن‌های طبیعی",
    price: 200000,
    duration: 30,
    icon: "fa-hand-sparkles",
    category: "مراقبت"
  },
  {
    id: 7,
    name: "شست‌وشوی تخصصی مو",
    desc: "شست‌وشو با شامپوهای مخصوص و ماساژ کف سر",
    price: 100000,
    duration: 20,
    icon: "fa-shower",
    category: "مراقبت"
  },
  {
    id: 8,
    name: "اتو و سشوار",
    desc: "حالت‌دهی و اتوکشی مو برای مهمانی و مجالس",
    price: 180000,
    duration: 25,
    icon: "fa-wind",
    category: "مو"
  }
];

/* ---------- ساعات کاری سالن ---------- */
const WORK_HOURS = ["10:00", "11:00", "12:00", "13:00", "14:00",
                    "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"];

/* =========================================================
   توابع کمکی localStorage
   ========================================================= */

/* خواندن یک کلید (با مقدار پیش‌فرض) */
function getStore(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/* ذخیره یک کلید */
function setStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/* =========================================================
   توابع رزرو
   ========================================================= */

/* گرفتن همه رزروها */
function getBookings() {
  return getStore("bookings", []);
}

/* ذخیره کل لیست رزروها */
function saveBookings(list) {
  setStore("bookings", list);
}

/* افزودن یک رزرو جدید و برگرداندن کد پیگیری */
function addBooking(booking) {
  const bookings = getBookings();
  const code = "SLN-" + Math.floor(100000 + Math.random() * 900000);
  const newBooking = {
    id: Date.now(),
    code,
    status: "pending", // pending | confirmed | canceled
    createdAt: new Date().toISOString(),
    ...booking
  };
  bookings.push(newBooking);
  saveBookings(bookings);
  return newBooking;
}

/* لغو یک رزرو با کد پیگیری */
function cancelBooking(code) {
  const bookings = getBookings();
  const idx = bookings.findIndex(b => b.code === code);
  if (idx > -1) {
    bookings[idx].status = "canceled";
    saveBookings(bookings);
    return true;
  }
  return false;
}

/* گرفتن رزروهای یک کاربر (بر اساس شماره موبایل) */
function getBookingsByPhone(phone) {
  return getBookings().filter(b => b.phone === phone);
}

/* چک کردن اینکه یک ساعت در یک تاریخ آزاده یا نه */
function isSlotTaken(date, time) {
  return getBookings().some(
    b => b.date === date && b.time === time && b.status !== "canceled"
  );
}

/* =========================================================
   ابزارهای نمایشی
   ========================================================= */

/* تبدیل عدد به قیمت فارسی با جداکننده */
function formatPrice(num) {
  return num.toLocaleString("fa-IR") + " تومان";
}

/* تبدیل وضعیت به متن فارسی */
function statusLabel(status) {
  const map = {
    pending: "در انتظار تأیید",
    confirmed: "تأیید شده",
    canceled: "لغو شده"
  };
  return map[status] || status;
}

/* پیدا کردن خدمت با id */
function getServiceById(id) {
  return SERVICES.find(s => s.id === Number(id));
}