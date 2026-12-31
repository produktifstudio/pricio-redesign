/* Ad variants for lp.html. One row per ad: lp.html?ad=KEY
   h1     the headline. It should repeat the ad the visitor clicked.
   lead   the line under the headline. It answers the headline. Leave it out to keep the page's own line.
   proof  which set of screens is shown: "found", "ads", "stock" or "prices" (the figures in lp.html marked data-proof).
   size   optional: "m" or "s" sets the headline size by hand (see the function at the end of this file).
   Every number in a lead is on the live site in the same words: about 20 seconds, every day, 60+ days.
   Keep a lead to about 115 characters: up to there it takes three lines on a phone from 360px wide, and the first screen holds.

   This file is loaded in the <head> of lp.html, and lp.html calls PRICIO_APPLY_VARIANT() right after its first screen,
   so the ad's own headline and screens are in place before the first paint. Nobody sees the default first,
   and the pictures of the sets that are not shown are never fetched. */
window.PRICIO_VARIANTS = {
  price: {
    h1: "Who is undercutting your store?",
    lead: "Pricio finds your competitors in about 20 seconds. Then it checks their prices every day and shows who charges less.",
    proof: "prices"
  },
  ads: {
    h1: "Which ads are your competitors running?",
    lead: "Pricio finds your competitors in about 20 seconds, checks their Meta ads every day and flags the ones running 60+ days.",
    proof: "ads"
  },
  stock: {
    h1: "Which competitor just sold out?",
    lead: "Pricio finds your competitors in about 20 seconds. When one sells out, it tells you and suggests a higher price.",
    proof: "stock"
  },
  /* the five headlines of the live site's /lp-1 to /lp-5 */
  lp1: { h1: "Grow your brand without hiring anyone.", proof: "found" },
  lp2: { h1: "Decide faster than your competitor.", proof: "found" },
  lp3: {
    h1: "Stop staring at dashboards. Know what to do next.",
    lead: "When a competitor cuts a price, sells out or starts a new ad, Pricio tells you and suggests what to do.",
    proof: "found"
  },
  lp4: { h1: "Stop running your business blind.", proof: "found" },
  lp5: {
    h1: "Stop repricing by hand.",
    lead: "Pricio finds your competitors in about 20 seconds. Then it checks their prices every day and shows who charges less.",
    proof: "prices"
  }
};

/* Puts the row for ?ad=KEY on the page. Safe to call twice: the second call does nothing. */
window.PRICIO_APPLY_VARIANT = function () {
  var doc = document.documentElement;
  if (doc.hasAttribute('data-ad')) return;
  var headline = document.querySelector('[data-variant-h1]');
  var variants = window.PRICIO_VARIANTS || {};
  var key = new URLSearchParams(location.search).get('ad');
  if (!headline || !key || !Object.prototype.hasOwnProperty.call(variants, key)) return;
  var variant = variants[key];
  doc.setAttribute('data-ad', key);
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
  /* the line under the headline answers it: a variant can bring its own */
  var lead = document.querySelector('[data-variant-lead]');
  /* a number stays on the line with what it counts: "20 seconds" and "60+ days" never break in the middle */
  if (lead && variant.lead) lead.textContent = variant.lead.replace(/(\d\+?) (?=[A-Za-z])/g, '$1\u00a0');
  /* the screens under the field: the set the variant names, or the default set when it names none or one that is not on the page */
  var sets = [].slice.call(document.querySelectorAll('[data-proof]'));
  var wanted = sets.some(function (el) { return el.getAttribute('data-proof') === variant.proof; }) ? variant.proof : 'found';
  sets.forEach(function (el) { el.hidden = el.getAttribute('data-proof') !== wanted; });
  /* the stylesheet reads this to keep one picture from showing twice further down the page */
  doc.setAttribute('data-screens', wanted);
  /* tracking: the same list site.js writes to */
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: 'variant_view', ad: key });
};
