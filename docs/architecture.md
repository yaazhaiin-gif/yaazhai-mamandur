# Technical stack and system architecture
- Front end: static HTML, CSS and JavaScript (no build step), English and Tamil.
- Rendering: custom WebGL2 panorama engine (`vr/js/engine.js`) and WebGL2 model viewer (`vr/js/model.js`), written without a 3D framework.
- XR: WebXR `immersive-vr` and `immersive-ar`, with a split-screen cardboard fallback for phones.
- Backend: Supabase (authentication, PostgreSQL with row-level security), called from the browser with the publishable key.
- Hosting: static hosting with cache and security headers (`vercel.json`).

## Data flow
1. Capture: phone camera and motion sensors, then on-device stitching to an equirectangular JPG.
2. Preparation: panoramas are cut into 8K and 16K tile levels; photogrammetry meshes are stored as binary geometry plus a texture.
3. Delivery: static files to the visitor's browser.
4. Accounts and analytics: browser to Supabase.

## Rendering pipeline
Panorama: tiles load into WebGL2 textures on a sphere, then draw per view (one view on screen, two in a headset).
Models: indexed triangle meshes with textures; in AR a hit-test places the model and a ground shadow on a real surface.
