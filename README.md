# Adrian Kim P. De Guzman — Portfolio

Personal portfolio of Adrian Kim P. De Guzman, Information Technology student and full-stack developer based in Ligao City, Albay, Philippines.

Live at <https://kim-deguzman.vercel.app>

Single-page static site: plain HTML, CSS, and JavaScript. No framework, no build step.

## Preview locally

Open `index.html` directly in a browser, or serve the folder so fonts and relative paths behave exactly like production:

```bash
# Python
python -m http.server 8000

# or Node
npx serve .
```

Then visit <http://localhost:8000>.

## Structure

```
index.html            # the whole site
css/styles.css        # tokens, layout, components, motion
js/images.js          # the plate lists: images and films, one entry per project / achievement
js/main.js            # plates, films, viewer, editions, contents, resume dialog, copy, tallies, year line, the cover's hinge and drift, running head
js/kuro.js            # Kuro, the cat: oneko.js sprites/idle logic (MIT) with smooth movement, wander / follow / stay modes, petting, drag, speech bubble, favicon
assets/
  images/projects/      # one folder per project, numbered in display order
  images/achievements/  # one folder per award, numbered in display order
  images/internships/   # internship completion certificates (single image each)
  images/certificates/  # certificate scans (single image each)
  images/_originals/    # every photo at full resolution, as delivered
  images/_unused/       # shot but not published, with the reason in git log
  films/                # project films: 720p H.264 MP4, WebP poster, WebVTT captions
  profile/              # portrait: kim.png (source cutout) and kim-cover.webp (the cover's copy); Open Graph card (og.jpg)
  kuro/jess.png         # Kuro's sprite sheet: 256x128, 8x4 cells of 32x32, oneko layout
scripts/
  make-phone-slide.mjs  # composes portrait phone screenshots into one landscape slide
resume.pdf            # shown by "view resume": a viewer dialog on desktop, the file itself on phones
DESIGN.md             # the design system: KIM, No. 01
```

Type is [Bodoni Moda](https://fonts.google.com/specimen/Bodoni+Moda) for the masthead, headings and numerals, [Big Shoulders](https://fonts.google.com/specimen/Big+Shoulders) for cover lines, folios and banners, and [Libre Franklin](https://fonts.google.com/specimen/Libre+Franklin) for text (all SIL OFL), loaded from Google Fonts as variable fonts.

Kuro, the black cat, is built on [oneko.js](https://github.com/adryd325/oneko.js) by adryd (MIT, license kept in `js/kuro.js`). He sits on the page, so he scrolls with it and stays where he was left. Clicking him (tapping, on phones) cycles his modes: wander (strolls to quiet spots, never onto text or links), follow (chases your cursor, desktop only) and stay. Drag him anywhere and he stays there. Rest the cursor on him to pet him. He remembers his mode and spot between visits. His sprite sheet is `assets/kuro/jess.png`; swap that file for another 256x128 oneko-layout sheet to change his look. The favicon is his face, cropped from the same sheet at runtime; there is no committed favicon file.

## Adding images

**Projects and achievements** show as plates: a carousel with a bar
underneath for the tally, the caption and the arrows. The lists live in
[js/images.js](js/images.js), one entry per plate:

```js
"ibalong-2026": {
  title: "Ibalong Festival Hackathon 2026",
  images: [
    {
      src: "assets/images/achievements/ibalong-2026/01-3rd-place-award-card.jpg",
      w: 1080, h: 1080,               // intrinsic size, so nothing shifts on load
      alt: "What the picture shows.", // for someone who cannot see it
      pos: "center 62%",              // optional, when a centre crop cuts the point
      caption: "3rd Place · Bantong Award" // optional chip on the slide
    }
  ]
}
```

Files live one folder per item, named with the order prefix that is their
display order: `01-`, `02-`, `03-`. The first image is the cover, and it is
the one the card shows. Order the rest as a story — the finished thing, then
the moment, then the details.

Missing files are skipped, so a plate can be listed before its screenshots
exist; when none of its files load, the plate reads "No image yet". The
bar's `01/05` tally and arrows appear only when two or more slides load.
Selecting a slide enlarges it in the viewer, with arrow keys, swipe and Esc.

**Films** are slides too. List one first and the plate opens on its poster
with a play chip; the film plays where it sits, and the project's "Watch"
key starts it. Moving to another slide pauses it. The play chip sits in the
poster's bottom-left corner on every film, so pick a poster frame that leaves
that corner clear (the DevTayo poster is the end card at 2:50.6, after the
address types in and before the credits line appears).

```js
{
  type: "film",
  src: "assets/films/devtayo-launch-film.mp4",      // H.264 MP4, 720p, faststart
  poster: "assets/films/devtayo-launch-film-poster.webp",
  w: 1280, h: 720,
  duration: "2:54",                                  // shown on the chip
  alt: "What the film shows.",
  caption: "Launch film · 2:54",
  tracks: [                                          // optional WebVTT captions
    { src: "assets/films/devtayo-launch-film.en.vtt", srclang: "en", label: "English", default: true },
    { src: "assets/films/devtayo-launch-film.fil.vtt", srclang: "fil", label: "Taglish (as spoken)" }
  ]
}
```

| Film | File | Captions |
|---|---|---|
| Pieces of Home trailer (0:57) | `assets/films/pieces-of-home-trailer.mp4` | none (music, no voice-over) |
| DevTayo launch film (2:54) | `assets/films/devtayo-launch-film.mp4` | English, Taglish |

Keep each film under about 15 MB: H.264 at 720p with `-movflags +faststart`
so it starts before it finishes downloading, and a WebP poster from one of
its frames.

| Plate | Config key | Folder |
|---|---|---|
| Pieces of Home | `projects["pieces-of-home"]` | `assets/images/projects/pieces-of-home/` |
| DevTayo | `projects.devtayo` | `assets/images/projects/devtayo/` |
| SARO | `projects.saro` | `assets/images/projects/saro/` |
| ARGUSPH | `projects.argusph` | `assets/images/projects/argusph/` |
| AI-Integrated Book Collection System with Data Analytics | `projects["library-assistant"]` | `assets/images/projects/library-assistant/` |
| NASA Space Apps Challenge 2026 | `achievements["nasa-space-apps-2026"]` | `assets/images/achievements/nasa-space-apps-2026/` |
| Ibalong Hackathon 2026 | `achievements["ibalong-2026"]` | `assets/images/achievements/ibalong-2026/` |
| AI4AI Fair 2026 | `achievements["ai4ai-2026"]` | `assets/images/achievements/ai4ai-2026/` |

**Award certificates** (the first three rows under Certificates) are
single images referenced directly in `index.html`:

| Card | Path |
|---|---|
| Galactic Problem Solver, NASA Space Apps Challenge 2026 | `assets/images/certificates/nasa-space-apps-2026-galactic-problem-solver.jpg` |
| 3rd Place Certificate, Ibalong Hackathon | `assets/images/achievements/ibalong-cert.jpg` |
| 1st Runner-Up Certificate, AI4AI Fair | `assets/images/achievements/ai4ai-cert.jpg` |

**Internship certificates** are single images referenced directly in `index.html`:

| Entry | Path |
|---|---|
| NRG Info-Tech / TESDA (Programming NC III) | `assets/images/internships/tesda.jpg` |
| Ollopa Corporation | `assets/images/internships/ollopa.jpg` |
| Knowles Training Institute | `assets/images/internships/KnowlesCert.png` |

**Certificates** are single images referenced directly in `index.html`:

| Certificate | Path |
|---|---|
| Practical Applications of AI for Daily Use | `assets/images/certificates/albay-ai-practical-applications.jpg` |
| Data Analytics Essentials | `assets/images/certificates/cisco-data-analytics-essentials.jpg` |
| Data Science Essentials with Python | `assets/images/certificates/cisco-data-science-essentials-python.jpg` |

The six certificates are framed cards in one grid: the certificate whole,
then title, issuer and year. A card opens the same viewer once its file loads,
so the certificate can be read; a missing one keeps its placeholder and stays
inert.

**Sizing**: keep the full-resolution file in `assets/images/_originals/` and
publish a resized progressive JPEG — under about 150 KB for a cover or card,
under about 300 KB for a gallery image, longest edge 1200 to 1600 px.
Certificates are only resized and compressed, never cropped or retouched.

**Portrait**: the cover uses `assets/profile/kim-cover.webp`, a transparent
square cutout (1000x1000) made from `assets/profile/kim.png` by a 2x Lanczos
upscale. To change the portrait, replace both with a transparent, square
cutout of the head and shoulders whose shoulders reach the bottom edge; the
larger the source, the sharper the cover.

**Open Graph card**: `assets/profile/og.jpg` (1200x630) is the cover itself,
captured in the night edition at a 1200x630 window with the running head, the
cover banners and Kuro hidden. Re-capture it when the cover changes (any
browser screenshot of that window size works; keep it under about 150 KB).

## Deployment

Live on Vercel as a static site with zero configuration. Every push to `main` redeploys.

## Design

The site is one issue of a magazine, **KIM, No. 01**, with Kim as its cover
star. Each section is a page of the issue, numbered like one.

- **The cover.** The masthead KIM in Bodoni Moda, Kim's portrait in front of
  it, his name as the lead cover line, cover lines with page numbers down
  both sides, a round flash and a barcode (the site's address in Code 128).
  With a mouse, the masthead, the portrait and the flash drift apart a little
  as the pointer moves.
- **The hinge.** The first stretch of scroll swings the cover open on its left
  spine and the contents page rises underneath. It runs only when the whole
  cover fits the window and motion is allowed; otherwise the pages simply
  follow one another.
- **Contents and the editor's letter.** Page 02 lists every department and
  feature with its page number; page 03 is About, as a letter from Kim.
- **Departments.** Education (a year line with a pin at today), Skills (the
  kit, every tool with its official mark), Internships and trainings, and
  Leadership and organizations.
- **Features.** Each project is a spread: its media bleeds off one side, the
  story and the facts sit on the other, and the sides alternate. Each feature
  draws its stack as a cutaway by floor: interface, services, data.
- **The honours** print inverse: a full podium with big numerals, 1, 2 and 3.
- **The back cover** prints inverse too: the email, every way to reach Kim,
  the colophon and the barcode.
- **Running head and Contents.** The bar at the top reads out the page you are
  on; Contents opens a drawer with every page, the email and the resume.
- **Gutters and folios.** On wide screens every spread folds down the middle,
  and every page ends with its folio numbers.

Every number on the cover, in the contents and in the department decks is
recounted from the page by [js/main.js](js/main.js), so adding a project or
a certificate keeps them true.

Actions are banners: solid or ruled rectangles set in Big Shoulders. The
night edition (dark) is the default and the day edition (light) is the
alternative. The palette is monochrome; colour appears only inside
photographs, films and official marks.

The full system (tokens, type, components, rules) is in [DESIGN.md](DESIGN.md).
