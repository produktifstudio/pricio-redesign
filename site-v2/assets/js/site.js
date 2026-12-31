/* Pricio marketing site: the small amount of script the pages need.
   No dependencies. Without it the pages still work as plain links and a plain GET form.

   1. The store field: cleans the address, checks it, then goes to start.html?url=
   2. The sticky bar: shows after the first field has scrolled away, and stays away while a field,
      another "Find my competitors" button or the footer is on screen
   3. Tracking hooks: pushes named events to window.dataLayer (never the store address)
   4. Ad variants on lp.html: the swap for ?ad=KEY lives in assets/js/variants.js and runs before the first paint
   5. The steps of start.html
   6. ?still in the address switches the sticky bar off, for full-page screenshots
   7. Lists marked data-fold start open and are folded on a phone */
(function () {
  var doc = document.documentElement;
  var query = new URLSearchParams(location.search);
  var all = function (selector, root) { return [].slice.call((root || document).querySelectorAll(selector)); };
  if (query.has('still')) doc.classList.add('is-still');

  /* ---- 3. tracking ---- */
  window.dataLayer = window.dataLayer || [];
  function track(name, data) {
    var row = { event: name };
    for (var key in data) if (Object.prototype.hasOwnProperty.call(data, key)) row[key] = data[key];
    window.dataLayer.push(row);
  }

  /* ---- 1. the store field ---- */
  /* "https://www.MyStore.com/products/x" becomes "mystore.com" */
  function cleanAddress(value) {
    return (value || '').trim().toLowerCase()
      .replace(/^[a-z]+:\/\//, '')
      .replace(/^www\./, '')
      .split(/[\/?#\s]/)[0];
  }
  function looksLikeAddress(value) {
    return /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(value);
  }

  var forms = all('form.ask');
  forms.forEach(function (form) {
    var input = form.querySelector('input');
    form.addEventListener('submit', function (event) {
      var address = cleanAddress(input.value);
      if (!looksLikeAddress(address)) {
        event.preventDefault();
        form.classList.add('is-invalid');
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        track('store_invalid', { form: form.getAttribute('data-form') });
        return;
      }
      input.value = address;
      track('store_submit', { form: form.getAttribute('data-form') });
    });
    input.addEventListener('input', function () {
      form.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      /* a page has the field twice: what is typed in one is kept in the other */
      forms.forEach(function (other) { if (other !== form) other.querySelector('input').value = input.value; });
    });
  });

  /* links marked data-focus scroll to a field and put the cursor in it.
     data-focus="nearest" (the sticky bar) goes to whichever field is closer, so nobody is sent a whole page back. */
  function nearestForm() {
    var middle = innerHeight / 2;
    return forms.slice().sort(function (a, b) {
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return Math.abs(ra.top + ra.height / 2 - middle) - Math.abs(rb.top + rb.height / 2 - middle);
    })[0];
  }
  all('[data-focus]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var form = link.getAttribute('data-focus') === 'nearest' && forms.length ? nearestForm() : document.querySelector(link.getAttribute('href'));
      if (!form) return;
      event.preventDefault();
      var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      /* on a phone the field goes to the top of the screen, clear of the keyboard that opens next */
      var phone = matchMedia('(max-width: 39.99rem)').matches;
      form.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: phone ? 'start' : 'center' });
      var input = form.querySelector('input');
      if (input) input.focus({ preventScroll: true });
      track('cta_click', { place: link.getAttribute('data-track') || 'link' });
    });
  });
  all('[data-track]:not([data-focus])').forEach(function (el) {
    el.addEventListener('click', function () { track('cta_click', { place: el.getAttribute('data-track') }); });
  });

  /* ---- 2. the sticky bar ---- */
  var bar = document.querySelector('.stick');
  if (bar && forms.length) {
    var first = forms[0];
    /* one way to act on screen at a time: the bar stays away while any of these can be seen */
    var quiet = forms.concat(all('main [data-focus]'), all('.foot'));
    var typing = false;
    var onScreen = function (el) {
      var box = el.getBoundingClientRect();
      return box.height > 0 && box.top < innerHeight && box.bottom > 0;
    };
    var update = function () {
      bar.classList.toggle('is-on', first.getBoundingClientRect().bottom < 0 && !typing && !quiet.some(onScreen));
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    document.addEventListener('focusin', function (e) { typing = e.target.tagName === 'INPUT'; update(); });
    document.addEventListener('focusout', function () { typing = false; update(); });
    update();
  }

  /* ---- 4. ad variants ---- */
  /* lp.html sets the ad's headline, line and screens itself, right after its first screen (assets/js/variants.js).
     This call only covers a page that forgot to: a second call does nothing. */
  if (window.PRICIO_APPLY_VARIANT) window.PRICIO_APPLY_VARIANT();

  /* ---- 5. the steps of start.html ---- */
  var start = document.querySelector('[data-start]');
  if (start) {
    var show = function (name) {
      all('[data-step]', start).forEach(function (el) { el.hidden = el.getAttribute('data-step') !== name; });
      track('start_step', { step: name });
    };
    var handOff = function (address) {
      var slot = start.querySelector('[data-store]');
      if (slot && address) slot.textContent = address;
      all('[data-handoff-for]', start).forEach(function (el) {
        el.hidden = (el.getAttribute('data-handoff-for') === 'store') !== Boolean(address);
      });
      show('handoff');
    };
    var given = cleanAddress(query.get('url'));
    if (looksLikeAddress(given)) handOff(given);            /* typed on the homepage: no second form */
    else if (query.get('live') === 'no') show('niche');
    else if (query.get('live') === 'yes') show('store');
    else show('live');

    all('.chip', start).forEach(function (chip) {
      chip.addEventListener('click', function () {
        chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      });
    });
    all('[data-handoff]', start).forEach(function (button) {
      button.addEventListener('click', function () { handOff(''); });
    });
  }

  /* ---- 7. lists that fold on a phone ---- */
  /* In the markup they are open, so a wide screen and a browser without script show everything. */
  if (matchMedia('(max-width: 39.99rem)').matches) {
    all('details[data-fold]').forEach(function (list) { list.open = false; });
  }
})();
