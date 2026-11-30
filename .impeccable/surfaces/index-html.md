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

Constraints: plain HTML/CSS/JS, zero build, Vercel static. Visual world: Kim TV, a pixel broadcast, kept distinct from Kim's GitHub profile (requested 2026-11-30). The bryl-minimal build is kept on the `bryl-design` branch.

## Direction contract

THESIS: Kim TV. The developer is the show: channel 01 is Kim, live, and every other channel is something he shipped. Playful in the set and the motion, plain and readable in the content.

OWN-WORLD: night (default) plum-black #110e16 / surface #1a1621 / ink #f7f2eb, ON AIR red #ff644f, teal #5cdbc4, yellow #ffd452; day studio grey #e9ebef / white surfaces / ink #15121b / red #d43824 / teal #0a8070. Jersey 10 (10px grid) for titles, Silkscreen (8px grid) for on-screen labels and keys, Atkinson Hyperlegible Next for reading, Atkinson Hyperlegible Mono for labels. Square corners, 2px outlines, hard offset shadows, label tabs on frame edges, colour-bar rules, faint scanlines at night.

STORY: visitor meets Kim's face on the set, reads the name and roles, flips through his projects on the remote (or watches it surf), recognises the NASA Space Apps win, and leaves through the email key ("Your project could be channel 07").

FIRST VIEWPORT: fixed sidebar nav (>=1024px) with the ON AIR status, Philippine clock and numbered anchors. Hero: text left (ON AIR pill, typed name, typed roles, intro, email and resume keys, socials), the red set right with its guide and remote; on narrow screens the set comes first. Kuro sits on the set.

FORM: numbered long scroll; project cards carry their channel and a "watch on kim tv" key back to the set.

FINISH: unreviewed and undocumented is unfinished.
