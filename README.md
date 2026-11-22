# PhilaBio website

Site for PhilaBio, with two front doors that share one identity:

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

## Going live on Cloudflare Pages
1. In Cloudflare, go to Workers & Pages, then Create, then Pages, then Connect to Git, and pick this repository.
2. Framework preset: None. Build command: leave empty. Output directory: `/`.
3. Deploy, then add your domain under Custom domains.

## Not done yet
- Forms: the booking form (`book.html`) and the consultation form (`design.html`) send through Formspree
  once `PB_FORM_ENDPOINT` in `assets/forms.js` is set to your form's URL (from formspree.io). Until then they
  validate and confirm but send nothing. Each email's subject says which form it came from.
- No logo yet: the leaf mark in the header is a placeholder.
- No location, contact details or prices on purpose. Plans say they're quoted by plant count after booking.
