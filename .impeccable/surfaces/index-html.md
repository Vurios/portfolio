---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: index.html (single-page portfolio)

Scope: whole site, one scrolling page. Visitor mode: Experience (portfolio) with a Read register: the work and credentials lead; the play layer invites exploring and never blocks reading.

Audience and job: recruiters, internship coordinators, hackathon organizers verifying Kim De Guzman's credentials and projects in under two minutes, often on a phone from a resume or LinkedIn link. Action: contact by email, or open GitHub/LinkedIn.

Proof/content: real content only: education, skills, three internships/trainings, two organizations, five projects with screenshots, the Pieces of Home trailer (0:57) and the DevTayo launch film (2:54), three awards, six certificates, contact links.

Constraints: plain HTML/CSS/JS, zero build, Vercel static. Monochrome colorway pinned by the user (same gray ramp, dark default, light theme). Minimal type like Bryl Lim's portfolio (user ruling, 2026-11-29: the gallery's type was "too much"): small Geist and Geist Mono, no expanded display capitals. Fun and interactive, 2D/3D welcome (same ruling). Not themed on Kim's hometown or region. Kuro the cat stays as is. Do not copy bryllim.com's structure or signature devices (sidebar rail, pixel display font, halftone dots).

## Direction contract

THESIS: the portfolio is played as a quiet level-select: ten stages from Start to Contact, mapped on a 3D board you can turn, a marker that hops to wherever you are, and stages that stay explored. Refuses the static developer-portfolio scroll and the gallery wall it replaces.

OWN-WORLD: monochrome game UI on the incumbent ramp (#0c0c0f night, #f0f0ed day; ink #f4f4f5 / #0a0a0a). Isometric blocks with fine edges on a base plate; unexplored blocks in dashed outline; the selected block's top filled with ink. Key-cap controls with a pressed lip, printed key legends, a selection-cursor triangle on menu rows, a pause menu. Geist for text, Geist Mono for numbers, counters and keys. Radii 5 to 16px.

STORY: the visitor meets Kim's name and the board, sees ten stages and where the work sits, clicks or keys to a stage (or simply scrolls), watches the marker hop and stages light up, plays the two films in Projects, reads honours and certificates, and ends at Contact with the email one key away.

FIRST VIEWPORT: thin HUD header: brand tile and name left; current-stage readout between previous/next keys in the centre; explored meter (ten pips), resume, day/night key and Menu (Esc) right. Left column: avatar beside the name at about 2.25rem, roles in mono, a three-line lead, Email Kim as the primary key and View resume, status and socials. Right column, larger: the board with the marker over 00 Start and its tag, a one-line hint with key legends beneath.

FORM: game level-select (stage select), position 3 on the ordered list, assigned by roll, chosen unattended because the user delegated every choice ("u are free to do anything"); seed key 00220b37. Raises: Posada broadside (density: facts as tight mono-labelled rows), CD-ROM console (control travel: every button is a key that depresses), variable-font specimen (live readout: HUD stage and explored count), seven-segment display (ghost states designed: unexplored blocks in dashed outline), Versailles (one axis: Start to Contact in order), Jacquard (traceability: every block links to its section, every level to its real stack). Signature interaction: the board (turn, hover, click, arrow keys) and the marker hop; secondary: pause menu on Esc, a minimap that flashes in at each new stage, explored progress kept between visits.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
