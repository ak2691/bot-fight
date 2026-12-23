import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CREDIT_CREATORS, CREDITS_ROUTE } from "./credits.js";

const expectedCreators = [
    "Will Tice / unTied Games",
    "FoozleCC",
    "jellyfish0",
    "Pipoya",
    "pimen",
    "SurfaceToAsh",
    "Frostwindz",
    "SpikerMan",
    "codemanu",
    "Helton Yan",
];

test("credits creator names remain exact, unique, and ordered", () => {
    assert.deepEqual(CREDIT_CREATORS, expectedCreators);
    assert.equal(new Set(CREDIT_CREATORS).size, expectedCreators.length);
});

test("attribution licences are shown: CC BY requires the author, source and licence", () => {
    const page = readFileSync(new URL("./CreditsPage.jsx", import.meta.url), "utf8");
    assert.match(page, /heltonyan\.itch\.io\/pixelcombat/);
    assert.match(page, /creativecommons\.org\/licenses\/by\/4\.0/);
});

test("credits route is wired to the page and home navigation", () => {
    const appSource = readFileSync(new URL("../../App.jsx", import.meta.url), "utf8");
    const linksSource = readFileSync(new URL("../../components/LegalLinks.jsx", import.meta.url), "utf8");

    assert.match(appSource, new RegExp(`path=["']${CREDITS_ROUTE}["']`));
    assert.ok(linksSource.includes(`"${CREDITS_ROUTE}"`));
});
