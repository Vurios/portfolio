---
name: "Adrian Kim P. De Guzman — The Collection"
description: "A one-page portfolio hung as a catalogued collection: gallery wall ground, matted plates, framed papers, tombstone labels, monochrome."
colors:
  wall-down: "#0c0c0f"
  ink-down: "#f4f4f5"
  mat-down: "#1a1a1e"
  frame-down: "#4a4a52"
  opening-down: "#121215"
  rule-down: "#2a2a30"
  hairline-down: "#3a3a42"
  muted-down: "#a0a0a8"
  body-down: "#b8b8be"
  wall-up: "#f0f0ed"
  ink-up: "#0a0a0a"
  mat-up: "#fafaf8"
  frame-up: "#18181a"
  opening-up: "#e2e2de"
  rule-up: "#d7d7d3"
  hairline-up: "#c4c4c0"
  muted-up: "#5e5e5e"
  body-up: "#444444"
typography:
  display:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.35rem, 9.6vw, 6rem)"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "-0.02em"
  room-title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.9rem, 4.6vw, 3.6rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.015em"
  object-title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.5rem, 2.6vw, 2.1rem)"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.015em"
  wall-text:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.05rem, 1.5vw, 1.2rem)"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "normal"
  body:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.08em"
  caption:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "normal"
  button:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "normal"
rounded:
  square: "0px"
  cut: "2px"
  dot: "999px"
spacing:
  gutter: "clamp(1.15rem, 4vw, 3rem)"
  room: "clamp(4.5rem, 10vw, 8rem)"
  room-head: "clamp(2.25rem, 4.5vw, 3.75rem)"
  object: "clamp(4.5rem, 9vw, 7.5rem)"
  mat: "clamp(0.6rem, 2.2vw, 1.6rem)"
  header: "3.75rem"
components:
  button-primary:
    backgroundColor: "{colors.ink-down}"
    textColor: "{colors.wall-down}"
    rounded: "{rounded.cut}"
    padding: "0.55rem 1rem"
    height: "2.5rem"
    typography: "{typography.button}"
  button-primary-hover:
    backgroundColor: "#dedee2"
    textColor: "{colors.wall-down}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink-down}"
    rounded: "{rounded.cut}"
    padding: "0.55rem 1rem"
    height: "2.5rem"
    typography: "{typography.button}"
  plate-mat:
    backgroundColor: "{colors.mat-down}"
    padding: "{spacing.mat}"
    rounded: "{rounded.square}"
  paper-frame:
    backgroundColor: "{colors.mat-down}"
    padding: "7%"
    rounded: "{rounded.square}"
  film-chip:
    backgroundColor: "rgba(10, 10, 10, 0.84)"
    textColor: "#ffffff"
    rounded: "{rounded.square}"
    padding: "0.3rem 0.95rem 0.3rem 0.3rem"
  header:
    backgroundColor: "rgba(12, 12, 15, 0.94)"
    height: "{spacing.header}"
---

# Design System: Adrian Kim P. De Guzman — The Collection

## Overview

**Creative North Star: "The Collection"**

The site is Kim's work hung as a catalogued collection. A visitor arrives at an entrance wall where Kim's name is set as an exhibition title, walks a numbered sequence of rooms with a floor-plan guide that marks where they are, and meets every project, honour and certificate as an object on the wall: a matted plate, a plain-spoken tombstone label beside it, a catalogue number at its foot. It refuses the developer-portfolio card grid and the sidebar-rail template the site used to wear.

The palette is the gallery itself. Dark is the default and reads as the wall after hours, lights down, each plate under a faint track-light pool. Light is the same room with the lights up, where mats turn white and cast soft shadows. Nothing on the interface carries colour; colour appears only inside photographs, films and official marks.

One family, Archivo, does every job. Its expanded widths in heavy capitals are the signage voice (the name, room titles, placings); its normal width carries labels and reading text. There is no monospace and no pixel face anywhere.

**Key Characteristics:**
- Exhibition-title entrance: the name in expanded capitals, a portrait matted and labelled like an artist plate.
- A floor plan of ten spaces in the header, with a you-are-here marker that glides as you scroll.
- Matted plates with a call-out bar (leader line, tally, caption, arrows) for every gallery and film.
- Tombstone labels with one anatomy everywhere: name, subtitle, facts, text, catalogue line.
- A salon-hung certificate wall with a numbered key, linked both ways.
- Square cuts: 0 to 2px corners on every button, mat and frame.

## Colors

Monochrome in both lighting states, one gray ramp per state, no accent.

### Primary
- **Ink** (lights down {colors.ink-down}, lights up {colors.ink-up}): titles, primary buttons (filled), the active room on the floor plan, catalogue numbers.

### Neutral
- **Gallery Wall** ({colors.wall-down} / {colors.wall-up}): the page ground. Never pure black or pure white.
- **Mat Board** ({colors.mat-down} / {colors.mat-up}): the border around every plate and paper. Lighter than the wall in daylight, a step above it after hours.
- **Moulding** ({colors.frame-down} / {colors.frame-up}): the thin frame around certificates and logos.
- **Opening** ({colors.opening-down} / {colors.opening-up}): what shows inside an empty mat opening, and behind the cut-out portrait.
- **Wall Rule** ({colors.rule-down} / {colors.rule-up}) and **Hairline** ({colors.hairline-down} / {colors.hairline-up}): dividers and button outlines.
- **Label Gray** ({colors.muted-down} / {colors.muted-up}): labels, captions, issuers, dates (5.7:1 or better on the wall).
- **Text Gray** ({colors.body-down} / {colors.body-up}): reading text under titles (8.5:1 or better on the wall).

### Named Rules
**The Colour-in-the-Work Rule.** The interface never carries colour. Photographs, films, the portrait and official brand marks (the skill logos keep their own colours) are the only colour on the page.

**The Lights Rule.** Dark is lights down and is the default; light is lights up. Both states use the same ramp positions; only the lighting effects differ: track-light pools (white at 6 to 7% alpha) after hours, cast shadows in daylight.

## Typography

**Display Font:** Archivo at 112 to 125% width (with Helvetica Neue, Arial)
**Body Font:** Archivo at 100% width
**Label Font:** Archivo at 100% width, uppercase

Archivo is a grotesque in the American gothic lineage with a width axis, so one family supplies wall signage and label text alike.

### Hierarchy
- **Display** (700, 125% width, {typography.display.fontSize}, line-height 0.92, uppercase): the name on the entrance wall only. Never above 6rem.
- **Room Title** (700, 118% width, {typography.room-title.fontSize}, uppercase): one per room, the room number set in the same line at weight 300.
- **Placing** (700, 118% width, clamp(1.6rem, 3vw, 2.4rem), uppercase): honours only ("Grand Champion").
- **Object Title** (700, {typography.object-title.fontSize}): project and organization names on their labels.
- **Wall Text** (400, {typography.wall-text.fontSize}, line-height 1.55, 40 to 68ch): the entrance statement, room introductions, About.
- **Body** (400, 15 to 16px, line-height 1.6 to 1.65, max 62 to 68ch): label text and bullets.
- **Label** (600, 12px, 0.08em tracking, uppercase, tabular figures): fact names, group names, notes.
- **Caption** (400, 13 to 13.5px): plate call-outs, paper captions, the colophon.

### Named Rules
**The Small-Caps Voice Rule.** Labels are Archivo semibold capitals at 12px with 0.08em tracking. Never monospace, never under 11px, never longer than a short phrase.

**The Signage Rule.** A room title is its number (light weight), its name (expanded heavy capitals) and a hairline running to the wall's end, all on one line. Nothing small sits above a heading.

## Layout

One centred column, 78rem wide at most, with fluid gutters ({spacing.gutter}). A fixed 3.75rem header spans every width. Rooms open with {spacing.room} of space above and {spacing.room-head} between the title and the work; objects inside a room are {spacing.object} apart.

- **Entrance:** the name spans the full width; below it the subtitle, roles, wall text and the inquiries desk sit left while the portrait plate stands right (13 to 20rem). Under 640px the plate drops below the name with its label beside it.
- **Objects:** plate left at 1.42 parts, label right at 1 part, from 1000px; stacked below.
- **Honours:** the headline win spans the row (plate and label side by side); the other two pair up from 760px.
- **Salon wall:** from 1000px the six frames hang on a 12-column grid in two rows that meet on a centre line, the key list beside them; below that a two-column grid with the key underneath.
- **Breakpoints:** 480 (short name in header), 640 (room sign, entrance split), 720 to 860 (two-column groups), 1000 (floor plan, object rows, salon).

## Elevation & Depth

Depth is hanging, not floating. Mats and frames sit on the wall with a contact shadow and a soft drop; nothing else is raised.

### Shadow Vocabulary
- **Hang** (`0 1px 1px rgb(0 0 0 / 0.06), 0 14px 28px -14px rgb(0 0 0 / 0.28)` daylight; `0 1px 1px rgb(0 0 0 / 0.5), 0 18px 36px -16px rgb(0 0 0 / 0.85)` after hours): every mat and frame at rest.
- **Hang, lifted** (`0 22px 40px -18px` daylight; `0 26px 48px -18px` after hours, same contact layer): a plate under the pointer, raised 2px.
- **Track-light pool**: a radial white wash at 6% (plates) or 7% (entrance) alpha behind and above the work, after hours only.

### Named Rules
**The One Wall Rule.** Objects hang on the ground itself. No card shells, no boxed containers, no border-plus-wide-shadow panels; a mat or a frame is the only container.

## Shapes

Square cut. Buttons, the guide button and plate arrows take a 2px corner ({rounded.cut}); mats, frames, the film chip and its play block are square ({rounded.square}). The only round shape is the status dot ({rounded.dot}). A mat's opening carries a 1px light line where the bevel was cut; frames are a 3px moulding (2px on logos).

## Components

### Buttons
- **Primary** (filled ink, wall-coloured text, 600 weight, 2.5rem tall, 3rem for the large size): one per object at most, for its main action (email, watch the film).
- **Outline** (transparent, hairline border, ink text): secondary actions (view resume, play the game, visit DevTayo). Hover firms the border to ink and adds a 5% ink wash.
- **Quiet** (no border until hover, text gray): tertiary links such as Source.
- A running time rides inside the label at 70% opacity ("Watch the trailer 0:57").

### Tombstone Label
The ruler for every object: object title, subtitle, a fact list (Made for, Team or Role or Context, Built with, Honours) as label-and-value rows on a 7.25rem column, the label text, actions, and a catalogue line under a hairline (type of work, then the catalogue number, P- for projects, H- for honours).

### Plate
A mat ({spacing.mat} padding) holding the opening at one ratio per room (16:10 projects, 4:3 honours). Images are never cropped: a contained image floats on a blurred, dimmed copy of itself. Under the mat, the call-out bar: a leader line hooks from the mat to the slide tally ("03 / 08"), the caption, and square prev/next arrows. Selecting the opening enlarges it in the viewer; the wall recedes (scale 0.985, dimmed) behind it.

### Film
A film is a plate slide: the poster whole, a square-cornered chip in the corner (white play block plus "Play trailer · 0:57") and the whole opening as the button. It plays where it hangs, with captions when tracks exist; moving to another slide pauses it.

### Navigation
- **Floor plan** (header, from 1000px): ten rooms drawn at 1px, the current room filled ink, a hollow you-are-here marker that glides between rooms (700ms), a tooltip naming the room under the pointer.
- **Room sign** (header centre, from 640px): the current room's number and name.
- **Guide** (under 1000px): a button that wears the small plan; it opens a full-screen guide with the large plan (numbers in each room's corner) and the room list.
- **Lights**: a drawn wall-switch icon whose rocker shows the current state, labelled "Lights".

### Salon Wall
Six framed certificates at varied sizes, numbered on the wall, with a key list. Pointing at a frame or its key entry dims everything else to 30% and lifts the pair; a key entry also opens its certificate.

## Do's and Don'ts

### Do:
- **Do** hang any new project as a plate with a call-out bar and a tombstone label, with the next catalogue number.
- **Do** keep colour inside photographs, films and official marks.
- **Do** set room titles as number, name and rule on one line.
- **Do** keep the entrance name at 6rem or less and in expanded capitals.
- **Do** honour reduced motion: the entrance, plate settling and theme transition all fall back to a static page.

### Don't:
- **Don't** bring back the sidebar rail, the pixel display face, monospace micro-labels, halftone dots or soft rounded cards: that was the borrowed look this world replaced.
- **Don't** add an accent colour to the interface.
- **Don't** put a small label or kicker above a heading.
- **Don't** wrap objects in cards or pills; a mat or a frame is the only container.
- **Don't** theme the site on Kim's hometown or region; place names appear only as facts.
