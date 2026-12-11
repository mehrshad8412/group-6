/* auth.js — ثبت‌نام، ورود، خروج و محافظت از صفحات */
var USERS_KEY = 'users';
var CURRENT_USER_KEY = 'currentUser';

function _read(key, fallback) {
  try {
    var v = (typeof getStore === 'function') ? getStore(key) : JSON.parse(localStorage.getItem(key));
    return (v === null || v === undefined) ? fallback : v;
  } catch (e) { return fallback; }
}
function _write(key, value) {
  if (typeof setStore === 'function') setStore(key, value);
  else localStorage.setItem(key, JSON.stringify(value));
}
function _remove(key) { localStorage.removeItem(key); }

// تبدیل ارقام فارسی/عربی به انگلیسی
function normalizeDigits(s) {
  return String(s || '')
    .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
    .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
}

function register(fullName, mobile, password) {
  var users = _read(USERS_KEY, []);
  mobile = normalizeDigits(mobile).trim();
  if (users.some(function (u) { return u.mobile === mobile; })) {
    return { ok: false, error: 'این شماره موبایل قبلاً ثبت‌نام کرده است.' };
  }
  users.push({ id: Date.now(), fullName: fullName.trim(), mobile: mobile, password: password });
  _write(USERS_KEY, users);
  return { ok: true };
}

function login(mobile, password) {
  var users = _read(USERS_KEY, []);
  mobile = normalizeDigits(mobile).trim();
  var user = users.find(function (u) { return u.mobile === mobile && u.password === password; });
  if (!user) return { ok: false, error: 'شماره موبایل یا رمز عبور اشتباه است.' };
  _write(CURRENT_USER_KEY, { id: user.id, fullName: user.fullName, mobile: user.mobile });
  return { ok: true, user: user };
}

function logout() {
  _remove(CURRENT_USER_KEY);
  window.location.href = 'index.html';
}

function getCurrentUser() {
  return _read(CURRENT_USER_KEY, null);
}

function requireAuth() {
  if (!getCurrentUser()) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

/* ---------- منطق فرم‌ها ---------- */
document.addEventListener('DOMContentLoaded', function () {
  var regForm = document.getElementById('registerForm');
  var loginForm = document.getElementById('loginForm');

  function showError(id, msg) {
    var el = document.getElementById(id);
    if (el) { el.textContent = msg || ''; }
  }

  if (regForm) {
    regForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = regForm.fullName.value.trim();
      var mobile = normalizeDigits(regForm.mobile.value).trim();
      var pass = regForm.password.value;
      var confirm = regForm.confirmPassword.value;
      ['nameError', 'mobileError', 'passwordError', 'confirmError', 'formError'].forEach(function (i) { showError(i, ''); });

      var ok = true;
      if (!name) { showError('nameError', 'نام کامل را وارد کنید.'); ok = false; }
      if (!/^09\d{9}$/.test(mobile)) { showError('mobileError', 'شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.'); ok = false; }
      if (pass.length < 6) { showError('passwordError', 'رمز عبور حداقل ۶ کاراکتر باشد.'); ok = false; }
      if (pass !== confirm) { showError('confirmError', 'تکرار رمز عبور با رمز یکی نیست.'); ok = false; }
      if (!ok) return;

      var res = register(name, mobile, pass);
      if (!res.ok) { showError('formError', res.error); return; }
      window.location.href = 'login.html';
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      showError('formError', '');
      var res = login(loginForm.mobile.value, loginForm.password.value);
      if (!res.ok) { showError('formError', res.error); return; }
      window.location.href = 'index.html';
    });
  }
});
