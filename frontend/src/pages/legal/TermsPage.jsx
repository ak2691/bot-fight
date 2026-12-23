import { Link } from "react-router-dom";
import InfoPage from "../../components/InfoPage.jsx";
import { CONTACT_EMAIL } from "../../config/contact.js";
import { LEGAL_EFFECTIVE_DATE } from "./legal.js";

export default function TermsPage() {
    return (
        <InfoPage currentPage="terms" title="Terms of use" subtitle={`Effective ${LEGAL_EFFECTIVE_DATE}`}>
            <div className="info-text">
                <p>
                    These terms are an agreement between you and the individual developer who runs Bot Fight Online. By signing
                    up or playing, including as a guest, you accept them. If you do not agree, please do not use the site.
                </p>

                <h2>Who can play</h2>
                <p>
                    You must be at least 13, or older if your country requires it. If you are under 18, a parent or guardian
                    must agree to these terms for you.
                </p>

                <h2>Your account</h2>
                <p>Keep your password private. You are responsible for what happens on your account. You can delete it at any time in your profile settings.</p>

                <h2>Fair play and chat</h2>
                <p>Do not:</p>
                <ul>
                    <li>harass, threaten or discriminate against anyone, or post sexual or illegal content</li>
                    <li>share anyone’s private information, or impersonate someone</li>
                    <li>cheat, manipulate ratings, or exploit bugs instead of reporting them</li>
                    <li>attack, overload or break into the site, or automate it outside the game’s own bot editor</li>
                </ul>
                <p>You can report chat messages and block players. Messages may be reviewed, and accounts that break these rules may be limited or removed.</p>

                <h2>What you create</h2>
                <p>
                    You own the bots and text you create. You allow Bot Fight to store, run and show them as needed to operate the
                    game, including in match history after you leave. Only submit content you have the right to use.
                </p>

                <h2>Copyright complaints</h2>
                <p>
                    If something on the site infringes your copyright, email{" "}
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with: the work, a link to where it appears, your
                    contact details, a statement that you believe in good faith the use is not authorized, a statement under
                    penalty of perjury that your notice is accurate and you may act for the owner, and your signature.
                    Infringing content will be removed, and repeat infringers lose their accounts.
                </p>
                <p>Artwork, sounds and fonts belong to their creators. See the <Link to="/credits">credits</Link>.</p>

                <h2>The game may change</h2>
                <p>
                    Bot Fight is free. Features, ratings and saved progress may change, reset or go offline at any time. Ratings
                    and progress have no cash value.
                </p>

                <h2>No warranty</h2>
                <p>
                    The site is provided “as is” and “as available”, without warranties of any kind, to the extent the law
                    allows.
                </p>

                <h2>Limit of liability</h2>
                <p>
                    To the extent the law allows, the developer is not liable for indirect or consequential losses, or for lost
                    data, arising from your use of the site. Nothing here limits rights or liability that the law does not
                    allow to be limited.
                </p>

                <h2>Changes and contact</h2>
                <p>
                    If these terms change, the new version and date will appear here, and playing after that means you accept
                    them. Your data is covered by the <Link to="/privacy">privacy policy</Link>. Questions:{" "}
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                </p>
            </div>
        </InfoPage>
    );
}
