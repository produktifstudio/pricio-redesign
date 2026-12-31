/* Pricio marketing site: the small amount of script the pages need.
   No dependencies. Without it the pages still work as plain links and a plain GET form.

   1. The store field: cleans the address, checks it, then goes to start.html?url=
   2. The sticky bar: shows after the first field has scrolled away, hides near the last one
   3. Tracking hooks: pushes named events to window.dataLayer (never the store address)
   4. Ad variants on lp.html: swaps the headline and the proof for ?ad=KEY (assets/js/variants.js)
   5. The steps of start.html
   6. ?still in the address switches the sticky bar off, for full-page screenshots */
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
    });
  });

  /* links marked data-focus scroll to a field and put the cursor in it */
  all('[data-focus]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var form = document.querySelector(link.getAttribute('href'));
      if (!form) return;
      event.preventDefault();
      var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      form.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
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
    var last = forms[forms.length - 1];
    var typing = false;
    var update = function () {
      var a = first.getBoundingClientRect();
      var b = last.getBoundingClientRect();
      var lastOnScreen = last !== first && b.top < innerHeight && b.bottom > 0;
      bar.classList.toggle('is-on', a.bottom < 0 && !lastOnScreen && !typing);
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    document.addEventListener('focusin', function (e) { typing = e.target.tagName === 'INPUT'; update(); });
    document.addEventListener('focusout', function () { typing = false; update(); });
    update();
  }

  /* ---- 4. ad variants ---- */
  var headline = document.querySelector('[data-variant-h1]');
  var variants = window.PRICIO_VARIANTS || {};
  var key = query.get('ad');
  if (headline && key && Object.prototype.hasOwnProperty.call(variants, key)) {
    var variant = variants[key];
    var text = variant.h1.replace(/\s+/g, ' ');
    var longestWord = Math.max.apply(null, text.split(' ').map(function (word) { return word.length; }));
    /* The headline is set as large as its length and its longest word allow, and finds its own line breaks.
       A phone has less room than a laptop, so a middling headline is small on a phone and medium on a laptop.
       A variant can set its own size with size: "m" or "s". */
    var size = variant.size ? 'mega--' + variant.size
      : text.length <= 30 && longestWord <= 9 ? 'mega--auto'
      : text.length <= 34 && longestWord <= 12 ? 'mega--m' : 'mega--s';
    headline.classList.add(size);
    if (size === 'mega--s' && !variant.size && text.length <= 42 && longestWord <= 14) headline.classList.add('mega--wide-m');
    headline.textContent = text;
    /* the screens beside the field: the set the variant names, or the default set when it names none or one that is not on the page */
    var sets = all('[data-proof]');
    var wanted = sets.some(function (el) { return el.getAttribute('data-proof') === variant.proof; }) ? variant.proof : 'found';
    sets.forEach(function (el) { el.hidden = el.getAttribute('data-proof') !== wanted; });
    track('variant_view', { ad: key });
  }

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
})();
