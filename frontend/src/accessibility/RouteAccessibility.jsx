import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { pageTitle } from "./pageTitles.js";

/** Skip link plus a distinct browser title per route, so keyboard and screen reader users know where they are. */
export default function RouteAccessibility() {
    const { pathname } = useLocation();

    useEffect(() => {
        document.title = pageTitle(pathname);
    }, [pathname]);

    const skipToContent = (event) => {
        event.preventDefault();
        // Most pages render the navbar inside <main>, so the content starts after it.
        const target = document.querySelector("main .app-navbar-slot ~ *:not([aria-hidden='true'])")
            ?? document.querySelector("main");
        if (!target) return;
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.setAttribute("data-skip-target", "");
        target.focus();
    };

    return <a href="#content" className="skip-link" onClick={skipToContent}>Skip to content</a>;
}
