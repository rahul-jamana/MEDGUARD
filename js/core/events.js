/**
 * MEDGUARD 360 — Lightweight Pub/Sub Event Bus (Vanilla ES6+)
 * Exposed globally as window.MedGuardEvents
 */
(function (global) {
  "use strict";

  const listeners = new Map();

  const MedGuardEvents = {
    on(eventName, handler) {
      if (!listeners.has(eventName)) listeners.set(eventName, new Set());
      listeners.get(eventName).add(handler);
      return function unsubscribe() {
        MedGuardEvents.off(eventName, handler);
      };
    },
    off(eventName, handler) {
      const set = listeners.get(eventName);
      if (set) set.delete(handler);
    },
    emit(eventName, payload) {
      const set = listeners.get(eventName);
      if (!set) return;
      set.forEach((fn) => {
        try {
          fn(payload);
        } catch (err) {
          console.error(`[MedGuardEvents] listener error for "${eventName}":`, err);
        }
      });
    },
    clearAll() {
      listeners.clear();
    },
  };

  global.MedGuardEvents = MedGuardEvents;
})(window);
