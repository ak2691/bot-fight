import { useState } from "react";
import { readAccessibilityPreferences, saveAccessibilityPreferences } from "../../accessibility/preferences.js";
import InfoPage from "../../components/InfoPage.jsx";
import { CONTACT_EMAIL } from "../../config/contact.js";
import "./accessibilityPage.css";

const OPTIONS = [
    { key: "reduceMotion", label: "Reduce motion", hint: "Stops background, menu and loading animations. Matches still move." },
    { key: "highContrast", label: "High contrast", hint: "Brightens muted text and borders." },
    { key: "underlineLinks", label: "Underline links", hint: "Makes links stand out without relying on color." },
];

export default function AccessibilityPage() {
    const [preferences, setPreferences] = useState(() => readAccessibilityPreferences());
    const [saveFailed, setSaveFailed] = useState(false);

    const toggle = (key) => {
        const next = { ...preferences, [key]: !preferences[key] };
        setPreferences(next);
        setSaveFailed(!saveAccessibilityPreferences(next));
    };

    return (
        <InfoPage currentPage="accessibility" title="Accessibility" subtitle="Saved on this browser. Your system’s reduced motion setting is also followed.">
            <ul className="a11y-options" aria-label="Accessibility options">
                {OPTIONS.map(({ key, label, hint }) => (
                    <li key={key} className="a11y-row">
                        <div>
                            <p id={`a11y-${key}`} className="a11y-row__label">{label}</p>
                            <p id={`a11y-${key}-hint`} className="a11y-row__hint">{hint}</p>
                        </div>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={preferences[key]}
                            aria-labelledby={`a11y-${key}`}
                            aria-describedby={`a11y-${key}-hint`}
                            className="a11y-switch"
                            onClick={() => toggle(key)}
                        >
                            <span aria-hidden="true" />
                        </button>
                    </li>
                ))}
            </ul>
            {saveFailed && <p role="alert" className="a11y-error">This browser could not save the change, so it will reset when you reload.</p>}

            <div className="info-text">
                <h2>Text size</h2>
                <p>Use your browser’s zoom: Ctrl and + on Windows, or ⌘ and + on a Mac.</p>

                <h2>Known limits</h2>
                <p>
                    The aim is to meet WCAG 2.1 level AA, but the site does not fully meet it yet. The arena is visual and has no
                    text description of a fight as it happens, and the bot code editor is hard to use without a mouse or
                    touch screen.
                </p>

                <h2>Tell us about a problem</h2>
                <p>
                    If something is hard to use, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with the page and
                    what went wrong. Requests for help or another way to do something are welcome too.
                </p>
            </div>
        </InfoPage>
    );
}
