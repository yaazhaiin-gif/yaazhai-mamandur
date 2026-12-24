# Installation and user guide
## Run locally
1. Install Python 3.
2. `cd src/website` then `python3 -m http.server 8000`.
3. Open http://localhost:8000 in a current Chrome or Edge browser.

The VR tour needs the panorama tiles in `src/website/vr/tiles/` (large files).

## Own backend (optional)
Create a Supabase project, run the SQL files in `supabase/` in version order, and put the project URL and publishable key in `assets/supabase-config.js`. Never use the service_role key.

## Capture tool
Serve `src/capture/` over HTTPS or localhost (the camera requires it). Allow camera and motion access, follow the guide dots, then export.

## Visitor guide
1. Open the site and sign in (Mamandur is free).
2. Read the history, architecture and inscriptions.
3. Enter the 360° tour and tap the hotspots; choose VR on a headset or phone.
4. Open the 3D models; on a supported Android phone choose AR and tap a flat surface.
5. Use the language button, accessibility tools and YAAZHAI Intelligence as needed.
