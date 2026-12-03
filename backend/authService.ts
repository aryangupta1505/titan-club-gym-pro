const COOKIE_NAME = "titan_club_admin";
const DEMO_EMAIL = process.env.ADMIN_EMAIL || "admin@titanclub.in";
const DEMO_PASSWORD = process.env.ADMIN_PASSWORD || "Titan2026";
const SESSION_TOKEN = "titan-club-owner-verified";

export function verifyCredentials(email: string, password: string): boolean {
  return (
    email.trim().toLowerCase() === DEMO_EMAIL.toLowerCase() &&
    password === DEMO_PASSWORD
  );
}

export function isValidSessionToken(token: string | undefined): boolean {
  return token === SESSION_TOKEN;
}

export { COOKIE_NAME, SESSION_TOKEN };
