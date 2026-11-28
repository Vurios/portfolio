---
name: "Adrian Kim P. De Guzman — Stage select"
description: "A one-page portfolio played as a quiet, monochrome level-select: ten stages from Start to Contact on a 3D board you can turn, key-cap controls, minimal Geist type."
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
    fontSize: "clamp(1.65rem, 2.8vw, 2.25rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  stage-title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.35rem, 2.2vw, 1.75rem)"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  level-title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 1.8vw, 1.5rem)"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  entry-title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  reading:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.72
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.65
  button:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.2
  readout:
    fontFamily: "Geist Mono, ui-monospace, Menlo, Consolas, monospace"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.4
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
  dot: "999px"
spacing:
  gutter: "clamp(1.15rem, 4vw, 2.5rem)"
  page: "72rem"
  header: "3.5rem"
  stage: "clamp(5.5rem, 11vw, 8.5rem)"
  stage-head: "clamp(2rem, 4vw, 3rem)"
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
  level-badge:
    backgroundColor: "{colors.key-night}"
    textColor: "{colors.ink-night}"
    rounded: "{rounded.cap}"
    padding: "0.12rem 0.4rem"
    typography: "{typography.readout}"
  skill-slot:
    backgroundColor: "{colors.key-night}"
    textColor: "{colors.ink-night}"
    rounded: "{rounded.key}"
    padding: "0.42rem 0.7rem"
  menu-panel:
    backgroundColor: "{colors.key-night}"
    textColor: "{colors.ink-night}"
    rounded: "{rounded.panel}"
    padding: "1.1rem"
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

The portfolio plays like the level-select screen of a quiet monochrome game. Ten stages run from 00 Start to 09 Contact. A 3D board in the hero maps them as blocks climbing a base plate, joined by a dotted trail, and a small octahedron marker hops to whichever stage you are in. Stages you have seen stay explored: their blocks turn from dashed outline to solid, the explored meter counts up, and both persist between visits. Every control is a key-cap that depresses, the menu is a pause screen on Esc, and keyboard legends are printed as small caps. The game layer invites play but never blocks reading; scrolling alone walks every stage.

Type is minimal by Kim's ruling of 2026-11-29: the gallery's heavy expanded capitals were "too much". Geist carries every heading and reading line at modest sizes; the largest type on the page is the name, at 2.25rem at most. Geist Mono speaks only for numbers, counters, dates, key legends and fact labels. Nothing on the interface carries colour.

The world refuses the static developer-portfolio scroll and the gallery wall it replaced. It also keeps clear of bryllim.com's signature devices: the sidebar rail, the pixel display face and halftone dots.

**Key Characteristics:**
- A turnable isometric board (SVG, orthographic, painter-sorted) as the hero's right column, with one block per stage.
- A HUD header: stage readout between previous and next keys, ten explored pips, Resume, day/night and Menu (Esc).
- Key-caps with a pressed lip on every button; printed key legends for keyboard hints.
- Stage heads made of a small block tile, a mono stage number and a Geist title. The tile fills once the stage is explored.
- Level codes (6-1 to 6-5, 7-1 to 7-3) on projects and honours, with mono-labelled fact rows.
- A pause menu, a minimap that flashes in on each new stage, and a completion toast.

## Colors

Monochrome in both themes: one gray ramp per theme, no accent, night as the default.

### Primary
- **Ink** (night {colors.ink-night}, day {colors.ink-day}): headings, the primary key (filled), the selected block's top, the explored trail, the marker's lit facets, the toast.

### Neutral
- **Ground** ({colors.ground-night} / {colors.ground-day}): the page. Never pure black or white.
- **Key Face** ({colors.key-night} / {colors.key-day}): key-caps, caps, level badges, skill slots, the pause menu and minimap panels.
- **Rule** ({colors.rule-night} / {colors.rule-day}): dividers between log entries, badge rows and contact rows; plate borders.
- **Outline** ({colors.outline-night} / {colors.outline-day}): key borders and key lips, panel borders, the board's grid dots.
- **Decor Gray** ({colors.decor-night} / {colors.decor-day}): decoration only. Used for unexplored block edges, ghost numbers and the off trail; never for text that must be read.
- **Label Gray** ({colors.label-night} / {colors.label-day}): stage numbers, fact labels, dates, captions (5.7:1 or better on the ground).
- **Text Gray** ({colors.text-night} / {colors.text-day}): reading text and quiet keys (8.5:1 or better on the ground).
- **Block faces**: three tones per block, chosen by which way the face turns: top ({colors.block-top-night} / {colors.block-top-day}), left ({colors.block-left-night} / {colors.block-left-day}) and right ({colors.block-right-night} / {colors.block-right-day}). Unexplored blocks drop to the ghost pair ({colors.ghost-top-night}, {colors.ghost-side-night} / {colors.ghost-top-day}, {colors.ghost-side-day}). The base plate takes its own pair ({colors.plate-top-night}, {colors.plate-side-night} / {colors.plate-top-day}, {colors.plate-side-day}).

### Named Rules
**The Colour-in-the-Work Rule.** The interface never carries colour. Photographs, films, the portrait and official marks are the only colour on the page. Skill logos rest in grayscale and take their own colours on hover. The film chip and the viewer use literal white and near-black because they sit over imagery, not over the ground.

**The Night Default Rule.** Night is the default theme; day is the same ramp turned over. Tokens are raw RGB channels (`--ink: 244 244 245`) so that any use can apply alpha at the point of use. Board edges are ink at 0.5 alpha by night and 0.78 by day.

## Typography

**Display Font:** Geist (with ui-sans-serif, system-ui)
**Body Font:** Geist
**Label/Mono Font:** Geist Mono (with ui-monospace, Menlo, Consolas)

**Character:** a neutral, precise grotesque paired with its own mono. The mono reads as the game's HUD, the sans as everything a person reads.

### Hierarchy
- **Display** (500, {typography.display.fontSize}, line-height 1.1, -0.035em): Kim's name in the hero, beside the avatar. Nothing on the page is larger.
- **Stage Title** (500, {typography.stage-title.fontSize}, -0.025em): one per stage. The mono stage number sits on the same line in label gray.
- **Level Title** (500, {typography.level-title.fontSize}, -0.02em): project names and honour placings.
- **Entry Title** (500, 17px): education, internship and organization entries, and certificate titles at 15px.
- **Reading** (400, 16px, line-height 1.72, 64ch at most): About, and project subtitles at 16px.
- **Body** (400, 14.5 to 15px, line-height 1.65 to 1.68, 62ch at most): project text, bullets and descriptions.
- **Readout** (Geist Mono 400, 12 to 12.5px, tabular figures): stage numbers, fact labels, dates and places, level codes, the explored count, carousel tallies, running times inside keys.
- **Legend** (Geist Mono 500, 11.5px): the printed caps (Esc, Enter, arrows). The single size under 12px; it lives inside a cap, never loose in a sentence.

### Named Rules
**The Small Voice Rule.** Type stays small and quiet: the display tops out at 2.25rem, titles step down by small ratios, and no heading is set in capitals or expanded widths.

**The Mono Means Measure Rule.** Geist Mono is for numbers, counters, dates, key legends and the labels of fact rows, the things a HUD would show. Roles, sentences, names and buttons are Geist.

## Layout

One centred column, 72rem wide at most, with fluid gutters ({spacing.gutter}) and a fixed 3.5rem header. Each stage opens with {spacing.stage} of space and puts {spacing.stage-head} between its head and its content. The hero fills the first viewport.

- **Hero:** from 960px it splits into two columns, the player on the left (0.92 parts) and the board on the right (1.08 parts). Below 960px the board follows the actions.
- **Log entries** (education, internships): a dates column of 11rem beside the entry from 760px. Internships add an 11rem certificate column from 1000px.
- **Levels** (projects) and the featured honour: the plate on the left (1.22 parts) and the body on the right (1 part) from 960px; stacked below. The other two honours pair up from 960px.
- **Inventory and organizations:** two columns from 860px.
- **Header:** the HUD shows from 900px and the pips from 700px. Below 900px the brand hands its place to the current stage's readout once the board scrolls away. Below 560px the brand shortens to "Kim De Guzman".
- **Minimap:** fixed bottom-left, from 1000px on hover-capable devices only.

## Elevation & Depth

Depth lives in the board and the key lips, not in floating panels. Surfaces sit flat on the ground. A key-cap's lip is an inset line at its foot that disappears when it is pressed. Only overlays (toast, minimap, film chip) cast a shadow.

### Shadow Vocabulary
- **Key lip** (`box-shadow: inset 0 -2px 0 rgb(var(--gray-300))`): every key-cap and skill slot. Caps and level badges use -1.5px; the pause menu panel uses -3px. Pressing a key moves it down 1.5px and removes the lip.
- **Overlay** (`0 30px 70px -26px rgb(0 0 0 / 0.6)` on the toast; `0 10px 16px -10px rgb(0 0 0 / 0.45)` with the lip on the minimap; `0 14px 30px -14px rgb(0 0 0 / 0.7)` on the film chip): things that float above the page.
- **Header** (86% ground with a 12px backdrop blur and a rule underneath): the HUD over scrolling content.

### Named Rules
**The Lip, Not the Lift Rule.** Controls show depth by a pressed lip, never by a drop shadow. A panel with a thin border and a wide soft shadow is not part of this world.

## Shapes

The page uses five radii: 5px caps and badges ({rounded.cap}), 8px small keys ({rounded.small}), 10px keys, slots and menu rows ({rounded.key}), 12px large keys and the film chip ({rounded.key-large}), and 16px plates, panels, the board and the toast ({rounded.panel}). Pips and the status dot are round ({rounded.dot}).

The board's own geometry is isometric. Its blocks have 1px edges, solid when explored and dashed 3 on 3 when not. The selection cursor is a small right-pointing triangle cut with a clip-path. It appears beside menu rows, highlight picks and certificate rows on hover and focus.

## Components

### Key-caps (buttons)
- **Shape:** 10px corners ({rounded.key}), 2.5rem tall (2.875rem large, 2.1rem small), with a 1px outline border and the lip at the foot.
- **Default:** key face, ink text, Geist 500 at 14px. Hover firms the border to decor gray. Active presses the key down 1.5px and flattens the lip.
- **Primary:** filled ink with ground-coloured text and no lip; one per view at most (Email Kim, Send an email, Watch the trailer).
- **Quiet:** no border or face until hover, in text gray (Resume in the header, Source).
- **Icon:** square, 2.5rem (2.1rem small), with a 1rem authored SVG icon.
- A running time or count rides inside the key in mono at 70% opacity ("Watch the trailer 0:57").

### Caps (key legends)
Small printed keys for keyboard hints (Esc, Enter, arrows): key face, 5px corners, a 1.5px lip, Geist Mono 500 at 11.5px in text gray.

### Stage head
A small block tile (the board's cube in three tones, its top filled with ink once explored), the stage number in mono label gray, and the stage title, all on one line. The tile pops when its stage is explored for the first time. The number earns its place because it is the block's number on the board and in the HUD.

### Board (signature)
An SVG drawn by a custom orthographic projection: yaw 38°, pitch 35°, faces sorted back to front, and only faces turned to the viewer drawn. A base plate with a dot grid; a dotted trail that lights in ink between explored stages; one block per stage, each taller than the last, carrying a prop (landing ring, crates, a stack of slabs, a podium, a frame, a flag). The selected block's top fills with ink; hover lifts a block and greys its top; unexplored blocks are ghosts in dashed outline. Drag turns the board with inertia, double-click resets it, arrow keys choose and Enter travels. A tag above the marker names the stage, and a live region announces it.

### Marker
An octahedron with four facet tones lit from upper left. It drops in on load, hops between stages in an arc with squash on landing, spins slowly, bobs, and casts a soft shadow on the block below. Under reduced motion it moves without bob or arc.

### Level
A project or honour: a 16px plate carousel (images contained on a blurred copy of themselves, a tally in mono and small prev/next keys underneath), then the body. The body holds a level title, a level badge with its category in mono, a one-line description, fact rows (mono label, Geist value) and actions. Films are slides with a white chip ("Play trailer · 0:57") that play where they sit.

### Navigation
- **HUD:** the stage readout (mono number, Geist name) animates in like a level card on every change, between previous and next icon keys. Ten pips fill as stages are explored, beside the mono count "04/10".
- **Pause menu** (Esc or Menu): a blurred overlay with a 16px key-face panel, the ten stages as rows with the selection cursor, explored state and the current stage marked, and the contact keys, theme key and reset underneath.
- **Minimap:** a small copy of the board that slides in for three seconds at each new stage once the hero is gone, so the marker's hop stays visible.
- **Phone header:** the brand gives way to the current stage's number and short name once the board has scrolled away.

### Chips and slots
Skill slots are small key-caps (10px corners, 2px lip) holding a 1rem logo that stays grayscale until hover. Entry tags ("Internship") use the level badge's shape.

## Do's and Don'ts

### Do:
- **Do** give any new section a stage: a block on the board, a number, a tile in its head and a row in the pause menu.
- **Do** make every new button a key-cap from the existing sizes, with at most one primary per view.
- **Do** keep mono to numbers, counters, dates, legends and fact labels.
- **Do** keep colour inside photographs, films and official marks.
- **Do** honour reduced motion: the board, the marker, the readouts and the theme crossfade all fall back to a still page.

### Don't:
- **Don't** set any type larger than the 2.25rem name, in capitals, or in an expanded width.
- **Don't** bring in bryllim.com's sidebar rail, pixel display face or halftone dots.
- **Don't** add an accent colour to the interface.
- **Don't** put a small label or kicker above a heading.
- **Don't** give panels a thin border with a wide soft shadow; depth is the lip.
- **Don't** theme the site on Kim's hometown or region; place names appear only as facts.
