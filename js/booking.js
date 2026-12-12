/* =========================================================
   booking.js — فرم رزرو نوبت باربرشاپ سلطان
   وابسته به توابع و داده‌های js/data.js و requireAuth در js/auth.js
   ========================================================= */
(() => {
  'use strict';

  const form = document.getElementById('bookingForm');
  if (!form) return;

  const serviceSelect = document.getElementById('serviceSelect');
  const dateInput = document.getElementById('bookingDate');
  const timeSelect = document.getElementById('bookingTime');
  const notesInput = document.getElementById('bookingNotes');
  const messageBox = document.getElementById('bookingMessage');
  const submitButton = document.getElementById('submitBooking');

  const showMessage = (message, type = 'error') => {
    messageBox.textContent = message;
    messageBox.className = `form-message ${type}`;
    messageBox.hidden = false;
  };

  const clearMessage = () => {
    messageBox.textContent = '';
    messageBox.hidden = true;
    messageBox.className = 'form-message';
  };

  // requireAuth در فایل auth.js توسط هم‌تیمی پروژه پیاده‌سازی می‌شود.
  // اگر هنوز در دسترس نیست، ثبت رزرو را باز نمی‌گذاریم تا احراز هویت دور زده نشود.
  if (typeof requireAuth !== 'function') {
    showMessage('سامانه ورود هنوز آماده نیست. پس از فعال شدن بخش احراز هویت دوباره تلاش کن.');
    submitButton.disabled = true;
    return;
  }

  try {
    const authResult = requireAuth();
    if (authResult === false) {
      form.hidden = true;
      return;
    }
  } catch (error) {
    console.error('Authentication check failed:', error);
    showMessage('بررسی ورود با خطا روبه‌رو شد. لطفاً دوباره وارد حساب کاربری شو.');
    submitButton.disabled = true;
    return;
  }

  if (typeof SERVICES === 'undefined' || typeof WORK_HOURS === 'undefined' ||
      typeof getServiceById !== 'function' || typeof isSlotTaken !== 'function' ||
      typeof addBooking !== 'function' || typeof formatPrice !== 'function') {
    showMessage('اطلاعات رزرو بارگذاری نشد. صفحه را دوباره بارگذاری کن.');
    submitButton.disabled = true;
    return;
  }

  const today = new Date();
  const localToday = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  dateInput.min = localToday;

  serviceSelect.innerHTML = '<option value="">خدمت موردنظرت را انتخاب کن</option>';
  SERVICES.forEach(service => {
    const option = document.createElement('option');
    option.value = String(service.id);
    option.textContent = `${service.name} — ${formatPrice(service.price)}`;
    serviceSelect.appendChild(option);
  });

  const requestedServiceId = new URLSearchParams(window.location.search).get('service');
  if (requestedServiceId) {
    const requestedService = getServiceById(requestedServiceId);
    if (requestedService) serviceSelect.value = String(requestedService.id);
  }

  const renderAvailableTimes = () => {
    const selectedDate = dateInput.value;
    timeSelect.innerHTML = '';

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = selectedDate ? 'ساعت موردنظرت را انتخاب کن' : 'ابتدا تاریخ را انتخاب کن';
    timeSelect.appendChild(placeholder);

    if (!selectedDate) {
      timeSelect.disabled = true;
      return;
    }

    let availableCount = 0;
    WORK_HOURS.forEach(time => {
      const option = document.createElement('option');
      option.value = time;
      option.textContent = isSlotTaken(selectedDate, time) ? `${time} — رزرو شده` : time;
      option.disabled = isSlotTaken(selectedDate, time);
      if (!option.disabled) availableCount += 1;
      timeSelect.appendChild(option);
    });

    timeSelect.disabled = availableCount === 0;
    if (availableCount === 0) {
      placeholder.textContent = 'برای این تاریخ ساعت آزادی وجود ندارد';
    }
  };

  dateInput.addEventListener('change', () => {
    clearMessage();
    renderAvailableTimes();
  });

  serviceSelect.addEventListener('change', clearMessage);
  timeSelect.addEventListener('change', clearMessage);

  form.addEventListener('submit', event => {
    event.preventDefault();
    clearMessage();

    const serviceId = serviceSelect.value;
    const selectedService = getServiceById(serviceId);
    const date = dateInput.value;
    const time = timeSelect.value;
    const notes = notesInput.value.trim();

    if (!selectedService) {
      showMessage('لطفاً یک خدمت معتبر انتخاب کن.');
      serviceSelect.focus();
      return;
    }
    if (!date) {
      showMessage('لطفاً تاریخ رزرو را انتخاب کن.');
      dateInput.focus();
      return;
    }
    if (date < localToday) {
      showMessage('تاریخ رزرو نمی‌تواند در گذشته باشد.');
      dateInput.focus();
      return;
    }
    if (!time || !WORK_HOURS.includes(time)) {
      showMessage('لطفاً یکی از ساعت‌های کاری را انتخاب کن.');
      timeSelect.focus();
      return;
    }
    if (isSlotTaken(date, time)) {
      showMessage('این ساعت همین الان رزرو شده است. لطفاً ساعت دیگری انتخاب کن.');
      renderAvailableTimes();
      timeSelect.value = '';
      timeSelect.focus();
      return;
    }

    submitButton.disabled = true;
    submitButton.setAttribute('aria-busy', 'true');

    try {
      const booking = addBooking({
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        price: selectedService.price,
        date,
        time,
        notes
      });
      const trackingCode = typeof booking === 'string' ? booking : booking?.code;
      if (!trackingCode) throw new Error('Booking function did not return a tracking code.');
      window.location.href = `confirmation.html?code=${encodeURIComponent(trackingCode)}`;
    } catch (error) {
      console.error('Could not save booking:', error);
      showMessage('ثبت رزرو انجام نشد. لطفاً دوباره تلاش کن.');
      submitButton.disabled = false;
      submitButton.removeAttribute('aria-busy');
    }
  });

  renderAvailableTimes();
})();
