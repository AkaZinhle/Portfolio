# Portfolio Gateway

A two-choice landing page that routes to the existing portfolio experiences.

## Run locally

From this folder, run:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Destinations

- **Classic Portfolio** → `https://akazinhle.github.io/Classic-Portfolio/`
- **Fun Portfolio** → `https://akazinhle.github.io/Fun-Portfolio/`

Both destinations are set in `chooser.js` near the top of the file.

## Interaction

On desktop, both portfolio worlds are displayed side-by-side with an interactive hover preview and press-and-charge interaction.

On mobile screens (≤760px), the gateway adapts into a vertical layout:
- **Top section**: World 01 ("Fun Portfolio") with its pixel art tree, kicker, and "PC ONLY" badge, floating in the deep green pixel garden.
- **Middle section**: The "Choose a portfolio" title and intro text, centered in a frosted glass dimensional card right on the equator between the two worlds.
- **Bottom section**: World 02 ("Classic Portfolio") with its manga emblem, kicker, and "PC & MOBILE FRIENDLY" badge, floating in the inked paper world.
- Hold either button until its fill completes to navigate; dragging or scrolling during a hold resets the fill so vertical touch gestures are never locked.
- On touch devices that support the Vibration API, holding gives progressively stronger pulses with a final double-pulse; releasing early cancels the vibration.
- The Classic route triggers the Sakuga VFX impact, burst, and white-paper brightening transition into the clean portfolio. The Fun Portfolio route plays the pixel burst with ambient particle motes and dark fade transition.

The chooser is built primarily with HTML and CSS. JavaScript is used for the press timing, effects, and routing.

## Source notices

`assets/sakuga-button.js` contains the Sakuga VFX button source extracted from the supplied ingest. The Sakuga VFX project is MIT licensed; see <https://github.com/finktheartist/sakuga-vfx>.

The pixel ambience is an original small canvas treatment inspired by the PixelFX repository's pixel-art rendering style and its nature / weather effects. PixelFX is MIT licensed; see <https://github.com/patch-gg/pixelfx>. The Patch Pixel font from that repository is not included or used.
