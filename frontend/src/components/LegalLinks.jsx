import { Link } from "react-router-dom";
import "./legalLinks.css";

const LINKS = [
    ["/privacy", "Privacy"],
    ["/terms", "Terms"],
    ["/accessibility", "Accessibility"],
    ["/credits", "Credits"],
];

export default function LegalLinks({ className = "" }) {
    return (
        <nav className={`legal-links ${className}`} aria-label="Legal and site information">
            {LINKS.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
        </nav>
    );
}

/** Shown wherever an account or guest session can be started. */
export function LegalConsent() {
    return (
        <p className="legal-consent">
            By signing up or playing, you agree to the <Link to="/terms">Terms</Link> and confirm you are at least 13.
            See the <Link to="/privacy">Privacy policy</Link>.
        </p>
    );
}
