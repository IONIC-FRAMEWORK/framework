import { Window } from "happy-dom";

const window = new Window({ url: "https://localhost/" });

Object.defineProperty(globalThis, "window", { value: window, configurable: true });
Object.defineProperty(globalThis, "document", {
  value: window.document,
  configurable: true,
});
Object.defineProperty(globalThis, "HTMLElement", {
  value: window.HTMLElement,
  configurable: true,
});
Object.defineProperty(globalThis, "Element", {
  value: window.Element,
  configurable: true,
});
Object.defineProperty(globalThis, "Node", {
  value: window.Node,
  configurable: true,
});
Object.defineProperty(globalThis, "MouseEvent", {
  value: window.MouseEvent,
  configurable: true,
});
Object.defineProperty(globalThis, "Event", {
  value: window.Event,
  configurable: true,
});
