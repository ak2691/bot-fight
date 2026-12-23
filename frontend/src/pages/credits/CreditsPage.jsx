import InfoPage from "../../components/InfoPage.jsx";
import { CREDIT_CREATORS } from "./credits";
import "./credits.css";

export default function CreditsPage() {
    return (
        <InfoPage currentPage="credits" title="Credits" subtitle="Thanks to these creators, whose assets are used in Bot Fight.">
            <ul className="credits-grid">
                {CREDIT_CREATORS.map((creator) => (
                    <li key={creator} className="credits-item">
                        <span className="credits-item__name">{creator}</span>
                        <span className="credits-tag">itch.io</span>
                    </li>
                ))}
            </ul>

            <div className="info-text">
                <h2>Licenses</h2>
                <ul>
                    <li>
                        Sound effects are from <a href="https://heltonyan.itch.io/pixelcombat">Pixel Combat</a> by Helton Yan, licensed under{" "}
                        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. They were converted and edited for the game.
                    </li>
                    <li>
                        The Chakra Petch, Cousine and IBM Plex Sans fonts use the SIL Open Font License.{" "}
                        <a href="/font-licenses.txt">Font licenses</a>
                    </li>
                    <li>
                        The site is built with open-source software. <a href="/third-party-licenses.txt">Software licenses</a>
                    </li>
                </ul>
            </div>
        </InfoPage>
    );
}
