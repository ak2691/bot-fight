import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { pageTitle } from "../../accessibility/pageTitles.js";
import { CONTACT_EMAIL } from "../../config/contact.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const app = read("../../App.jsx");

test("legal pages are public routes linked from the auth and home pages", () => {
    const links = read("../../components/LegalLinks.jsx");
    for (const path of ["/privacy", "/terms", "/accessibility"]) {
        assert.match(app, new RegExp(`<Route path="${path}" element=\\{<\\w+Page />\\} />`));
        assert.ok(links.includes(`"${path}"`));
    }
    assert.match(read("../auth/AuthLayout.jsx"), /<LegalLinks/);
    assert.match(read("../home/HomePage.jsx"), /<LegalLinks/);
});

test("every place that starts an account or guest session shows the terms", () => {
    assert.match(read("../auth/AuthLayout.jsx"), /\{showcase && <LegalConsent \/>\}/);
    assert.match(read("../auth/LoginPage.jsx"), /<LegalConsent \/>/);
});

test("the contact address is a plain valid email", () => {
    assert.match(CONTACT_EMAIL, /^[a-z0-9]+([._+-][a-z0-9]+)*@[a-z0-9-]+(\.[a-z0-9-]+)+$/);
});

test("nothing loads from a third-party host, as the privacy policy promises", () => {
    const sources = readdirSync(new URL("../../", import.meta.url), { recursive: true })
        .filter((file) => /\.(css|jsx?)$/.test(file) && !file.includes(".test."));
    const offenders = sources.filter((file) => /@import\s+url\(\s*["']?https?:|url\(\s*["']?https?:|\bsrc=["']https?:/.test(read(`../../${file.replaceAll("\\", "/")}`)));
    assert.deepEqual(offenders, []);
    assert.doesNotMatch(read("../../../index.html"), /(src|href)="https?:/);
});

test("page titles prefer the most specific route", () => {
    assert.match(pageTitle("/profile/search"), /^Find player/);
    assert.match(pageTitle("/profile/someone"), /^Profile/);
    assert.match(pageTitle("/nowhere"), /^Bot Fight Online/);
});
