// Cross-component signals on the public site (catalog -> lead form, anywhere -> assistant).

export const SELECT_PRODUCT_EVENT = "dp:select-product";
export const OPEN_ASSISTANT_EVENT = "dp:open-assistant";

export function requestQuote(slug: string) {
  window.dispatchEvent(new CustomEvent(SELECT_PRODUCT_EVENT, { detail: slug }));
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
}

export function openAssistant(question?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_ASSISTANT_EVENT, { detail: question }));
}
