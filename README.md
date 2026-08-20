# Pro Drain Experts

Marketing site for Pro Drain Experts, a 24/7 drainage and pipework company based in Ringmer, East Sussex, covering East Sussex, West Sussex and Kent.

Static HTML, CSS and vanilla JavaScript. No build step, no dependencies. Open `index.html` or serve the folder.

```bash
python -m http.server 8899
```

## Pages

| File | Purpose |
|---|---|
| `index.html` | Home |
| `contact.html` | Contact, with the multi-step enquiry wizard |
| `privacy.html` | Privacy policy |
| `styles.css` | All styles |
| `main.js` | Nav, reveals, accordion, call bar, wizard |

## Contact form

The wizard posts to a Google Apps Script endpoint. It is not wired up yet:

```js
// main.js
const ENDPOINT = '';
```

Until a URL is set, submissions log the payload to the console and still show the success message, so the flow can be tested. Paste the Apps Script URL into that constant to go live.

## Mobile

Most visitors arrive on a phone with a drain already overflowing, so mobile leads the design:

- Initial mobile load pulls about 250KB of imagery. Everything below the fold is lazy loaded.
- `srcset` serves 700 to 800px wide photos to phones and the full size to desktop.
- Hero avatars are 112px crops rather than scaled down full size photos.
- A sticky call bar slides up once the hero scrolls away, keeping the phone number in thumb reach. Remove the `.callbar` block from the three pages to drop it.
- Form fields are 16px so iOS does not zoom on focus, and every tap target clears 44px.

## Design

Design system ported from the Plumbix reference: `#0059a9` blue, `#f2181e` red, `#f2f5f9` surface, `#010a11` ink, Manrope 400 to 800, 12px card radius, 100px pills, and the signature button where the label rolls and a red arrow disc slides in from the right.

## Still needed from the client

- Confirm the Kent coverage list. Only Tunbridge Wells and Ashford are evidenced.
- Confirm whether a Google Business listing exists. The "5 star Google rated" claim from the old site and flyers is deliberately not used until verified.
- Any accreditations to display, such as NADC, WJA or CHAS.
- Company registration number for the footer, if registered.

## Note on the domain

The live site currently runs on `prodrianexperts.co.uk`. The business name, logo, email and flyers all use "drain", not "drian". Canonical tags here point at `prodrainexperts.co.uk`, so either register that domain and redirect, or update the canonicals before launch.
