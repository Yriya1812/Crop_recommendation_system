import type Lenis from "lenis";
import type { Reading } from "./crops";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
  interface WindowEventMap {
    "advisor:load": CustomEvent<{ values: Reading; run?: boolean }>;
    "library:open": CustomEvent<{ id: string }>;
  }
}

export function scrollToId(id: string, offset = -8) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = window.__lenis;
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.5 });
  else {
    const y = el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: y, behavior: "smooth" });
  }
}

export function lockScroll(locked: boolean) {
  const lenis = window.__lenis;
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

/** Load readings into the advisor from anywhere on the page. */
export function loadIntoAdvisor(values: Reading, run = true) {
  window.dispatchEvent(new CustomEvent("advisor:load", { detail: { values, run } }));
  scrollToId("advisor");
}

export function openCrop(id: string) {
  window.dispatchEvent(new CustomEvent("library:open", { detail: { id } }));
}
