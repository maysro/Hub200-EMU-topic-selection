/*
  SHARED STORAGE SETUP (optional but recommended)
  -------------------------------------------------
  Without this, each phone keeps its own local topic bank (not shared).
  To share one topic bank across the whole team, use the free service
  jsonbin.io (no credit card needed):

  1. Go to https://jsonbin.io and create a free account.
  2. Click "Create Bin", paste this exact content into it: {"topics":[],"concepts":[],"calendars":[]}
  3. Copy the Bin ID from the URL (looks like 64f1a2b3c4d5e6f7a8b9c0d1).
  4. Go to Account > API Keys, copy your "X-Master-Key".
  5. Paste both values below, between the quotes.
  6. Re-upload this file (or re-run the build) so everyone's app uses the same bin.

  If you leave these blank, the app still works — it just saves data
  only on the phone it's used on.
*/
window.APP_CONFIG = {
  JSONBIN_BIN_ID: "",
  JSONBIN_API_KEY: "",
};
