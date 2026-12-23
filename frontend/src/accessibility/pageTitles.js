const SITE_NAME = "Bot Fight Online";

// First match wins, so specific paths come before their parents.
const TITLES = [
    ["/login", "Log in"],
    ["/register", "Sign up"],
    ["/verify-email", "Verify email"],
    ["/forgot-password", "Forgot password"],
    ["/reset-password", "Reset password"],
    ["/home", "Play"],
    ["/practice", "Practice"],
    ["/ability-catalogue", "Abilities"],
    ["/conditionals", "Conditionals"],
    ["/custom-lobby", "Custom lobby"],
    ["/tutorial", "Tutorial"],
    ["/puzzles", "Puzzles"],
    ["/admin/puzzles", "Puzzle builder"],
    ["/admin/chat-reports", "Chat reports"],
    ["/match", "Match"],
    ["/profile/search", "Find player"],
    ["/profile", "Profile"],
    ["/credits", "Credits"],
    ["/privacy", "Privacy policy"],
    ["/terms", "Terms of use"],
    ["/accessibility", "Accessibility"],
];

export function pageTitle(pathname) {
    const match = TITLES.find(([path]) => pathname === path || pathname.startsWith(`${path}/`));
    return match ? `${match[1]} | ${SITE_NAME}` : `${SITE_NAME} | Program Bots To Fight`;
}
