// Every link and launch switch for the site lives here.

export const SITE_URL = "https://1001.properapplications.net";
export const STUDIO_URL = "https://properapplications.net";
export const CONTACT_EMAIL = "contact@properapplications.net";
export const COMPANY_LEGAL_NAME = "Proper Applications Studio LLC";

/** The website 1001 Companion reads from. Not ours: the app is an independent companion. */
export const GENERATOR_URL = "https://1001albumsgenerator.com";

// 1001 Companion has no policy or support page on properapplications.net yet.
// Until it does, the page links the studio's privacy index (which says to email
// about other apps) and support goes to the studio inbox. Set these to the
// app's own pages once they exist.
export const PRIVACY_URL = "https://properapplications.net/privacy";
export const SUPPORT_URL = `mailto:${CONTACT_EMAIL}?subject=1001%20Companion`;
export const HAS_APP_PRIVACY_POLICY = false;

// ---------------------------------------------------------------------------
// LAUNCH: fill in once 1001 Companion is live on the App Store.
//
// APP_STORE_ID is the app's Apple ID from App Store Connect. While
// APP_STORE_LIVE is false the page shows "Coming soon" and leaves out the App
// Store badge, the Smart App Banner and the download link in structured data.
// Set both on launch day, check APP_STORE_URL opens the listing, and redeploy.
// ---------------------------------------------------------------------------
export const APP_STORE_ID = "";
export const APP_STORE_LIVE = false;
export const APP_STORE_URL = `https://apps.apple.com/app/id${APP_STORE_ID}`;
