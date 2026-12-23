import { Link } from "react-router-dom";
import InfoPage from "../../components/InfoPage.jsx";
import { CONTACT_EMAIL } from "../../config/contact.js";
import { LEGAL_EFFECTIVE_DATE } from "./legal.js";

// Every statement here describes current behaviour. Update this page and the date in legal.js when
// data collection, retention, providers or browser storage change.
export default function PrivacyPage() {
    return (
        <InfoPage currentPage="privacy" title="Privacy policy" subtitle={`Effective ${LEGAL_EFFECTIVE_DATE}`}>
            <div className="info-text">
                <p>
                    Bot Fight Online (botfightonline.com) is a free game run by an individual developer. This page explains
                    what the game stores about you, why, and how to remove it.
                </p>
                <p><strong>There are no ads, no analytics and no tracking, and your data is not sold.</strong></p>

                <h2>What is collected</h2>
                <ul>
                    <li><strong>Account:</strong> your email, username and a hashed password. The password itself is never stored.</li>
                    <li><strong>Google sign-in, if you use it:</strong> your Google account ID, your email and whether it is verified. Your contacts, files and Google password are not accessed.</li>
                    <li><strong>Your profile:</strong> anything you write in About Me.</li>
                    <li><strong>Gameplay:</strong> matches, results, ratings, solved puzzles, blocked players, and the bot code you submit to matches.</li>
                    <li><strong>Chat:</strong> messages you send in matches and custom lobbies, and any reports about them.</li>
                    <li><strong>Technical data:</strong> your IP address, used to limit abuse. Hosting servers may also record it with the time and page requested.</li>
                </ul>
                <p>Guests get a random name and give no email.</p>

                <h2>Why it is used</h2>
                <p>
                    To run your account and matches, send verification and password reset codes, show results and rankings,
                    review reported chat, and keep the game secure. Under the GDPR, the legal bases are providing the
                    service you asked for and the legitimate interest in keeping it safe and fair.
                </p>

                <h2>What other players can see</h2>
                <p>
                    Your username, join date, About Me, ratings, match history and solved puzzles are visible to other
                    players. Chat is visible to the players it is sent to. Bot code you submit may be shown to other
                    players in that match. Your email is never shown.
                </p>

                <h2>Who else handles it</h2>
                <ul>
                    <li><strong>Amazon Web Services</strong> hosts the game and database in the United States.</li>
                    <li><strong>An email provider</strong> delivers verification and password reset codes.</li>
                    <li><strong>Google</strong> is involved only if you choose Google sign-in.</li>
                </ul>
                <p>Data may also be disclosed when the law requires it. If you play from outside the United States, your data is processed there.</p>

                <h2>How long it is kept</h2>
                <ul>
                    <li>Account and gameplay data: until you delete your account.</li>
                    <li>Accounts that never verify their email: removed in a periodic cleanup once they are more than 24 hours old.</li>
                    <li>Guest accounts: removed shortly after you leave, once any match has ended.</li>
                    <li>Chat messages: 7 days. Reported messages stay until the report is reviewed, and the report is removed 90 days after that.</li>
                </ul>

                <h2>Deleting your account</h2>
                <p>
                    Open your <Link to="/profile">profile</Link>, go to Settings and choose Delete account. This erases your
                    email, username, sign-in details, About Me, ratings, solved puzzles and block list. Past matches and
                    the bot code used in them stay under a random “Deleted” name, so your opponents keep their history.
                    Recent chat and reports follow the time limits above. This cannot be undone.
                </p>

                <h2>Your rights</h2>
                <p>
                    You can change your username, About Me and password in your profile. Depending on where you live, you may
                    also have the right to get a copy of your data, correct it, delete it, or object to how it is used. Email{" "}
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and you will get a reply within 30 days. You can
                    also complain to your local data protection authority.
                </p>

                <h2>Cookies and browser storage</h2>
                <p>
                    Two cookies are used, both needed for the site to work: one keeps you signed in and one protects forms
                    from forged requests. Your browser also stores bot drafts, tutorial progress, cached profile stats and
                    settings on your own device. Clearing site data removes them.
                </p>

                <h2>How the site responds to Do Not Track</h2>
                <p>
                    The site does not track you across other websites and does not allow anyone else to, so it behaves the
                    same whether or not your browser sends Do Not Track or Global Privacy Control.
                </p>

                <h2>Children</h2>
                <p>
                    Bot Fight is not directed at children under 13, and they may not create an account. If you believe a child
                    under 13 has given personal information, email the address on this page and it will be deleted.
                </p>

                <h2>Security</h2>
                <p>Connections are encrypted and passwords are hashed. No system is perfectly secure, so use a password you do not use elsewhere.</p>

                <h2>Changes and contact</h2>
                <p>
                    If this policy changes, the new version and date will appear here. Questions:{" "}
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                </p>
            </div>
        </InfoPage>
    );
}
