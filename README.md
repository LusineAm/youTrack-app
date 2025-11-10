# YouTrack Test Management App (Demo)

YouTrack App demonstrating:
- MAIN_MENU_ITEM extension with a single page.
- Projects list (fetched via YouTrack REST API).
- A global boolean flag persisted via the YouTrack Apps storage API (with a safe local fallback for standalone mode).
- Simple UI built with React + Ring UI.

## Quick start

Prerequisites:
- Node.js 18+ and npm.

Install and build:
- npm install
- npm run build

Outputs are written to dist/ (app.js, app.css and source maps).

## Run locally (standalone)
This repository can run outside YouTrack for quick UI checks. It uses a safe localStorage fallback for the flag. If you also want live data from your YouTrack, you have two ways:

Option A — Use the built-in dev proxy (avoids CORS) [recommended]
1) Build once:
   - npm install
   - npm run build
2) Set env variables in PowerShell (replace with your values):
   - set YT_BASE_URL=https://your-instance.youtrack.cloud
   - set YT_TOKEN=perm:your_personal_access_token
3) Start the proxy dev server:
   - npm run dev:proxy
4) Open http://localhost:5173
   - The app loads from /dist/app.js and calls relative /api/... which is proxied to your YouTrack with the token. No CORS errors.

Option B — window globals (may hit CORS if calling Cloud directly)
1) Create a simple index.html next to the dist/ folder (or serve with any static server) and include:

<html>
  <head>
    <meta charset="utf-8" />
    <title>YouTrack App Dev</title>
  </head>
  <body>
    <script>
      // Point to your YouTrack to fetch real projects
      window.YT_BASE_URL = 'https://your-youtrack.example.com';
      window.YT_TOKEN = 'perm:your_personal_access_token';
    </script>
    <script src="dist/app.js"></script>
  </body>
</html>

Option C — URL query params (also may hit CORS)
- Serve the folder (e.g., `npx serve .`) and open:
  http://localhost:3000/dist/index.html?yt=https://your-youtrack.example.com&token=perm:your_personal_access_token

2) Open the page. You should see:
- A toggle: "Enable Test Management" (saved to Apps storage when running inside YouTrack, or to localStorage when standalone).
- A list of projects. For Option A this works without CORS; for B/C it works only if your browser/YouTrack allows CORS for your origin.

For quick rebuilds during development:
- npm run dev (watches and rebuilds)


## Deploy to YouTrack (Apps container)
1) Build the app: npm run build
2) Package to ZIP (Windows/PowerShell): npm run package
   - This creates release/youtrack-app.zip containing:
     - app-manifest.json
     - dist/* (bundle and assets)
3) In YouTrack, go to Administration → Extensions → Apps → Upload App (or Add App), and upload the ZIP.
4) After installation, a main menu item (e.g., "Test Management") appears. Click it to open the app page.

Permissions
- Manifest requests project read and app storage read/write permissions (adjust in app-manifest.json if needed).

## Notes
- REST requests: /api/projects?fields=id,name,shortName with pagination handling in code.
- The flag storage key is `tm.enabled`. In standalone preview it is persisted in localStorage; inside YouTrack it is stored via the Apps storage API for your app.
- Technologies: TypeScript, React 18, Ring UI, esbuild.

## Troubleshooting
- "Could not import app. The app manifest.json is not found": Your ZIP must have app-manifest.json at the ZIP root alongside the dist/ folder. Use `npm run package` (updated) which creates release\\youtrack-app.zip with this structure:
  - app-manifest.json
  - dist/...
  If YouTrack shows a dialog to choose a folder inside the ZIP, select the folder that directly contains app-manifest.json and dist/.
- Upload asks to choose a folder: This happens if your ZIP has an extra top-level folder. Either select that folder (the one that contains app-manifest.json), or repackage so the manifest is at the ZIP root.
- Empty projects list in standalone mode: ensure window.YT_BASE_URL and window.YT_TOKEN are set before loading dist/app.js and your token has API access.
- Build errors on Windows paths or loaders: ensure npm install completed and rerun npm run build.
- Large bundle size is expected due to Ring UI; production minification can be added later if needed.
