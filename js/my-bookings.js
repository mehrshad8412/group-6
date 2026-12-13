document.addEventListener('DOMContentLoaded', function () {
  if (!requireAuth()) return;
  var user = getCurrentUser();
  var listEl = document.getElementById('bookingsList');
  var emptyEl = document.getElementById('emptyState');
  renderBookings();
 
  function renderBookings() {
    var bookings = getBookingsByPhone(user.mobile);
    // createdAt رشته تاریخ است، پس اول به Date تبدیل می‌شود
    bookings.sort(function (a, b) {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
    emptyEl.style.display = bookings.length ? 'none' : 'block';
    listEl.innerHTML = bookings.map(bookingCardHTML).join('');
    bindCancelButtons();
  }
 
  function bookingCardHTML(b) {
    var service = getServiceById(b.serviceId);
    var serviceName = service ? service.name : (b.serviceName || '-');
    var price = (b.price != null) ? Number(b.price) : (service ? service.price : 0);
    var canCancel = (b.status === 'pending' || b.status === 'confirmed');
    return '' +
      '<div class="booking-card">' +
        '<div class="booking-card__head">' +
          '<span class="booking-code">' + b.code + '</span>' +
          '<span class="status-badge status-' + b.status + '">' + statusLabel(b.status) + '</span>' +
        '</div>' +
        '<div>' +
          '<p>خدمت: ' + serviceName + '</p>' +
          '<p>تاریخ: ' + (b.date || '-') + '</p>' +
          '<p>ساعت: ' + (b.time || '-') + '</p>' +
          '<p>قیمت: ' + formatPrice(price) + '</p>' +
        '</div>' +
        '<button class="btn cancel-btn" data-code="' + b.code + '"' +
          (canCancel ? '' : ' disabled style="opacity:.4;cursor:default"') + '>لغو نوبت</button>' +
      '</div>';
  }
 
  function bindCancelButtons() {
    listEl.querySelectorAll('.cancel-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('مطمئنی می‌خوای لغو کنی؟')) return;
        cancelBooking(btn.getAttribute('data-code'));
        renderBookings();
      });
    });
  }
});
 
