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
defineGlobal("HTMLElement", domWindow.HTMLElement);
defineGlobal("Element", domWindow.Element);
defineGlobal("Node", domWindow.Node);
defineGlobal("DocumentFragment", domWindow.DocumentFragment);
defineGlobal("SVGElement", domWindow.SVGElement);
defineGlobal("HTMLAudioElement", domWindow.HTMLAudioElement);
defineGlobal("HTMLMediaElement", domWindow.HTMLMediaElement);
defineGlobal("Audio", domWindow.Audio);
defineGlobal("getComputedStyle", domWindow.getComputedStyle.bind(domWindow));
defineGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
  return domWindow.setTimeout(() => callback(domWindow.performance.now()), 16);
});
defineGlobal("cancelAnimationFrame", (id: number) => {
  domWindow.clearTimeout(id);
});
defineGlobal("IS_REACT_ACT_ENVIRONMENT", true);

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
