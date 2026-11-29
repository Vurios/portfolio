---
name: "Adrian Kim P. De Guzman — Stage select"
description: "A one-page portfolio played as a monochrome level-select: ten stages from Start to Contact on a 3D board you can turn, each stage with its own block and prop, key-cap controls, Geist type at reading size."
colors:
  ground-night: "#0c0c0f"
  ink-night: "#f4f4f5"
  key-night: "#16161a"
  rule-night: "#2a2a30"
  outline-night: "#3a3a42"
  decor-night: "#8a8a92"
  label-night: "#a0a0a8"
  text-night: "#b8b8be"
  block-top-night: "#24242a"
  block-left-night: "#19191e"
  block-right-night: "#111115"
  ghost-top-night: "#151519"
  ghost-side-night: "#0f0f12"
  plate-top-night: "#131317"
  plate-side-night: "#0e0e11"
  ground-day: "#f0f0ed"
  ink-day: "#0a0a0a"
  key-day: "#fafaf8"
  rule-day: "#d7d7d3"
  outline-day: "#c4c4c0"
  decor-day: "#808080"
  label-day: "#5e5e5e"
  text-day: "#444444"
  block-top-day: "#fafaf8"
  block-left-day: "#e2e2de"
  block-right-day: "#ccccc8"
  ghost-top-day: "#ededea"
  ghost-side-day: "#e0e0dc"
  plate-top-day: "#e6e6e2"
  plate-side-day: "#d4d4d0"
typography:
  display:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 5.4vw, 4.4rem)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.04em"
  stage-title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  level-title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 2.6vw, 2.125rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  entry-title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.2rem, 1.7vw, 1.375rem)"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 1.35vw, 1.1875rem)"
    fontWeight: 400
    lineHeight: 1.6
  reading:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 1.25vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.7
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15.5px"
    fontWeight: 400
    lineHeight: 1.6
  button:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.2
  label:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.45
  readout:
    fontFamily: "Geist Mono, ui-monospace, Menlo, Consolas, monospace"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.3
    fontFeature: "tnum"
  legend:
    fontFamily: "Geist Mono, ui-monospace, Menlo, Consolas, monospace"
    fontSize: "11.5px"
    fontWeight: 500
    lineHeight: 1
rounded:
  cap: "5px"
  small: "8px"
  key: "10px"
  key-large: "12px"
  panel: "16px"
  plate: "22px"
  dot: "999px"
spacing:
  gutter: "clamp(1.15rem, 4vw, 2.5rem)"
  page: "76rem"
  header: "3.5rem"
  stage: "clamp(4.5rem, 8vw, 6.5rem)"
  stage-head: "clamp(1.75rem, 3.2vw, 2.5rem)"
components:
  key:
    backgroundColor: "{colors.key-night}"
    textColor: "{colors.ink-night}"
    rounded: "{rounded.key}"
    padding: "0.5rem 0.95rem"
    height: "2.5rem"
    typography: "{typography.button}"
  key-primary:
    backgroundColor: "{colors.ink-night}"
    textColor: "{colors.ground-night}"
    rounded: "{rounded.key}"
    padding: "0.5rem 0.95rem"
    height: "2.5rem"
    typography: "{typography.button}"
  key-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.text-night}"
    rounded: "{rounded.key}"
    padding: "0.5rem 0.95rem"
    height: "2.5rem"
  key-large:
    rounded: "{rounded.key-large}"
    padding: "0.65rem 1.15rem"
    height: "2.875rem"
  key-small:
    rounded: "{rounded.small}"
    padding: "0.35rem 0.7rem"
    height: "2.1rem"
  cap:
    backgroundColor: "{colors.key-night}"
    textColor: "{colors.text-night}"
    rounded: "{rounded.cap}"
    padding: "0.18rem 0.35rem"
    typography: "{typography.legend}"
  class-chip:
    backgroundColor: "{colors.key-night}"
    textColor: "{colors.ink-night}"
    rounded: "{rounded.small}"
    padding: "0.3rem 0.7rem"
    typography: "{typography.button}"
  stage-count:
    backgroundColor: "{colors.key-night}"
    textColor: "{colors.text-night}"
    rounded: "{rounded.small}"
    padding: "0.32rem 0.65rem"
    typography: "{typography.label}"
  level-badge:
    backgroundColor: "{colors.key-night}"
    textColor: "{colors.ink-night}"
    rounded: "{rounded.cap}"
    padding: "0.2rem 0.45rem"
    typography: "{typography.readout}"
  stack-item:
    backgroundColor: "{colors.key-night}"
    textColor: "{colors.ink-night}"
    rounded: "7px"
    padding: "0.14rem 0.5rem"
    typography: "{typography.label}"
  skill-slot:
    backgroundColor: "{colors.ground-night}"
    textColor: "{colors.ink-night}"
    rounded: "{rounded.key-large}"
    padding: "0.75rem 0.4rem 0.6rem"
    height: "5.6rem"
  inventory:
    backgroundColor: "{colors.key-night}"
    rounded: "{rounded.panel}"
  pod-row:
    backgroundColor: "{colors.key-night}"
    textColor: "{colors.ink-night}"
    rounded: "14px"
    padding: "0.85rem 1rem 0.85rem 0.85rem"
  cert-card:
    backgroundColor: "{colors.key-night}"
    textColor: "{colors.ink-night}"
    rounded: "{rounded.panel}"
  menu-panel:
    backgroundColor: "{colors.key-night}"
    textColor: "{colors.ink-night}"
    rounded: "{rounded.panel}"
    padding: "1.1rem"
  finale-plate:
    backgroundColor: "{colors.key-night}"
    textColor: "{colors.ink-night}"
    rounded: "{rounded.plate}"
    padding: "3rem"
  toast:
    backgroundColor: "{colors.ink-night}"
    textColor: "{colors.ground-night}"
    rounded: "{rounded.panel}"
  plate:
    rounded: "{rounded.panel}"
  header:
    backgroundColor: "rgba(12, 12, 15, 0.86)"
    height: "{spacing.header}"
---

# Design System: Adrian Kim P. De Guzman — Stage select

## Overview

**Creative North Star: "Stage Select"**

The portfolio plays like the level-select screen of a monochrome game. Ten stages run from 00 Start to 09 Contact. A 3D board in the hero maps them as blocks climbing a base plate, joined by a dotted trail, and a small octahedron marker hops to whichever stage you are in. Every block carries a prop that says what its stage holds: a landing ring, a small figure, a mortarboard, cubes, a briefcase, a gate, a stack of plates, a podium, a certificate frame and the finish flag. Each stage opens with its own block lifted off the board. Stages you have seen stay explored: their blocks turn from dashed outline to solid, their heads fill in, the meter counts up, and all of it persists between visits. Every control is a key-cap that depresses, Esc pauses, and keyboard legends are printed caps.

The world is generous on the page by Kim's ruling of 2026-11-29, which came in two parts. The gallery's heavy expanded capitals were "too much", so the type is Geist in sentence case and never shouts. The quiet first pass that followed left "too much white space" and type that was too small, so the name, stage titles and project names now carry real weight and size, sections sit closer together, and every stage fills its width with its own picture of the content: a podium for the three placings, a year track for school, an inventory for the skills, alternating levels on a trail for the projects. The game layer invites play but never stands between a recruiter and the facts; scrolling alone walks every stage, and every count on the page is recounted from the page.

The world refuses the static developer-portfolio scroll and the gallery wall it replaced. It also keeps clear of bryllim.com's signature devices: the sidebar rail, the pixel display face and halftone dots.

**Key Characteristics:**
- A turnable isometric board (SVG, orthographic, painter-sorted) as the hero's right column, one block and one prop per stage, on a faint floor grid drawn along the board's own axes.
- Stage heads built from that stage's block (a glyph cut from the same projection), a mono stage number at title size, the Geist title, a one-line intro and a key-face count ("34 skills").
- A HUD header: stage readout between previous and next keys, ten explored pips, Resume, day/night and Menu (Esc).
- Key-caps with a pressed lip on every button; panels that hold collections (inventory, highlights, podium rows, certificates, the contact plate) use the same lip.
- Projects as levels that alternate sides, joined by a dotted trail that fills in ink as you scroll.
- A 3D podium for the three placings, a year track with a "now" pin for school, an inventory of skill slots, certificates held in frames.
- A pause menu, a minimap that flashes in on each new stage, and a completion toast.

## Colors

Monochrome in both themes: one gray ramp per theme, no accent, night as the default.

### Primary
- **Ink** (night {colors.ink-night}, day {colors.ink-day}): headings, the primary key (filled), an explored stage's block top, the explored trails on the board and between projects, the marker's lit facets, the hot podium step, the toast.

### Neutral
- **Ground** ({colors.ground-night} / {colors.ground-day}): the page, and the wells of the skill slots and highlight icons. Never pure black or white.
- **Key Face** ({colors.key-night} / {colors.key-day}): key-caps, caps, class chips, counts, level badges, stack items, the inventory, the highlights panel, podium rows, certificate cards, the contact plate, the pause menu and minimap.
- **Rule** ({colors.rule-night} / {colors.rule-day}): the line under each stage head, dividers between entries, shelves and contact rows; plate borders.
- **Outline** ({colors.outline-night} / {colors.outline-day}): key borders and key lips, panel borders, the board's grid dots.
- **Decor Gray** ({colors.decor-night} / {colors.decor-day}): the stage number set at title size, unexplored block edges, ghost numbers, the unlit trail dots. As text it only appears at title size, where it clears 3:1.
- **Label Gray** ({colors.label-night} / {colors.label-day}): fact labels, categories, dates, captions, issuers (5.7:1 or better on the ground).
- **Text Gray** ({colors.text-night} / {colors.text-day}): reading text and quiet keys (8.5:1 or better on the ground).
- **Block faces**: three tones per block, chosen by which way the face turns: top ({colors.block-top-night} / {colors.block-top-day}), left ({colors.block-left-night} / {colors.block-left-day}) and right ({colors.block-right-night} / {colors.block-right-day}). Unexplored blocks drop to the ghost pair ({colors.ghost-top-night}, {colors.ghost-side-night} / {colors.ghost-top-day}, {colors.ghost-side-day}). The base plate takes its own pair ({colors.plate-top-night}, {colors.plate-side-night} / {colors.plate-top-day}, {colors.plate-side-day}). The podium and the stage glyphs use the same faces.

### Named Rules
**The Colour-in-the-Work Rule.** The interface never carries colour. Photographs, films, the portrait and official marks are the only colour on the page. Skill logos rest in grayscale and take their own colours on hover. The film chip and the viewer use literal white and near-black because they sit over imagery, not over the ground.

**The Night Default Rule.** Night is the default theme; day is the same ramp turned over. Tokens are raw RGB channels (`--ink: 244 244 245`) so that any use can apply alpha at the point of use. Board edges are ink at 0.5 alpha by night and 0.78 by day.

## Typography

**Display Font:** Geist (with ui-sans-serif, system-ui)
**Body Font:** Geist
**Label/Mono Font:** Geist Mono (with ui-monospace, Menlo, Consolas)

**Character:** a neutral, precise grotesque paired with its own mono. The mono reads as the game's HUD, the sans as everything a person reads.

### Hierarchy
- **Display** (600, {typography.display.fontSize}, line-height 1, -0.04em): Kim's name in the hero, on two lines from 560px ("Adrian Kim P." / "De Guzman"). Nothing on the page is larger.
- **Stage Title** (600, {typography.stage-title.fontSize}, -0.04em): one per stage. The stage number sits on the same line at the same size, in Geist Mono 400 and decor gray.
- **Level Title** (600, {typography.level-title.fontSize}, -0.035em): project names, with the level badge on the same line; honour placings at clamp(1.5rem, 2.4vw, 2rem).
- **Entry Title** (600, {typography.entry-title.fontSize}): schools, internships and organizations; certificate and podium-row names at 16 to 16.5px.
- **Lead** (400, {typography.lead.fontSize}, line-height 1.6): the hero introduction, stage intros (1 to 1.125rem), the contact line, and project one-liners at weight 500.
- **Reading** (400, {typography.reading.fontSize}, line-height 1.7, 62ch at most): About. Its first paragraph is ink, the rest text gray.
- **Body** (400, 15.5px, line-height 1.6 to 1.68, 62ch at most): project text, bullets and descriptions.
- **Label** (400, 13.5 to 14.5px): fact labels, project categories, captions, issuers, counts' words.
- **Readout** (Geist Mono 400 to 500, 12.5 to 13.5px, tabular figures): years and dates, level codes, counts' numbers, carousel tallies, places ("1st"), running times inside keys.
- **Legend** (Geist Mono 500, 11.5px): the printed caps (Esc, Enter, arrows). The single size under 12px; it lives inside a cap, never loose in a sentence.

### Named Rules
**The Clear Voice Rule.** Type is big enough to read at a glance and never shouts: the name tops out at 4.4rem, stage titles at 3rem, project names at 2.125rem, and reading text never drops below 15.5px. Weight steps (600 for titles, 500 for names in rows, 400 for reading) do the emphasis; nothing is set in capitals, expanded widths or a display face.

**The Mono Means Measure Rule.** Geist Mono is for numbers, counters, dates, places, key legends and level codes, the things a HUD would show. Labels, roles, categories, sentences, names and buttons are Geist.

## Layout

One centred column, 76rem wide at most, with fluid gutters ({spacing.gutter}) and a fixed 3.5rem header. Each stage opens with {spacing.stage} of space; its head ends on a rule and puts {spacing.stage-head} before the content. The hero is at most 52rem tall, so the first stage is already in reach.

- **Hero:** from 960px it splits into two columns, the player on the left (0.92 parts) and the board on the right (1.08 parts). The tally under the actions is two columns, four from 1100px. Below 960px the board follows the tally.
- **Stage head:** glyph, heading (number, title, intro) and count on one row from 760px; below that the count drops under the intro.
- **Education:** the year track spans the width; the schools sit under their own stretch of it from 760px (senior high on the left third, BSIT on the right two thirds).
- **Inventory:** one shelf per kind, the shelf name in a 12.5rem column beside its slots from 900px; slots fill the rest at 5.6rem or more each, four to a row on phones.
- **Levels** (projects): plate and body side by side from 960px (1.22 to 1), alternating which side the plate takes, with the trail running through the gaps. Stacked below 960px, without the trail.
- **Podium:** the drawing and its legend side by side from 900px. The featured honour then sits plate-left; the other two pair up from 960px.
- **Certificates:** a grid of framed cards, 17.5rem or more each.
- **Header:** the HUD shows from 900px and the pips from 700px. Below 900px the brand hands its place to the current stage's readout once the board scrolls away. Below 560px the brand shortens to "Kim De Guzman".
- **Minimap:** fixed bottom-left, from 1000px on hover-capable devices only.

### Named Rules
**The Alternating Levels Rule.** Projects never repeat one layout down the page: each level flips the side its media sits on, and the trail between them makes the order a path, not a list.

## Elevation & Depth

Depth lives in the board, the glyphs, the podium and the key lips, not in floating panels. Surfaces sit flat on the ground. A key-cap's lip is an inset line at its foot that disappears when it is pressed; a panel that holds a collection carries a deeper lip of the same colour.

### Shadow Vocabulary
- **Key lip** (`box-shadow: inset 0 -2px 0 rgb(var(--gray-300))`): every key-cap, class chip, count, podium row and the year track's segments. Caps, level badges and the avatar use -1.5px to -2px; the inventory, highlights panel, certificate cards and pause menu -3px; the contact plate -4px. Pressing a key moves it down 1.5px and removes the lip.
- **Paper** (`filter: drop-shadow(0 8px 10px rgb(0 0 0 / 0.22))`): a certificate image inside its frame, the paper standing off the card.
- **Overlay** (`0 30px 70px -26px rgb(0 0 0 / 0.6)` on the toast; `0 10px 16px -10px rgb(0 0 0 / 0.45)` with the lip on the minimap; `0 14px 30px -14px rgb(0 0 0 / 0.7)` on the film chip): things that float above the page.
- **Header** (86% ground with a 12px backdrop blur and a rule underneath): the HUD over scrolling content.

### Named Rules
**The Lip, Not the Lift Rule.** Controls and panels show depth by a pressed lip, never by a drop shadow. A panel with a thin border and a wide soft shadow is not part of this world.

## Shapes

The page uses six radii: 5px caps and badges ({rounded.cap}), 8px small keys, class chips and counts ({rounded.small}), 10px keys, menu rows and track segments ({rounded.key}), 12px large keys, skill slots and the film chip ({rounded.key-large}), 16px plates, panels, cards, the board and the toast ({rounded.panel}), and 22px for the contact plate ({rounded.plate}). Pips and the status dot are round ({rounded.dot}).

The board, the stage glyphs and the podium share one isometric projection (yaw 38°, pitch 35°). Their edges are 1px, solid when explored and dashed 3 on 3 when not. The selection cursor is a small right-pointing triangle cut with a clip-path; it marks the current row of the pause menu.

## Components

### Key-caps (buttons)
- **Shape:** 10px corners ({rounded.key}), 2.5rem tall (2.875rem large, 2.1rem small), with a 1px outline border and the lip at the foot.
- **Default:** key face, ink text, Geist 500 at 14px. Hover firms the border to decor gray. Active presses the key down 1.5px and flattens the lip.
- **Primary:** filled ink with ground-coloured text and no lip; one per view at most (Email Kim, Send an email, Watch the trailer).
- **Quiet:** no border or face until hover, in text gray (Resume in the header, Source).
- **Icon:** square, 2.5rem (2.875rem in the hero, 2.1rem small), with an authored SVG icon.
- A running time or count rides inside the key in mono at 70% opacity ("Watch the trailer 0:57").

### Caps (key legends)
Small printed keys for keyboard hints (Esc, Enter, arrows): key face, 5px corners, a 1.5px lip, Geist Mono 500 at 11.5px in text gray.

### Stage head (signature)
The stage's own block from the board, drawn as an SVG glyph from the same projection with the prop that stands on it, its top filled with ink once the stage is explored (it hops when that first happens). Beside it the stage number in Geist Mono at title size, decor gray, then the title; under them a one-line intro in the lead style; on the right a key-face count ("34 skills", "5 shipped", "3 podiums", "6 collected") whose number is recounted from the page. A rule closes the head. The number earns its place because it is the block's number on the board and in the HUD.

### Board
An SVG drawn by a custom orthographic projection: faces sorted back to front, and only faces turned to the viewer drawn. A base plate with a dot grid; a dotted trail that lights in ink between explored stages; one block per stage, each taller than the last, with its prop. The selected block's top fills with ink; hover lifts a block and greys its top; unexplored blocks are ghosts in dashed outline. Drag turns the board with inertia, double-click resets it, arrow keys choose and Enter travels. A tag above the marker names the stage, and a live region announces it. Behind it a faint grid runs along the board's two axes and fades out away from it.

### Marker
An octahedron with four facet tones lit from upper left. It drops in on load, hops between stages in an arc with squash on landing, spins slowly, bobs, and casts a soft shadow on the block below. Smaller copies stand over the podium's first place and mark "now" on the year track, bobbing. Under reduced motion they hold still.

### Player and tally
The hero's left column: avatar and status line, the name, the roles as class chips (key face, 8px corners, 2px lip), the lead, the actions, and the tally: four ways in (projects shipped, podium finishes, internships and trainings, certificates), each an icon, a mono count and a label, all recounted from the page.

### Year track
A rail for August 2021 to mid-2027 with a key-face segment per school, hatched up to today; a "now" pin set by script; mono years underneath. The schools sit under their own segments. Decorative to assistive tech, since the entries carry the same facts.

### Inventory
One key-face panel with a shelf per kind of skill: the shelf name and a mono count, then slots. A slot is a 12px well in ground colour holding a 26px logo above its name; the logo is grayscale until hover, when it takes its own colour and the slot rises 2px. Systems skills are wide slots with an authored line icon.

### Level
A project: a 16px plate carousel (images contained on a blurred copy of themselves, a tally in mono and small prev/next keys underneath), then the body: the level title with its badge (6-1 to 6-5), the category in label gray, a one-line description, fact rows (label, value) with the build as stack items, and actions. With a fine pointer the plate leans up to 3° toward the pointer with a soft sheen; it stays still for touch, reduced motion and a playing film. Films are slides with a white chip in the poster's bottom-left corner ("Play trailer · 0:57", "Play launch film · 2:54"), the same place for every film, that play where they sit.

### Level trail
On wide screens a dotted path runs from under each project's plate, across the gap, into the next plate: down, across, down, with rounded corners, 15px between dots. Dots fill in ink as they pass 62% of the viewport. Decorative.

### Podium
The three placings as one 3D podium (second, first, third) from the board's projection, numbered on the front faces, the marker over first place. Beside it a legend of key-face rows, each a mono place in a ground well, the award and the event; a row links to its trophy. Pointing at a row lifts its step and fills its top; pointing at a step heats its row, and a step goes to its trophy.

### Highlights
A key-face panel of rows, each an icon in a ground well (podium or medal), the highlight in Geist 500 and its context in label gray, linking to where it is shown.

### Certificate card
A key-face card with a 3px lip: the certificate whole in a gray-50 frame, standing off it with the paper shadow, then title, issuer and a mono year. Hover lifts the card 3px and turns the paper slightly. It opens the viewer.

### Contact plate
The last stage as a plate of its own: 22px corners, a 4px lip, 3rem of padding from 960px (2.25rem from 640px, 1.4rem on phones), the floor grid fading in from its corner, the finish block with its flag, the line, the address at up to 2.25rem, the keys, and the contact rows.

### Navigation
- **HUD:** the stage readout (mono number, Geist name) animates in like a level card on every change, between previous and next icon keys. Ten pips fill as stages are explored, beside the mono count "04/10".
- **Pause menu** (Esc or Menu): a blurred overlay with a 16px key-face panel, the ten stages as rows with the selection cursor, explored state and the current stage marked, and the contact keys, theme key and reset underneath.
- **Minimap:** a small copy of the board that slides in for three seconds at each new stage once the hero is gone, so the marker's hop stays visible.
- **Phone header:** the brand gives way to the current stage's number and short name once the board has scrolled away.

### Chips
Class chips (roles) and stage counts are key-face chips with a lip. Stack items are flat key-face chips without one. Entry tags ("Internship") are outlined only.

## Do's and Don'ts

### Do:
- **Do** give any new section a stage: a block with a prop on the board, its glyph and number in the head, a row in the pause menu, and a count if it holds a collection.
- **Do** alternate sides for anything that repeats as a long list of media and text, and join the items when order matters.
- **Do** make every new button a key-cap from the existing sizes, with at most one primary per view.
- **Do** let the page count itself: every number in the tally and the stage counts comes from the entries on the page.
- **Do** keep mono to numbers, counters, dates, places, legends and level codes.
- **Do** keep colour inside photographs, films and official marks.
- **Do** honour reduced motion: the board, the markers, the tilt, the trail, the readouts and the theme crossfade all fall back to a still page.

### Don't:
- **Don't** set any type larger than the 4.4rem name, in capitals, in an expanded width or in a display face.
- **Don't** leave a stage as a narrow column of small type in an empty width; give it its own picture of the content.
- **Don't** bring in bryllim.com's sidebar rail, pixel display face or halftone dots.
- **Don't** add an accent colour to the interface.
- **Don't** put a small label or kicker above a heading.
- **Don't** give panels a thin border with a wide soft shadow; depth is the lip.
- **Don't** theme the site on Kim's hometown or region; place names appear only as facts.
