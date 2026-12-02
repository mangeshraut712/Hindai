import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/",
  pretendToBeVisual: true,
});

const domWindow = dom.window;

function defineGlobal(name: string, value: unknown) {
  Object.defineProperty(globalThis, name, {
    configurable: true,
    writable: true,
    value,
  });
}

defineGlobal("window", domWindow);
defineGlobal("document", domWindow.document);
defineGlobal("navigator", domWindow.navigator);
defineGlobal("getComputedStyle", domWindow.getComputedStyle.bind(domWindow));

const browserGlobals = [
  "HTMLElement",
  "Element",
  "Node",
  "DocumentFragment",
  "SVGElement",
  "HTMLAudioElement",
  "HTMLMediaElement",
  "Audio",
  "MutationObserver",
  "IntersectionObserver",
  "Event",
  "CustomEvent",
  "KeyboardEvent",
  "MouseEvent",
  "PointerEvent",
] as const;

for (const name of browserGlobals) {
  const value = domWindow[name];
  if (typeof value !== "undefined") {
    defineGlobal(name, value);
  }
}
let animationFrameId = 0;
defineGlobal("requestAnimationFrame", (_callback: FrameRequestCallback) => {
  animationFrameId += 1;
  return animationFrameId;
});
defineGlobal("cancelAnimationFrame", (_id: number) => {});
defineGlobal("IS_REACT_ACT_ENVIRONMENT", true);

if (typeof domWindow.HTMLElement.prototype.scrollIntoView !== "function") {
  domWindow.HTMLElement.prototype.scrollIntoView = () => {};
}

if (typeof domWindow.ResizeObserver !== "function") {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  defineGlobal("ResizeObserver", ResizeObserverStub);
  Object.defineProperty(domWindow, "ResizeObserver", {
    configurable: true,
    writable: true,
    value: ResizeObserverStub,
  });
}
