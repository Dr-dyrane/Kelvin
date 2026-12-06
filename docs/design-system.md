# Kelvin design system: material roles and mobile review

Kelvin is a web app. Its CSS suggests the depth and clarity of iOS Liquid Glass, but it does not get the system's adaptive refraction or native per-pixel contrast behavior. Keep Kelvin's own plum canvas and use materials to separate surface roles, not as decoration.

| Surface | Treatment | Usage |
| --- | --- | --- |
| Canvas | Stable plum/wine light, dark, or contrast palette | Ambient stage and safe-area paint; no blur on the document itself |
| Floating navigation | Regular-style glass with a readable tint | Main dock, search orb, top controls, desktop sidebar; thin selection fills, not more layers of blur |
| Immersive controls | Clear-style glass with a slight bright edge and white symbols | Play, close, previous, and next over Stories' controlled dark gradients; not applied to text-heavy controls or reading cards |
| Content | Matte or canvas-soft surfaces, with solid reading and answer cards | Path, Reel, Chart, Lab. Let the canvas tint come through without text from another view bleeding into questions or tables |
| Disclosure | One frosted outer sheet, solid content wells | Shared choice sheets use progressive internal phases; keep slide direction, focus, and safe-area behavior consistent |
| Accessibility | Opaque, high-contrast alternative | Clear falls back for the contrast theme, increased contrast, reduced transparency, or no backdrop support; Reduce Motion works independently |

Apple recommends [Regular and Clear for different jobs](https://developer.apple.com/design/human-interface-guidelines/materials), and [avoids stacking glass or applying it to a full table of content](https://developer.apple.com/videos/play/wwdc2025/219/). A successful glass surface preserves both background atmosphere and control legibility. It should never depend on color or movement alone.

## Where the experience stands

- **Established:** shared theme and type tokens; semantic color and icon identity; four recognizable destinations; edge-to-edge mobile bottom sheets with one step at a time; predictable touch, focus, and motion. Stories offer paced, illustrated review; Path is still the primary learning route.
- **Uneven:** the shell is newer than some of the detailed surfaces. Search and assessment still use their dedicated overlays, not the same native dialog layer as the newer choice sheets. A few content shells apply their own blur alongside the app's chrome. Don't flatten these into a single opacity change.
- **Next:** run a real iPhone Safari and Home Screen pass in light, dark, increased contrast, and Reduce Transparency. Check typing and dismissal in Search, safe-area restoration, focus and text zoom, and device scroll performance. Then consolidate the older sheet behavior without changing assessment rules. Keep adding study material after the usability pass rather than changing the main navigation again.
