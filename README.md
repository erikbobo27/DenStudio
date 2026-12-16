# Den Studio website

Site for Den Studio, with two front doors that share one identity:

- **Plant care** (`index.html`, the main landing page): a subscription where a specialist visits
  monthly or twice a month to water, trim, repot and fertilize. Warm, organic look: soft serif type, mint and leaf greens ("Fern" scheme), rounded shapes.
- **Biophilic design** (`design.html` and its inner pages): environmental measurement (CO₂, light,
  humidity), circadian lighting, plant installation and continuing care, in the dark lab aesthetic.

A tab bar at the top of every page switches between the two.

## Files
- `index.html`: plant care landing page (included services, free air reading banner, plans, who it's for, FAQ, link into biophilic design).
- `book.html`: plant care booking form (plan, contact details, service address, plant count). `?plan=monthly` or `?plan=twice` preselects the plan.
- `air.html`: the free room air reading: the seven measurements with healthy ranges for a typical city home.
- `design.html`: biophilic design home (hero animation, thesis, about, consultation form).
- `services.html`: services and the continuing care subscription.
- `specimens.html`: specimens and vessels (future online store).
- `evidence.html`: the research behind biophilic design.
- `assets/site.css`: shared styles for every page.
- `assets/care.css`: self-contained styles for the plant care pages (`index.html`, `air.html`).
- `assets/`: plant and vessel images, rendered from CC0 3D scans.

## Preview locally
Open `index.html` in a browser.

## Hosting
The site is served by GitHub Pages from the `main` branch at https://denstudiodesign.com.
- `CNAME` holds the custom domain. Keep it in the repository root.
- `.nojekyll` tells Pages to serve the files as they are.
- `sitemap.xml` and `robots.txt` help search engines. Add new pages to `sitemap.xml`.
- `404.html` is the page shown for a missing address.
- Share previews use `assets/share/plant-care.png` and `assets/share/biophilic-design.png` (1200 by 630).
