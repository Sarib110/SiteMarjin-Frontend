import { clearToken } from "../api/session";

/**
 * The public demo: a view-only workspace with sample data that anyone can open without signing up. The API prepares it
 * on startup; these details must match its SITEMARGIN_DEMO_EMAIL and SITEMARGIN_DEMO_PASSWORD.
 */
export const DEMO_WORKSPACE = "demo";
export const DEMO_EMAIL = "demo@gmail.com";
export const DEMO_PASSWORD = "Demo@123";

/** Where "explore the demo" links lead: the sign-in page, with the demo account filled in. */
export const DEMO_LINK = "/login?demo=1";

/**
 * Leaves the demo for sign-up with a fresh page load, signed out: signing out in place would first send the protected
 * layout to /login, and the demo's cached data goes away with the old page.
 */
export function leaveDemoForSignup(): void {
  clearToken();
  window.location.assign("/signup");
}
