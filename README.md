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
js/main.js            # plates, films, viewer, theme, pause menu, resume dialog, copy, certificate previews
js/stages.js          # the stage-select board: 3D projection, marker, explored stages, HUD, minimap, toast
js/kuro.js            # Kuro, the cat: oneko.js sprites/idle logic (MIT) with smooth movement, wander / follow / stay modes, petting, drag, speech bubble, favicon
assets/
  images/projects/      # one folder per project, numbered in display order
  images/achievements/  # one folder per award, numbered in display order
  images/internships/   # internship completion certificates (single image each)
  images/certificates/  # certificate scans (single image each)
  images/_originals/    # every photo at full resolution, as delivered
  images/_unused/       # shot but not published, with the reason in git log
  films/                # project films: 720p H.264 MP4, WebP poster, WebVTT captions
  profile/              # portrait (kim.png), Open Graph card (og.jpg)
  kuro/jess.png         # Kuro's sprite sheet: 256x128, 8x4 cells of 32x32, oneko layout
scripts/
  render-og.py          # renders og.jpg in Blender (see below)
  make-phone-slide.mjs  # composes portrait phone screenshots into one landscape slide
resume.pdf            # shown by "view resume": a viewer dialog on desktop, the file itself on phones
DESIGN.md             # the design system: Stage select
```

Type is [Geist and Geist Mono](https://fonts.google.com/specimen/Geist) (SIL OFL), loaded from Google Fonts as variable fonts.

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
key starts it. Moving to another slide pauses it.

```js
{
  type: "film",
  src: "assets/films/devtayo-launch-film.mp4",      // H.264 MP4, 720p, faststart
  poster: "assets/films/devtayo-launch-film-poster.webp",
  w: 1280, h: 720,
  duration: "2:54",                                  // shown on the chip
  alt: "What the film shows.",
  caption: "Launch film · 2:54",
  chip: "top",                                       // optional: chip in the top corner when the poster's foot carries text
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

The six certificates are rows in one list: thumbnail, title, issuer, year. A
row opens the same viewer once its file loads, so the certificate can be read;
a missing one keeps its placeholder and stays inert. On desktop, resting the
pointer on a row shows a larger preview.

**Sizing**: keep the full-resolution file in `assets/images/_originals/` and
publish a resized progressive JPEG — under about 150 KB for a cover or card,
under about 300 KB for a gallery image, longest edge 1200 to 1600 px.
Certificates are only resized and compressed, never cropped or retouched.

**Portrait**: overwrite `assets/profile/kim.png` (transparent PNG, square).

**Open Graph card**: `assets/profile/og.jpg` (1200x630) is a Blender render
of the stage board, built from the same positions, heights and palette as
`js/stages.js`, beside the portrait, the name and the roles in Geist.
Re-render it when the portrait or the board changes; the command and the
fonts it needs are in the docstring of
[scripts/render-og.py](scripts/render-og.py). It runs headless, so Blender
only has to be installed.

## Deployment

Live on Vercel as a static site with zero configuration. Every push to `main` redeploys.

## Design

The site plays as a quiet, monochrome level-select. Each section is a stage,
00 Start to 09 Contact. A 3D board in the hero maps them as blocks climbing a
base plate, drawn in SVG by a small orthographic projection in
[js/stages.js](js/stages.js).

- **Turn and travel.** Drag the board to turn it, click a block to travel
  there, or use the arrow keys and Enter.
- **The marker.** A marker hops to whichever stage you are reading.
- **Explored stages.** Stages you have seen turn solid and count up in the
  header.
- **Header and menu.** The header is a HUD with the current stage between
  previous and next keys. Esc opens a pause menu listing every stage.
- **Minimap.** On desktop, a small copy of the board flashes in whenever you
  reach a new stage.
- **Phone header.** On phones, the header shows the stage you are in once the
  board has scrolled away.

Explored stages are kept in `localStorage` (`kdg-stages`) between visits.
"Reset explored stages" at the foot of the pause menu clears them.

Every button is a key-cap that presses down. Type is small Geist, with Geist
Mono for numbers, dates and key legends. Dark is the default and light is the
alternative. The palette is monochrome; colour appears only inside
photographs, films and official marks.

The full system (tokens, type, components, rules) is in [DESIGN.md](DESIGN.md).
