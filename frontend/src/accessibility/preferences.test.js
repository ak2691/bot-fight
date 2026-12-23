import assert from "node:assert/strict";
import test from "node:test";
import {
    ACCESSIBILITY_STORAGE_KEY,
    applyAccessibilityPreferences,
    DEFAULT_ACCESSIBILITY_PREFERENCES,
    readAccessibilityPreferences,
    saveAccessibilityPreferences,
} from "./preferences.js";

function memoryStorage(initial = {}) {
    const values = new Map(Object.entries(initial));
    return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test("preferences survive a save and ignore unknown or malformed values", () => {
    const storage = memoryStorage();
    assert.equal(saveAccessibilityPreferences({ highContrast: true, other: true }, storage), true);
    assert.deepEqual(readAccessibilityPreferences(storage), { ...DEFAULT_ACCESSIBILITY_PREFERENCES, highContrast: true });
    for (const bad of ["not json", "null", "[]", '{"highContrast":"yes"}']) {
        assert.deepEqual(readAccessibilityPreferences(memoryStorage({ [ACCESSIBILITY_STORAGE_KEY]: bad })), { ...DEFAULT_ACCESSIBILITY_PREFERENCES });
    }
});

test("a browser that blocks storage falls back to defaults and reports the failed save", () => {
    const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
    assert.deepEqual(readAccessibilityPreferences(blocked), { ...DEFAULT_ACCESSIBILITY_PREFERENCES });
    assert.equal(saveAccessibilityPreferences({ reduceMotion: true }, blocked), false);
});

test("applying preferences toggles one attribute each", () => {
    const applied = {};
    applyAccessibilityPreferences({ reduceMotion: true, highContrast: false, underlineLinks: true }, {
        toggleAttribute: (name, on) => { applied[name] = on; },
    });
    assert.deepEqual(applied, { "data-reduce-motion": true, "data-high-contrast": false, "data-underline-links": true });
});
