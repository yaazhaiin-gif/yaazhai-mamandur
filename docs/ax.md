# ax.md: XR and AI integration
## XR domain and justification
VR with a supporting AR mode, delivered through the web. VR addresses distance and access by letting a visitor stand inside the caves. AR brings a scanned sculpture or cave model onto a table for close study. A browser delivery needs no app installation.

## Toolkits and SDKs
WebGL2 and WebXR browser APIs, model-viewer for the reconstruction models. No MathWorks toolkit is used in this build.

## Workflows and rendering
Capture, stitch, tile, publish, explore. See `architecture.md`. Developer tools: browser developer tools, Python helper scripts, Git.

## Capture and stitching algorithm
Harris corner detection, 256-bit oriented binary descriptors, orientation-guided mutual matching, robust bundle adjustment of camera rotation and focal length, exposure gain compensation, two-layer blending and equirectangular export. It is implemented in JavaScript and runs on the phone.

## Models and measured asset data
- Shiva dvarapala: 118,761 triangles
- Brahma dvarapala: 107,856 triangles
- Vishnu dvarapala: 110,129 triangles
- Cave 1 wall: 221,814 triangles

## AI, agents and datasets
YAAZHAI Intelligence is a rule-based retrieval assistant that runs in the browser. It uses no large language model, API or training step. Its data are the website's own text and curated English and Tamil FAQs (`data/`).

Coding assistant: Claude (Anthropic) was used to help build the software and documentation.

## Target hardware
- Desktop, tablet and phone browsers with WebGL2.
- WebXR headsets for immersive VR; phones can use cardboard split-screen.
- WebXR AR needs an ARCore-capable Android device.
- Sony Spatial Reality Display (SRD-1) is not supported or tested.

## Developer learnings
- Worked well: a static, framework-free site; on-device retrieval with no server cost; tiled panoramas.
- Challenges: aligning handheld photos accurately; gaps and overlaps in the Cave 2 photogrammetry scan; a large asset size (about 400 MB of VR data) that affects deployment.
