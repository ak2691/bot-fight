import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/auth-context";
import AppNavbar from "./AppNavbar";
import LegalLinks from "./LegalLinks.jsx";
import "./infoPage.css";

/** Public reading page (credits, privacy, terms, accessibility) that works signed in or out. */
export default function InfoPage({ currentPage, title, subtitle = null, children }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { isAuthenticated, isGuest } = useAuth();
    // Signed-in users (including guests) get the full navbar; signed-out visitors get the wordmark and a Log in button.
    const signedIn = isAuthenticated || isGuest;
    const fallbackPath = signedIn ? "/home" : "/login";

    const goBack = (event) => {
        // location.key is "default" when this page was opened directly, so there is nothing to go back to.
        if (location.key === "default") return;
        event.preventDefault();
        navigate(-1);
    };

    return (
        <main className="info-page min-h-screen font-interface text-slate-100">
            {signedIn ? (
                <AppNavbar account currentPage={currentPage} />
            ) : (
                <AppNavbar onHome={() => navigate("/login")}>
                    <Link to="/login" className="app-navbar-control nb-login">Log in</Link>
                </AppNavbar>
            )}

            <section className="info-content">
                <h1 className="info-title">{title}</h1>
                {subtitle && <p className="info-subtitle">{subtitle}</p>}
                {children}
                <Link to={fallbackPath} onClick={goBack} className="info-back">← Back</Link>
                <LegalLinks />
            </section>
        </main>
    );
}
