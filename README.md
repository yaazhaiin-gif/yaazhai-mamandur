# YAAZHAI: Mamandur Experience
A web-based XR heritage platform for the Pallava rock-cut caves of Mamandur, Tamil Nadu.

Live site: https://www.yaazhai.in
Source repository: https://github.com/yaazhaiin-gif/yaazhai-mamandur
## Layout
- `src/website/`: website, VR tour, 3D/AR viewer, assistant, database schema
- `src/capture/index.html`: guided 360° capture and stitching tool
- `docs/`: technical documentation (`ax.md` covers XR and AI)

## Quick start
    cd src/website
    python3 -m http.server 8000
Open http://localhost:8000. See `docs/installation-and-user-guide.md`.

## Open-source libraries
See `docs/oss-libraries.md`.

## About this archive
This is the source code. Large media (panorama tiles, 3D model data, video, audio, field photos and VR images) is left out because of the 10 MB upload limit, so the tour and 3D viewer do not run from this archive alone. The complete experience is live at https://www.yaazhai.in

Demo video: https://youtu.be/jp40r1fxJpw
Setup video: https://youtu.be/Hzwrqw-H35s
