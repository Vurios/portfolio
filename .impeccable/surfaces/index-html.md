---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: index.html (single-page portfolio)

Scope: whole site, one scrolling page. Visitor mode: Experience (portfolio) with a Read register — the work and credentials lead, the interface recedes.

Audience and job: recruiters, internship coordinators, hackathon organizers verifying Kim De Guzman's credentials and projects in under two minutes, often on a phone from a resume or LinkedIn link. Action: contact via email/phone or open GitHub/LinkedIn.

Proof/content: real content from TASK.md only — education, five skill groups, three roles, three projects, five certifications, contact links. No images yet; placeholders at final asset paths.

Constraints: plain HTML/CSS/JS, zero build, Vercel static. Visual world: pixel-art mission control shared with the GitHub profile README (Vurios/Vurios), requested by Kim on 2026-11-30 as a whole-site redesign. The earlier bryl-minimal build is kept on the `bryl-design` branch.

## Direction contract

THESIS: A launch site for ideas. The page is mission control for one developer who ships: an idea comes in, gets designed, built and tested, and leaves on a rocket. Refuses the generic dev-portfolio template; the pixel world carries the personality, the copy and the real work carry the proof.

OWN-WORLD: night (default) navy #0b1029 / surface #0f1536 / ink #eef0ff, amber accent #ffc861, mint live #5ef2a6; day paper #f4efe3 / ink #141a3a / burnt orange #b8460f. Departure Mono on an 11px grid (11/22/33/44/55) for display, labels and section heads; Space Grotesk for reading. Frames with eight-step pixel corner brackets, keycap buttons with a hard bottom edge, star dust (night) and paper dots (day) as texture. Two-tone pixel glyphs on every section head, all drawn in code.

STORY: visitor watches the launch line ship one of Kim's real projects, reads the name and roles, scans numbered sections, recognizes the NASA Space Apps win and real projects, and leaves through the email keycap ("send it down the line").

FIRST VIEWPORT: fixed sidebar nav (>=1024px) with status, Philippine clock and numbered anchors. Hero: fig. 1 launch-site scene across the frame (constellation of shipped work in the sky, stage keys idea / design / build / test / launch, pause key), with the status pill, typed name, typed roles, intro, email keycap, resume keycap and social keys over it. On phones the camera pans along the line. Reduced motion: one complete still picture.

FORM: numbered long scroll inside the pixel world. Kuro the cat perches at TEST on a first desktop visit and swats the bug.

FINISH: unreviewed and undocumented is unfinished.
