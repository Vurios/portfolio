# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML, CSS, and JavaScript. No framework, no bundler, no npm install required to run. Deploy target is Vercel as a zero-config static site; source is pushed to GitHub. `.vercelignore` limits the deploy to index.html, resume.pdf, css/, js/ and assets/.

## Users

Primary: recruiters, hiring managers, internship coordinators, and hackathon/competition organizers evaluating Adrian Kim P. De Guzman ("Kim") for internships, freelance work, or entry-level developer roles. They arrive from a resume, LinkedIn, GitHub, or a shared link, usually on a phone or laptop, and want to verify credentials and see real project work within a minute or two.

Secondary (inferred from brief, not confirmed): classmates, professors, and collaborators who want contact details or a quick look at Kim's projects.

## Product Purpose

A single-page personal portfolio that presents Kim as an Information Technology student and full-stack developer. It exists so that anyone evaluating Kim can see, in one place, who he is, where he studies, what he can build, where he has worked, what he has shipped, and how to reach him. Success is a visitor forming a clear, credible picture of Kim's skills and contacting him via email, phone, GitHub, LinkedIn, or Facebook.

## Positioning

A BSIT student who has already shipped full-stack, AI-integrated civic tech platforms end to end (SARO, ARGUSPH, the Intelligent Library Assistant), placed in regional hackathons, and worked in remote international internships. The distinguishing claim is breadth backed by real, named deliverables: database architecture through mobile and web interfaces, across web, mobile, and civic-tech systems, while still a student in Ligao City, Albay.

## Operating Context

- The site is viewed from resume/LinkedIn links, often on mobile first.
- Content is maintained by Kim directly by editing HTML and dropping image files into pre-wired asset folders; there is no CMS or build step.
- Repository lives on GitHub (github.com/Vurios); hosting is Vercel static deploy.

## Capabilities and Constraints

Sections, in order: Hero (Kim TV), 01 About, 02 Services, 03 Education, 04 Skills, 05 Internships & Trainings, 06 Leadership & Organizations, 07 Projects, 08 Achievements, 09 Certificates, 10 Contact / Footer. Anchor navigation between numbered sections with smooth scroll.

Confirmed requirements: fully responsive from small phones to desktop; semantic HTML with sensible heading hierarchy and keyboard-navigable nav; light/dark theme toggle; fast load with no heavy dependencies beyond fonts; project and certification cards with image slots that fall back to a placeholder when the file is missing; project cards that show every picture as a thumbnail without a click.

Confirmed exclusions: no blog, shop, consulting, collabs, gear, resources, recommendations/testimonials, affiliations, community chat, command-palette search, typing test, or GitHub contribution heatmap. No fake stats, testimonials, or numbers beyond the brief.

Terminology: "Kim" is the preferred short name; full name is Adrian Kim P. De Guzman.

Resume: resume.pdf ships with the site; its sources and the photo version stay in the gitignored private/ folder.

## Brand Commitments

- Visual language: Kim TV, a late-night broadcast in pixels, deliberately different from Kim's GitHub profile (navy mission control). Night (default): plum-black #110e16 studio, warm white ink, ON AIR red #ff644f, teal #5cdbc4; day ("studio lights", Kim's pick on 2026-12-01 after calling the plain white day boring): the same studio with every light on, plain white page and surfaces (no dotted floor: Kim turned it down), ink outlines and ink hard shadows on the panels, yellow gaffer-tape frame tabs, a tinted rail and top bar under the colour bars, plum-leaning greys, ink #15121b, red #d43824. Jersey 10 display, Silkscreen for on-screen labels, Atkinson Hyperlegible Next/Mono to read. Square pixel corners, hard shadows, colour-bar rules. The hero is a pixel TV: channel 01 is Kim at the anchor desk of a late-night show (the city at night in the window, ON AIR sign, a monitor with code and a small trophy on the desk), channels 02 to 06 are the projects (js/pixel.js, tools/tv-frames.py), and Contact ends on channel 07. The project cards open on the same title cards at full size (tools/covers.py); the library system's says Bicol University in full, never BU. Requested by Kim on 2026-11-30; the monochrome first design, its `bryl-design` branch and its design skill were removed the same day.
- NASA Space Apps: visible and proud (About trophy card, Pieces of Home awards, Achievements) but never the headline; the TV shows no award. Kim's call, 2026-11-30.
- Services: four plain cards that light up on hover but are not links; Kim did not want a click to open an email (2026-11-30). The email lives in the services footer line and in Contact.
- Voice: first-person, friendly but professional. Display name "Adrian Kim P. De Guzman".

## Evidence on Hand

All content is real and supplied by Kim: education, skills, internships and trainings, the five projects with their stacks, films and screenshots, awards, certificates, and contact/social links.

Still absent, must not be fabricated: the two Cisco certificate scans (`assets/images/certificates/`). Their cards keep the placeholder until Kim drops the files in.

## Product Principles

1. Credibility over flourish: every claim on the page traces to a real credential, project, or role in the brief.
2. One page, one scroll: everything a recruiter needs is reachable by anchor without leaving the page.
3. Zero-maintenance publishing: editing HTML and dropping images is the whole workflow; nothing requires a build.
4. Mobile is the first viewport, not an afterthought.
5. Content-ready before assets: placeholders point at final paths so images land with no markup changes.

## Accessibility & Inclusion

Semantic landmarks, keyboard-navigable navigation, alt text on every image slot, readable contrast in both themes, and `prefers-reduced-motion` honored (all from the brief and the bound design skill). No additional standard was specified.
