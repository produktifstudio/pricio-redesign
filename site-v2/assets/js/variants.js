/* Headline variants for the ad landing page: lp.html?ad=KEY

   One ad, one headline: the page should repeat what the ad promised.
   To add a variant, add a row here. Nothing else changes.

   h1     the headline. The page sets its size by its length and breaks the lines itself.
   size   optional: "m" or "s" to set the size by hand, when a headline breaks badly. Check 390 and 1440 wide.
   proof  which real screens sit beside the field. Pick the set that shows what the ad talked about:
          "found"   the competitors list, one of their ads and an out-of-stock alert (the default)
          "ads"     three of a competitor's Meta ads, the first flagged as a likely winner
          "alerts"  the notification list (a stock-out, a price cut, an ad check) and the alert with a suggested price.
                    On a phone the list comes first, so the first thing under the field is a competitor's move

   Without ?ad=, or with a key that is not listed, the page shows its default headline. */
window.PRICIO_VARIANTS = {
  price: { h1: "Who is undercutting your store?", proof: "alerts" },
  ads:   { h1: "Which ads are your competitors running?", proof: "ads" },
  stock: { h1: "Which competitor just sold out?", proof: "alerts" },

  /* The headlines of the live /lp-1 to /lp-5 pages, carried over so tests that are running keep working.
     lp5 says Pricio reprices for you. The FAQ says it never changes prices. Settle that before using lp5. */
  lp1: { h1: "Grow your brand without hiring anyone.", proof: "found" },
  lp2: { h1: "Decide faster than your competitor.", proof: "found" },
  lp3: { h1: "Stop staring at dashboards. Know what to do next.", proof: "found" },
  lp4: { h1: "Stop running your business blind.", proof: "found" },
  lp5: { h1: "Stop repricing by hand.", proof: "alerts" }
};
