/** Accessibility choices saved on this browser and applied as data attributes on <html>. */
export const ACCESSIBILITY_STORAGE_KEY = "botfight:accessibility";

export const DEFAULT_ACCESSIBILITY_PREFERENCES = Object.freeze({
    reduceMotion: false,
    highContrast: false,
    underlineLinks: false,
});

const ATTRIBUTES = {
    reduceMotion: "data-reduce-motion",
    highContrast: "data-high-contrast",
    underlineLinks: "data-underline-links",
};

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const listeners = new Set();

function normalize(value) {
    return Object.fromEntries(
        Object.keys(DEFAULT_ACCESSIBILITY_PREFERENCES).map((key) => [key, value?.[key] === true]),
    );
}

export function readAccessibilityPreferences(storage) {
    try {
        return normalize(JSON.parse((storage ?? globalThis.localStorage).getItem(ACCESSIBILITY_STORAGE_KEY)));
    } catch {
        return normalize(null);
    }
}

export function applyAccessibilityPreferences(preferences, root = globalThis.document?.documentElement) {
    if (!root) return;
    for (const [key, attribute] of Object.entries(ATTRIBUTES)) {
        root.toggleAttribute(attribute, preferences[key] === true);
    }
}

/** Applies the change even when the browser refuses to store it; returns whether it was stored. */
export function saveAccessibilityPreferences(preferences, storage) {
    const next = normalize(preferences);
    applyAccessibilityPreferences(next);
    let stored = true;
    try {
        (storage ?? globalThis.localStorage).setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify(next));
    } catch {
        stored = false;
    }
    listeners.forEach((listener) => listener());
    return stored;
}

/** True when the operating system or the player's own setting asks for less motion. */
export function prefersReducedMotion() {
    if (globalThis.document?.documentElement?.hasAttribute?.(ATTRIBUTES.reduceMotion)) return true;
    return Boolean(globalThis.window?.matchMedia?.(REDUCED_MOTION_QUERY)?.matches);
}

/** Calls the listener when either source of the reduced-motion preference changes. */
export function subscribeToReducedMotion(listener) {
    const mediaQuery = globalThis.window?.matchMedia?.(REDUCED_MOTION_QUERY);
    mediaQuery?.addEventListener?.("change", listener);
    listeners.add(listener);
    return () => {
        mediaQuery?.removeEventListener?.("change", listener);
        listeners.delete(listener);
    };
}
