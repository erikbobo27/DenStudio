# PhilaBio website

Concept site for PhilaBio: biophilic design, environmental measurement (CO₂, light,
humidity), circadian lighting, plant installation and continuing care.

## Files
- `index.html`: home page (hero animation, thesis, about, consultation form).
- `services.html`: services and the continuing care subscription.
- `specimens.html`: specimens and vessels (future online store).
- `evidence.html`: the research behind biophilic design.
- `assets/site.css`: shared styles for every page.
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
