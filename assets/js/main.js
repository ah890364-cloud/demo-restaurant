/* مطعم الطبلية — سكربت الصفحة (ديمو) */
(function () {
  'use strict';

  /* ---------- هيدر عند التمرير ---------- */
  var header = document.getElementById('header');
  function onScroll() {
    if (window.scrollY > 12) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- قائمة الموبايل ---------- */
  var burger = document.getElementById('burger');
  var mobileNav = document.getElementById('mobileNav');

  function closeNav() {
    mobileNav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'فتح القائمة');
  }
  function openNav() {
    mobileNav.classList.add('open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'إغلاق القائمة');
  }
  burger.addEventListener('click', function () {
    if (mobileNav.classList.contains('open')) closeNav();
    else openNav();
  });
  mobileNav.addEventListener('click', function (e) {
    if (e.target.closest('a')) closeNav();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNav();
  });
  document.addEventListener('click', function (e) {
    if (!mobileNav.classList.contains('open')) return;
    if (e.target.closest('#mobileNav') || e.target.closest('#burger')) return;
    closeNav();
  });

  /* ---------- تابات المنيو ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.menu-panel'));

  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) {
        panel.classList.toggle('active', on);
        if (on) panel.removeAttribute('hidden');
        else panel.setAttribute('hidden', '');
      }
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowLeft') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowRight') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') next = tabs[0];
      if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });

  /* ---------- ظهور العناصر ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- فورم الحجز ---------- */
  var form = document.getElementById('bookingForm');
  var errorBox = document.getElementById('formError');
  var success = document.getElementById('bookingSuccess');
  var dateInput = document.getElementById('bkDate');
  var DEMO_WA = '201000000000';

  function isoToday() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }
  /* تعبئة اختيار التاريخ بالعربي (21 يوم جاي) */
  var AR_DAYS = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  var AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  function isoOf(d) {
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }
  function fillDates() {
    var today = new Date();
    today.setHours(12, 0, 0, 0);
    for (var i = 0; i < 21; i++) {
      var d = new Date(today.getTime());
      d.setDate(today.getDate() + i);
      var label = AR_DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + AR_MONTHS[d.getMonth()];
      if (i === 0) label = 'النهاردة — ' + label;
      if (i === 1) label = 'بكرة — ' + label;
      var opt = document.createElement('option');
      opt.value = isoOf(d);
      opt.textContent = label;
      dateInput.appendChild(opt);
    }
  }
  fillDates();

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.classList.add('show');
  }
  function clearError() {
    errorBox.textContent = '';
    errorBox.classList.remove('show');
  }

  function cleanPhone(v) {
    return v.replace(/[^\d+]/g, '');
  }
  function phoneOk(v) {
    var p = cleanPhone(v);
    if (/^01[0125]\d{8}$/.test(p)) return true;
    if (/^\+20\d{10}$/.test(p)) return true;
    return false;
  }

  function guestsLabel(v) {
    if (v === 'more') return 'أكثر من 10 أفراد';
    var n = parseInt(v, 10);
    if (n === 1) return 'فرد واحد';
    if (n === 2) return '2 أفراد';
    return n + ' أفراد';
  }

  function prettyDate(iso) {
    if (!iso) return '—';
    var parts = iso.split('-');
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12);
    return AR_DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  function waLink(data) {
    var lines = [
      'السلام عليكم، عايز أحجز طاولة في مطعم الطبلية:',
      'الاسم: ' + data.name,
      'الموبايل: ' + data.phone,
      'عدد الأفراد: ' + data.guests,
      'التاريخ: ' + data.date,
      'الوقت: ' + data.time
    ];
    if (data.note) lines.push('ملاحظات: ' + data.note);
    return 'https://wa.me/' + DEMO_WA + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function collect() {
    return {
      name: document.getElementById('bkName').value.trim(),
      phone: cleanPhone(document.getElementById('bkPhone').value),
      guests: document.getElementById('bkGuests').value,
      date: document.getElementById('bkDate').value,
      time: document.getElementById('bkTime').value,
      note: document.getElementById('bkNote').value.trim()
    };
  }

  function validate(data) {
    if (!data.name || data.name.length < 3) return 'اكتب الاسم بالكامل (3 حروف على الأقل).';
    if (!phoneOk(data.phone)) return 'رقم الموبايل مش مظبوط. اكتبه 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.';
    if (!data.guests) return 'اختار عدد الأفراد.';
    if (!data.date) return 'اختار تاريخ الحجز.';
    if (data.date < isoToday()) return 'التاريخ اللي اخترته عدّى، اختار يوم جاي.';
    if (!data.time) return 'اختار وقت الحجز.';
    return '';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearError();
    var data = collect();
    var err = validate(data);
    if (err) { showError(err); return; }

    var dateText = prettyDate(data.date);
    document.getElementById('okName').textContent = data.name.split(' ')[0];
    document.getElementById('okNameCell').textContent = data.name;
    document.getElementById('okPhone').textContent = data.phone;
    document.getElementById('okGuests').textContent = guestsLabel(data.guests);
    document.getElementById('okDate').textContent = dateText;
    document.getElementById('okTime').textContent = data.time;
    document.getElementById('okNote').textContent = data.note || '—';

    var link = waLink({
      name: data.name, phone: data.phone, guests: guestsLabel(data.guests),
      date: dateText, time: data.time, note: data.note
    });
    document.getElementById('waBookingOk').href = link;
    document.getElementById('waBooking').href = link;

    form.style.display = 'none';
    success.classList.add('show');
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  ['bkName', 'bkPhone', 'bkGuests', 'bkDate', 'bkTime'].forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('input', clearError);
    el.addEventListener('change', clearError);
  });

  /* زر واتساب في الفورم: لو البيانات ناقصة، يفتح واتساب برسالة عامة */
  document.getElementById('waBooking').addEventListener('click', function (e) {
    var data = collect();
    if (!data.name || !phoneOk(data.phone) || !data.guests || !data.date || !data.time) {
      e.preventDefault();
      this.href = 'https://wa.me/' + DEMO_WA + '?text=' + encodeURIComponent('السلام عليكم، عايز أحجز طاولة في مطعم الطبلية.');
      window.open(this.href, '_blank', 'noopener');
    }
  });

  /* ---------- السنة ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

/* ================= طلب سريع على واتساب (سلة) ================= */
(function () {
  'use strict';
  var WA = '201000000000';
  var KEY = 'tabliya-cart-v1';
  var MIN_ORDER = 150;

  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { cart = {}; }

  var barMeta = document.getElementById('abMeta');
  var barCount = document.getElementById('abCount');
  var sheet = document.getElementById('cart');
  var listEl = document.getElementById('cartList');
  var totalEl = document.getElementById('cartTotal');
  var sendEl = document.getElementById('cartSend');
  var hintEl = document.getElementById('cartHint');
  if (!sheet) return;

  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function items() { return Object.keys(cart).map(function (k) { return cart[k]; }); }
  function total() { return items().reduce(function (s, i) { return s + i.price * i.qty; }, 0); }
  function count() { return items().reduce(function (s, i) { return s + i.qty; }, 0); }
  function money(n) { return n + ' ج.م'; }

  function renderBar() {
    var n = count();
    if (n) {
      barCount.hidden = false;
      barCount.textContent = n;
      barMeta.textContent = (n === 1 ? 'صنف واحد' : n + ' أصناف') + ' · ' + money(total());
    } else {
      barCount.hidden = true;
      barMeta.textContent = 'اختار من المنيو وأضف طلبك';
    }
  }

  function renderCart() {
    var rows = items();
    if (!rows.length) {
      listEl.innerHTML = '<p class="cart-empty">السلة فاضية. دوس + جنب أي طبق في المنيو وهو هيظهر هنا.</p>';
    } else {
      listEl.innerHTML = rows.map(function (i) {
        return '<div class="cart-item" data-name="' + i.name + '">' +
            '<div class="ci-name">' + i.name + '<span class="ci-price">' + money(i.price) + ' × ' + i.qty + ' = ' + money(i.price * i.qty) + '</span></div>' +
            '<div class="qty">' +
              '<button type="button" data-act="minus" aria-label="أنقص ' + i.name + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>' +
              '<b>' + i.qty + '</b>' +
              '<button type="button" data-act="plus" aria-label="زود ' + i.name + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>' +
            '</div></div>';
      }).join('');
    }

    var t = total();
    totalEl.textContent = money(t);
    if (!rows.length) {
      hintEl.textContent = 'أقل قيمة أوردر للتوصيل ' + money(MIN_ORDER) + '.';
    } else if (t < MIN_ORDER) {
      hintEl.textContent = 'أقل قيمة أوردر للتوصيل ' + money(MIN_ORDER) + ' — ناقصك ' + money(MIN_ORDER - t) + '.';
    } else {
      hintEl.textContent = 'التوصيل 25 ج.م جوه المعادي.';
    }

    if (rows.length) {
      var lines = ['السلام عليكم، عايز أطلب من مطعم الطبلية:'];
      rows.forEach(function (i) { lines.push('- ' + i.name + ' × ' + i.qty + ' = ' + money(i.price * i.qty)); });
      lines.push('', 'الإجمالي: ' + money(t));
      sendEl.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      sendEl.removeAttribute('aria-disabled');
    } else {
      sendEl.href = 'https://wa.me/' + WA;
      sendEl.setAttribute('aria-disabled', 'true');
    }
  }

  function addItem(name, price) {
    if (!cart[name]) cart[name] = { name: name, price: price, qty: 0 };
    cart[name].qty += 1;
    save(); renderBar(); renderCart();
  }
  function changeQty(name, d) {
    if (!cart[name]) return;
    cart[name].qty += d;
    if (cart[name].qty <= 0) delete cart[name];
    save(); renderBar(); renderCart();
  }
  function openCart() { renderCart(); sheet.hidden = false; document.body.style.overflow = 'hidden'; }
  function closeCart() { sheet.hidden = true; document.body.style.overflow = ''; }

  document.addEventListener('click', function (e) {
    var addBtn = e.target.closest('.dish-add');
    if (addBtn) {
      addItem(addBtn.getAttribute('data-name'), parseInt(addBtn.getAttribute('data-price'), 10) || 0);
      addBtn.classList.add('done');
      setTimeout(function () { addBtn.classList.remove('done'); }, 650);
      return;
    }
    if (e.target.closest('#abOrder') || e.target.closest('[data-open-cart]')) { openCart(); return; }
    if (e.target.closest('[data-cart-close]')) { closeCart(); return; }
    if (e.target.closest('#cartClear')) { cart = {}; save(); renderBar(); renderCart(); return; }
    var q = e.target.closest('[data-act]');
    if (q) {
      var row = q.closest('.cart-item');
      if (row) changeQty(row.getAttribute('data-name'), q.getAttribute('data-act') === 'plus' ? 1 : -1);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !sheet.hidden) closeCart();
  });

  /* خريطة جوجل: بتتحمّل بس لما المستخدم يضغط، عشان الصفحة تفضل سريعة */
  var loadMap = document.getElementById('loadMap');
  if (loadMap) {
    loadMap.addEventListener('click', function () {
      var poster = document.getElementById('mapPoster');
      var frame = document.createElement('iframe');
      frame.src = 'https://maps.google.com/maps?q=' + encodeURIComponent('شارع 9 المعادي القاهرة') + '&z=15&hl=ar&output=embed';
      frame.title = 'خريطة موقع مطعم الطبلية على جوجل مابس';
      frame.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
      frame.setAttribute('allowfullscreen', '');
      frame.addEventListener('load', function () {
        var lbl = poster.parentNode.querySelector('.map-pin-label');
        if (lbl) { lbl.style.display = 'none'; }
      });
      poster.innerHTML = '';
      poster.appendChild(frame);
      loadMap.disabled = true;
      loadMap.setAttribute('aria-hidden', 'true');
    });
  }

  renderBar();
  renderCart();
})();
