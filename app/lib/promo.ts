/**
 * Dismissible announcement bar (affiliate program). Dismissal is saved in localStorage;
 * `promoInitScript` adds `promo-dismissed` to <html> before first paint so it never flashes.
 */
const STORAGE_KEY = "promo-affiliate-dismissed";

export const promoInitScript = `(function () {
  try {
    if (localStorage.getItem("${STORAGE_KEY}")) document.documentElement.classList.add("promo-dismissed");
  } catch (e) {}
})();`;

export function dismissPromo() {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {}
  document.documentElement.classList.add("promo-dismissed");
}
