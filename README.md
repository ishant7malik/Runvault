# RunVault — Minecraft Speedrunning Dashboard

A responsive multi-page student frontend project for organizing Minecraft speedrunning practice and viewing public MCSR Ranked match completions.

## Pages
- `index.html` — Dashboard
- `tracker.html` — Personal practice run tracker
- `ranked.html` — Loads public MCSR Ranked completed matches and available split timelines
- `library.html` — Searchable practice topic library
- `setup.html` — Save local setup notes
- `journal.html` — Seed journal

## Run locally
Open `index.html` in a browser. For best results, use a local development server (for example, VS Code Live Server) or GitHub Pages. The Ranked API page needs internet access and browser permission to request the public API.

## MCSR Ranked integration
The Ranked Runs page uses the public endpoints documented at https://docs.mcsrranked.com/:
- `GET /users/ishantmalik` to identify the public profile and UUID.
- `GET /users/ishantmalik/matches?count=100&type=2&sort=newest` to retrieve the latest 100 ranked matches in the current season.
- `GET /matches/{match_id}` to retrieve advanced match data, including the player's completion and timeline events.

The page filters matches to those where the profile UUID appears in `completions[]`. Timeline event labels and timestamps are displayed as returned by the API. It does not invent missing splits. The API only returns the latest 100 ranked matches for the current season in this implementation.

## Local data
Personal practice runs, seed journal entries and setup notes use browser `localStorage`. They stay in the current browser and are not uploaded to a server.

## GitHub Pages
1. Create a public GitHub repository, e.g. `RunVault`.
2. Upload all files and folders, preserving the folder structure.
3. Open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site.

## Technologies
HTML5, CSS3, vanilla JavaScript and the public MCSR Ranked REST API.
