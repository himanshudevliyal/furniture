// Google Ads conversion tracking ("Request quote" conversion action).
// The Google tag itself (gtag + the AW config) is loaded once in app/layout.js;
// this only reports a conversion, and only after a submission really succeeded.
export const ADS_ID = "AW-11432116389";
const QUOTE_CONVERSION = `${ADS_ID}/4HcRCOD6uMgdEKWBocsq`;

export function trackQuoteConversion() {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", "conversion", {
    send_to: QUOTE_CONVERSION,
    value: 1.0,
    currency: "INR",
  });
}
