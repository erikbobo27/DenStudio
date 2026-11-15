# PhiloBio website

Concept site for PhiloBio: biophilic design, environmental measurement (CO₂, O₂, light,
humidity), circadian lighting, plant installation and continuing care.

## Files
- `index.html`: the whole site (styles and script inline).
- `assets/`: plant and vessel images, rendered from CC0 3D scans.

## Preview locally
Open `index.html` in a browser.

## Going live on Cloudflare Pages
1. In Cloudflare, go to Workers & Pages, then Create, then Pages, then Connect to Git, and pick this repository.
2. Framework preset: None. Build command: leave empty. Output directory: `/`.
3. Deploy, then add your domain under Custom domains.

## Not done yet
- The consultation form shows a message but doesn't send anything. Connect it to a form
  service (for example Formspree or a Cloudflare Pages Function) before launch.
- No logo yet: the leaf mark in the header is a placeholder.
- No location, contact details or prices on purpose.
