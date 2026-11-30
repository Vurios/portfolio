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
resume.pdf            # shown by "view resume": a viewer dialog on desktop, the file itself on phones
css/styles.css        # tokens, layout, components, motion
js/images.js          # the image lists: one entry per project / achievement
js/main.js            # carousels and their thumbnail strips, lightbox, theme, mobile menu, active nav, reveals, typed name and roles, clock
js/pixel.js           # the pixel art: Kim TV in the hero, section glyphs, service icons, envelopes, channel 07 in Contact, remote keys
js/kuro.js            # Kuro, the cat: oneko.js sprites/idle logic (MIT) with smooth movement, wander / follow / stay modes, petting, drag, speech bubble, favicon
assets/
  images/projects/      # one folder per project, numbered in display order
  images/achievements/  # one folder per award, numbered in display order
  images/internships/   # internship completion certificates (single image each)
  images/certificates/  # certificate scans (single image each)
  images/_originals/    # every photo at full resolution, as delivered (kept in the repo, not deployed)
  images/_unused/       # shot but not published, with the reason in git log (not deployed)
  profile/              # portrait (kim.png), Open Graph card
  films/                # Pieces of Home trailer (0:57) and DevTayo launch film (2:54), with posters and subtitles
  kuro/jess.png         # Kuro's sprite sheet: 256x128, 8x4 cells of 32x32, oneko layout
  tv/                   # Kim TV's frames: Kim at the anchor desk (and a blink) at 192 x 144, one per project at 96 x 72
  thumbs/               # 208px copies of the project pictures for the thumbnail strips (tools/thumbs.py)
tools/                # authoring tools, run by hand; the site never needs them
  tv-frames.py          # makes assets/tv/ from the portrait and the project pictures (needs Pillow)
  covers.py             # makes each project's cover (00-cover.webp), its Kim TV channel at full size,
                        # and DevTayo's landing slide, its hero only (needs Pillow; Segoe UI for one name)
  make-phone-slide.mjs  # composes portrait app screenshots into one landscape gallery slide
  thumbs.py             # makes assets/thumbs/ for every picture the project cards list (needs Pillow)
PRODUCT.md            # who the site is for, what it must do, its look (read by the impeccable design skill)
.impeccable/          # impeccable's notes on the page
.claude/              # the impeccable skill and its helper agents, for Claude Code
.vercelignore         # Vercel ships only index.html, resume.pdf, css/, js/ and assets/
private/              # gitignored, kept on this machine only: the source photo and the resume sources
                      # (resume.pdf is exported from private/resumes/; the photo version never ships)
```

Kuro, the black cat, is built on [oneko.js](https://github.com/adryd325/oneko.js) by adryd (MIT, license kept in `js/kuro.js`). He sits on the page and scrolls with it. Clicking him (tapping, on phones) opens his tricks: **play ball** (click or tap the yarn ball to throw it; he chases, pounces and bats it back), **follow me** (desktop), **roam around**, **stay here** and **take a nap**. Roaming, he catches up when you scroll away from him, and he says a line about each section the first time you reach it. He reacts to films playing, the theme switch, copying the email and opening the resume. Drag him anywhere and he stays there; rest the cursor on him to pet him (the cursor turns to a grab hand and a tag says what he does). He remembers his mode and spot between visits. His sprite sheet is `assets/kuro/jess.png`; swap that file for another 256x128 oneko-layout sheet to change his look. The favicon is his face, cropped from the same sheet at runtime; there is no committed favicon file.

## Adding images

**Projects and achievements** use carousels. The lists live in
[js/images.js](js/images.js), one entry per card:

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

After adding or changing project pictures, run `python -I tools/thumbs.py`
so the thumbnail strip has small copies to show (without them it falls back
to the full pictures, which is slower). It reads the lists in
`js/images.js` and clears the copies no card lists any more.

Files live one folder per item, named with the order prefix that is their
display order: `01-`, `02-`, `03-`. The first image is the cover, and it is
the one the card shows. Order the rest as a story — the finished thing, then
the moment, then the details.

The covers of DevTayo, SARO, ARGUSPH and the library system are
`00-cover.webp`, made by `python -I tools/covers.py`: the project's Kim TV
channel at full size, its mark, its name and one line in the set's pixel
type, centred on the brand's colour. Pieces of Home's is its title screen
in 320 x 200 pixels, the game's hints painted out and the view drawn back
so the title and the planet sit in the middle. The two that are live carry
their address in a pixel link bar (a globe, the address in 5 x 7 pixel
capitals underlined in coral, an arrow that says it opens elsewhere, cut
corners and a hard shadow): DEVTAYO.PAGES.DEV on DevTayo's and
PIECESOFHOME.PAGES.DEV on Pieces of Home's. Its dots are 6 px on the cover,
fine enough to keep the bar small and big enough to read on a phone
(`pixel_address` and `Address` in `tools/covers.py`). Kim TV shows no
address. The library's says Bicol University in
full. A cover already says its name, so its entry carries `chip: false`: the
caption still names it in the strip and the lightbox, but no chip sits on
it. The `01-logo.webp` files they are made from stay in the folders for the
tools and are not deployed.

Every listed file becomes a slide at once. The first two pictures load with
the card; the others load when they are next to the one showing.
A file that fails to load leaves its slide on the initials plate, so a card
can be listed before its screenshots exist. With two or more images, the
`1 / n` tally shows at all times and the arrows come up on hover; project
cards also get a strip of thumbnails under the frame (films marked with a
play key) that shares one row and, where it cannot fit, scrolls without a
bar and fades at the edge that has more. The smaller galleries get dots.
Cards that hold a gallery do not lift on hover. A picture close to the frame's shape fills it; any other shows whole, on
bands of its own edge colours. Every frame opens the lightbox on click, with
arrow keys, swipe and Esc. Films are slides in the lightbox too, with their
own controls and full-screen button; the arrow keys leave a focused film to
seek, and closing or moving on stops it.

| Card | Config key | Folder |
|---|---|---|
| Pieces of Home | `projects["pieces-of-home"]` | `assets/images/projects/pieces-of-home/` |
| DevTayo | `projects.devtayo` | `assets/images/projects/devtayo/` |
| SARO | `projects.saro` | `assets/images/projects/saro/` |
| ARGUSPH | `projects.argusph` | `assets/images/projects/argusph/` |
| AI-Integrated Book Collection System With Data Analytics | `projects["library-assistant"]` | `assets/images/projects/library-assistant/` |
| NASA Space Apps Challenge 2026 | `achievements["nasa-space-apps-2026"]` | `assets/images/achievements/nasa-space-apps-2026/` |
| Ibalong Hackathon 2026 | `achievements["ibalong-2026"]` | `assets/images/achievements/ibalong-2026/` |
| AI4AI Fair 2026 | `achievements["ai4ai-2026"]` | `assets/images/achievements/ai4ai-2026/` |

**Films** come right after the cover in their project's carousel: an entry with
`type: "film"` in `js/images.js` (src, poster, duration, optional subtitle
tracks). The poster shows until play; the play key always sits in the poster's
bottom-left corner, and the project's "watch the trailer" / "watch the launch
film" button plays it in place. One film plays at a time. DevTayo's card
also has a "visit the site" button to devtayo.pages.dev, next to the launch
film, as Pieces of Home has "play the game".

**Award certificates** (first three rows of the Certificates section) are single
images referenced directly in `index.html`:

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
| Introduction to Cybersecurity | `assets/images/certificates/cisco-intro-cybersecurity.jpg` (not supplied yet) |
| Junior Cybersecurity Analyst | `assets/images/certificates/cisco-junior-cybersecurity-analyst.jpg` (not supplied yet) |

Certificate thumbnails open the same lightbox once their file loads, so the
certificate can be read; the ones still missing keep their placeholder and
stay inert.

**Sizing**: keep the full-resolution file in `assets/images/_originals/` and
publish a resized progressive JPEG — under about 150 KB for a cover or card,
under about 300 KB for a gallery image, longest edge 1200 to 1600 px.
Certificates are only resized and compressed, never cropped or retouched.

**Portrait**: overwrite `assets/profile/kim.png` (transparent PNG, square). `og.png` is a separate file in the same folder and needs regenerating if the portrait changes. Kim TV's channel 01 is made from it by `tools/tv-frames.py`; only the eyes' boxes (`EYES`, which the blink shuts) are measured on this photo, so a new photo needs them measured again.

## Deployment

Live on Vercel as a static site with zero configuration. Every push to `main` redeploys. [.vercelignore](.vercelignore) keeps the deploy to the site itself, so the docs, the tools and the full-size originals stay in the repo only.

## Design

Kim TV: a late-night broadcast in pixels, its own look and not a copy of the [GitHub profile](https://github.com/Vurios). A plum-black studio for the dark theme (the default) and the same studio with every light on for the light one: a plain white page, white panels with ink outlines and ink hard shadows, frame tabs in yellow like gaffer tape, and the rail a tinted control panel under a strip of the set's colour bars (`Day: studio lights` in the stylesheet, scoped to the light theme so the night is untouched); ON AIR red for actions, teal for the screen's own text. Jersey 10 for titles, Silkscreen for the screen's labels, Atkinson Hyperlegible Next and Mono to read, all from Google Fonts. Square pixel corners, hard shadows, a colour-bar rule after every section title, and sections that switch on like a set. The theme switch is a circle that opens from the toggle in 640 ms; no colour eases under it (CSS transitions are off while it runs), so the new theme comes in whole, with no card left in the old colours.

The hero is a red retro set drawn in code by [js/pixel.js](js/pixel.js). Channel 01 is Kim at the anchor desk of a late-night show. It has twice the screen's density: the canvas behind the 96 x 72 screen is 192 x 144, the set is drawn in 2 x 2 dots like every channel, and Kim in single ones, the photo shrunk into 32 colours with no dither, so the face has the dots to be Kim's and is still pixel art, with a rim of the window's light on the hair. At 96 x 72 the face had 25 dots across, and every way of drawing it came out distorted. It blinks now and then. Behind is the studio window with the city at night and a radio mast whose light blinks; on the desk, a monitor with an editor full of code and a blinking cursor, and a small trophy that glints. The lower third flips through who Kim is. Channels 02 to 06 are the projects, made from their own pictures by [tools/tv-frames.py](tools/tv-frames.py) and centred in the picture above the lower third: Pieces of Home on its title screen (the game's hints painted out), DevTayo as its cover sets it, the mark over Tara, build with tayo. under it, and SARO, ARGUSPH and the library system (as Bicol University) as a centred stack of their mark, their name and one line in pixel type. The same title cards, at full size, are the covers of the project cards ([tools/covers.py](tools/covers.py)). The remote changes channel (with a burst of static), turns the set off (the picture folds to a line, then a dot) and pauses it; the screen's light spills onto the page in the colour of what is on; every project card has a "watch on kim tv" key. Contact ends on channel 07, an empty set waiting for your project. Kuro sits on top of the set on a first visit and likes sitting on the top edges of frames and cards. With reduced motion the set holds still on channel 01.

The NASA Space Apps win is on the page without being the headline: the About trophy card, the Pieces of Home awards and the Achievements section carry it, and the set itself shows no award.

The earlier designs are in the history: the monochrome first version and the pixel mission-control one before this.
