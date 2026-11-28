# Portfolio screenshot refresh

## November 29, 2026

- Pieces of Home: frames taken from the team's raw gameplay captures in the game repo (`video/capture/*.mp4`, 1920x1080, recorded from the released game with the GPU). These are the un-subtitled source clips behind the submission videos, so no captions or debug overlay show. Scaled to 1600x900, WebP quality 90. The gallery is 16:9; the 16:10 frame letterboxes it slightly.
- DevTayo: captured from the local dev server against the local Supabase stack with the fictional `example.test` demo seed (signed in as the demo member Mara Santos, and the demo super admin for staff mode). No production data. Desktop at 1440x900, device scale 2, scaled to 1600x1000. The logo slide is the site's own header SVG redrawn on navy `#343b50` with the coral stop from the favicon. The mobile slide uses `scripts/make-phone-slide.mjs` with three 390x844 captures.
- SafeTrack was removed from Projects; its two images moved to `assets/images/_unused/`.
- NASA Space Apps Challenge 2026 award cards: originals in `assets/images/_originals/achievements/nasa-space-apps-2026/`, gallery copies at 1080x1350 WebP. The participant certificate original is `assets/images/_originals/certificates/nasa-space-apps-2026.jpeg`.

## November 8, 2026

- ARGUSPH web UI: captured from the current local `ARGUSPH/admin` source. Auth and data were supplied only in the capture browser with synthetic records; screenshots explicitly say "Demo data / portfolio preview". No production records were changed. Login, overview, map and emergency broadcast were replaced.
- ARGUSPH mobile UI: the user requested English after the Filipino gallery revision. This slide now reuses the archived English captures in `assets/images/_originals/projects/argusph/`: `06-mobile-home.png`, `54187026-4861-4e8a-b468-af74587a243a.jpg` (map), and `eda6636b-6dd4-408c-a942-4f2f434978de.jpg` (Law Chat). These predate the October 25 redesign and are not new build-47 captures. The refined handset frames are retained.
- Library UI: captured from `library_admin - Copy` using its built-in local defense demo, Firebase emulators and demo librarian. Login, book collection, Smart Scan, assistant and collection analysis were replaced; narrative report was added. The orange demo-runner overlay is hidden only in the capture browser at the user's request. Screens remain local demo captures, not production validation. No production library data was changed.
- SARO UI: retained original resident home, hazard form and assistant screens from `assets/images/_originals/projects/saro/`; rebuilt only their handset presentation.
- Both mobile slides use `scripts/make-phone-slide.mjs`, 1600 x 1000, quality 90. Screenshot proportions are preserved. Slim metallic frames, matching inner/outer corner geometry and separated handsets replace the thick black overlapping frames.
- Existing project logo assets are unchanged; logos are not UI screenshots.
