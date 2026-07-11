# English Meetup Planner — turn this into an APK

This folder is a complete, working web app (no build tools needed). To get
an actual `.apk` file, it needs to live at a public web address first —
Google's APK-building tools work by wrapping a live, installed PWA, not a
folder on your computer.

## Step 1 — Put it online (free, ~5 minutes, GitHub Pages)

1. Go to https://github.com and create a free account if you don't have one.
2. Click **New repository**. Name it anything, e.g. `meetup-planner`. Keep it Public. Create it.
3. On the repo page, click **Add file → Upload files**, then drag in every
   file from this folder (`index.html`, `manifest.json`, `sw.js`, `config.js`,
   `storage.js`, `app.js`, and the `icons` folder). Commit.
4. Go to the repo's **Settings → Pages**. Under "Build and deployment",
   set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`. Save.
5. Wait about a minute, then your app is live at:
   `https://YOUR-USERNAME.github.io/meetup-planner/`
   Open it — you should see the planner.

## Step 2 — (Recommended) Turn on shared syncing for the team

Right now, until you do this, each phone saves its own separate data.

1. Go to https://jsonbin.io and make a free account.
2. Create a bin with this exact content: `{"topics":[],"concepts":[],"calendars":[]}`
3. Copy the Bin ID from the URL, and your **X-Master-Key** from Account → API Keys.
4. Edit `config.js` in your GitHub repo (pencil icon → edit), paste both values in.
5. Commit. Reload the live site — the banner at the top should now say
   "shared with the team" instead of "saved on this device only."

## Step 3 — Generate the APK (free, no coding)

1. Go to https://www.pwabuilder.com
2. Paste in your GitHub Pages URL from Step 1 and click **Start**.
3. It scores your app (manifest + service worker are already set up here,
   so it should pass). Click **Package for stores** → **Android**.
4. Leave the defaults (or set your own package name, e.g. `net.hub200.meetupplanner`).
5. Click **Generate**, then download the `.apk` (or `.aab` if you plan to
   publish to the Play Store — use `.apk` for direct install/sideloading).

## Step 4 — Install it on Android

1. Copy the downloaded `.apk` to the phone (email it to yourself, or use a
   cloud drive).
2. Open it on the phone. Android will warn about installing from an
   unknown source the first time — allow it for that install.
3. The app installs like any other, with its own icon and no browser bar.

## Notes

- If you skip Step 2, the app still works great — it just won't share data
  between phones. That's fine for testing solo first.
- Re-running Step 3 any time after you change files in the repo will
  produce an updated APK with the latest content.
- Everyone with the GitHub Pages link (and the JSONBin keys, if shared)
  can read and edit the topic bank — there's no login. Treat the JSONBin
  key like a shared password: don't post it publicly.
