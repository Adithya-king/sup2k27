# Mobile performance and event accuracy audit

Base: `9446d22647d0fd9a7b09f813ccc8e0fb677a3213` (`likki-2556/sup2k27/main`). Measurements: 28 December 2026. Branch: `fix/mobile-performance-and-event-accuracy`. Manual review only: do not merge or deploy automatically.

## Changes implemented

- AI Hackathon now consistently says 3 hours in the live catalogue, engineering dialog and registration event context. Keep 20 February and Lab 4; remove the contradictory 10:00 AM-4:30 PM block. Start time, detailed rounds and eligibility require organiser confirmation. The user's explicit 3-hour correction is the authority for this change.
- Home and registration state one day: Rs.300/up to 3 events; two days: Rs.500/up to 5 events. Eligibility and team restrictions still apply. Removed the misleading every-event promise.
- Mobile picture source avoids downloading the hidden 562,160-byte logo during the intro, then uses the existing 275,304-byte 620px image on entry. Desktop source selection, image bytes, CSS, layout and animation code remain unchanged. No new rasterisation or dragon changes.
- Correct singular event-group labels. Brochure page accurately labels the existing PDF as a planning preview and points readers to Events.
- Proposed Apache configuration: one-year immutable caching for content-hashed static filenames, one-week caching for unversioned images/fonts/models/PDF/audio, HTML revalidation, guarded gzip for text. Security headers and SPA rewrite remain unchanged.

## Verified tests and limits

- `npm ci --ignore-scripts`: succeeded. `npm run lint`, `npx tsc -b`, `npm run build`, `npm run security:check`, `npm audit --audit-level=high`: passed; dependency audit reported zero vulnerabilities.
- `node --experimental-strip-types --test scripts/*.test.mjs`: 91 passed, 0 failed (87 existing + 4 regression tests). Windows CRLF checkout changes the historical torii SVG hash: the asset test was run using exact Git blob bytes, then the working copy was restored; no SVG change belongs to this PR.
- Chromium and Playwright WebKit: 13 routes x 320/360/390/430/1440px = 130 route/overflow checks passed. Search, engineering dialog, valid event registration context, removed-event rejection, all five brochure pages/disabled end buttons and all seven support categories exercised. Local static route shells support direct navigation. This is browser emulation, not physical Android Chrome or iPhone Safari testing.
- Chromium matrix had no page exceptions or failed first-party HTTP responses. WebKit completed functional assertions but reported intermittent access-control errors from the external Firestore visitor counter during repeated page navigation. A separate three-route baseline/candidate probe did not reproduce them. Do not describe WebKit console coverage as error-free or claim the counter verified in Safari. No counter/security configuration changed here.
- Low-end hints (2GB/2 cores) selected Lite at 390px, stayed desktop at 1440px, and injected sustained 80ms RAF delays selected static at 390px. Existing unit coverage verifies 30Hz Lite cadence at 30/60/90/120/144Hz, downgrade windows, and exclusion of hidden/offstage periods. These are simulated conditions, not device FPS guarantees.
- Desktop 1440px, DPR2: before/after decoded logo crop pixels are identical and both request the original logo. Mobile 390px before requests the large logo behind intro; after makes no logo network request until entry, then requests 620px. Inspected rendered intro, mobile logo and Hackathon dialog screenshots.
- All five original GLBs match base bytes (hashes below). Texture/geometry/rig/lighting/fire/render-quality code untouched. Brochure PDF and five preview images untouched.
- Existing Three.js chunk-size warning remains. No payment, registration or hosting operation was submitted.

## Comparable Lighthouse measurements

Lighthouse 13.7.0, local headless Chrome 159 on Windows, fresh profiles, sequential runs against baseline/candidate production builds on the same local gzip server. Initial intro only, without pressing Enter. Mobile uses simulated 4x CPU/150ms RTT/1638.4Kbps; desktop uses the actual Lighthouse desktop preset. One run per version/preset: results vary and are not production benchmarks. Static preview does not execute `.htaccess`.

| Metric | Before | After |
| --- | ---: | ---: |
| Mobile performance | 90 | 91 |
| Mobile LCP | 3604ms | 3531ms |
| Mobile total blocking time | 95ms | 8ms |
| Desktop performance | 100 | 100 |
| Desktop LCP | 731ms | 730ms |
| Accessibility / Best Practices / SEO (both presets) | 100/100/100 | 100/100/100 |
| Mobile estimated cache savings (local preview) | 934KiB | 385KiB |
| Mobile estimated unused JS | 46KiB | 46KiB |
| Mobile estimated render-blocking savings | 150ms | 150ms |

**The mobile 95 target is not achieved.** Cache directives still require manual Apache staging/verification. Unused framework/animation code and render-blocking CSS remain; aggressive shared bundle/CSS/animation changes would exceed the mobile-only preservation boundary. No desktop visual tradeoff was used to inflate scores. Earlier uncompressed/contended exploratory measurements were inconsistent and are not directly comparable with this gzip pair. An exploratory desktop formFactor run retained mobile throttling and is not a desktop-preset result.

Raw reports and PNG evidence remain in the local audit worktree (`audit/mobile-event-accuracy/`) and its parent (`gzip-{before,after}-mobile.json`, `desktop-preset-{before,after}.json`). No claim that localhost measurements reproduce the supplied production scores.

## Registration and event-data review

Both branded QR images decoded independently with ZXing-C++ and matched the unchanged buttons. GET requests returned HTTP 200 at the same URLs; no registrations or payments submitted:

- One day: https://vrsec.campx.in/sahe/events/public/register/b-HCbDtPbE
- Two days: https://vrsec.campx.in/sahe/events/public/register/c-xjQ0g6TR

All 58 current catalogue links resolve to valid registration context in existing automated tests; browser checked Data Detective and rejection of the removed `e-revive` link. Removed/mismatched/numeric legacy event identifiers are rejected. Event context remains on the website; the external CampX pages use pass-level URLs, so downstream event selection/payment behaviour is not verified.

Crosschecked the accessible ECE 09.12.2026 DOCX, EEE Events & timing PDF, EIE 07.12.2026 PDF, Arts & Commerce DOCX, SOM DOCX and CSE table DOCX against their current entries. No new authoritative complete-catalogue source or AI start time was available. CSE file says planning proposal; the user's prior approval treats it as final. Brain Bid remains 1-2 members as explicitly resolved by the user. Retain current complete-catalogue entries where older sheets differ; do not overwrite later entries with an older departmental list. The repository's `EVENT_DATA_SOURCES.md` predates its newer 58-entry catalogue and is not a current completeness certificate.

**CE-105 Auto CAD and Think Create Win schedules and venues are unchanged as explicitly instructed.**

Gaps below identify unavailable fields or explicitly provisional detailed rules; populated short rules may still need departmental elaboration. Prize pools are also unconfirmed throughout. Missing information was preserved, never invented.

| Event ID | Event | Confirmation needed |
| --- | --- | --- |
| robo-war | Robo War | schedule, venue |
| pitchcraft | PitchCraft | teamSize, detailed rules |
| ai-1 | Hackathon | schedule, eligibility, detailed rules |
| ai-2 | Data Detective | eligibility, detailed rules |
| ai-3 | AI Escape Room | eligibility, detailed rules |
| ai-4 | Mind Behind the Prompt | eligibility, detailed rules |
| ai-5 | Data Heist | eligibility, detailed rules |
| ce-1 | Bridge It | teamSize, detailed rules |
| ce-2 | Seismic Table | teamSize, detailed rules |
| ce-3 | Auto CAD | teamSize, detailed rules |
| ce-4 | Civil Quest | teamSize, detailed rules |
| cse-1 | Rapid ML | schedule, venue |
| cse-2 | Monopoly | schedule, venue |
| cse-3 | Code Quest | schedule, venue |
| cse-4 | Website Revamp | schedule, venue |
| cse-5 | AI Advertisement Development | schedule, venue |
| cse-6 | IPL Auction | schedule, venue |
| cse-7 | Whisper Challenge | schedule, venue |
| cse-8 | Cyber Mystery | schedule, venue |
| cse-9 | Supragna 2K27 Shoot | schedule, venue |
| cse-10 | Treasure Hunt | schedule, venue |
| eee-1 | Circuit Warriors | teamSize |
| eee-2 | IoT Race to Innovation | teamSize |
| eee-3 | The Mystery Quest | teamSize |
| eie-1 | Circuitrix | teamSize, detailed rules |
| eie-2 | Reverse X | teamSize, detailed rules |
| eie-3 | Tech Rush | teamSize, detailed rules |
| eie-4 | Reel Roulette | teamSize, detailed rules |
| me-1 | Technical Quiz | schedule, venue |
| me-2 | 2D Drafting (AutoCAD) | schedule, venue |
| me-3 | Screw It | schedule, venue |
| me-4 | JAM (Just A Minute) | schedule, venue |
| me-5 | Lathe War | schedule, venue |
| mca-ai-video-innovation | AI Video Innovation Challenge | eligibility, teamSize, detailed rules |
| mca-2 | Debug Quest | teamSize, detailed rules |
| mca-1 | Medhax | teamSize, detailed rules |
| bsc-1 | Statistical Analytics Challenge | eligibility |
| bsc-2 | Algorithmic Reasoning Clash | eligibility |
| bsc-3 | Quantum & Computational Science Conclave | eligibility |
| mba-1 | Corporate Chanakya | detailed rules |
| mba-2 | What’s Your Worth | detailed rules |
| mba-3 | Market Mania | detailed rules |
| mba-4 | Next-Gen Manager | detailed rules |
| mba-5 | University Premier League (IPL Auction) | detailed rules |
| mba-6 | Chitralahari | detailed rules |
| ac-1 | Pictionary | teamSize, detailed rules |
| ac-2 | Think Create Win | teamSize, detailed rules |
| ac-3 | The Missing File | teamSize, detailed rules |
| law-1 | National Moot Court Competition | eligibility |
| law-2 | Crime Scene Investigation (CSI) | eligibility |
| law-3 | Client Counseling & Arbitration | eligibility |
| law-4 | Constitutional Law Conclave | eligibility |

## Brochure blocker

Audited both copies of `Supragna2K27_Brochure.pdf` and all five preview pages. The PDF is a planning brochure: page 1 campus TBA/50+ count; page 2 says 24-hour hackathons; page 3 advertises CodeGenesis/24h and older school events; pages 4-5 contain older conditions/committee information. It is not the current 58-event catalogue. Both PDFs have five pages; pagination works.

No original editable brochure design source exists in the repository or supplied accessible attachments. A visually faithful update with verified schedule/contact/fee content cannot be completed from these flattened outputs and incomplete facts. Provide the editable source (e.g. Canva/InDesign/PowerPoint) plus organiser-approved missing facts to rebuild PDF and previews together. This PR only removes the page's misleading claim that the PDF contains every current detail. The old PDF/preview content, including 24h wording, remains a documented release blocker. Legacy unused `src/utils/supragna2k27Data.ts` also retains the old CodeGenesis description; the active App/catalogue does not import that legacy page.

## Hosting administrator actions (manual)

1. Stage `dist/.htaccess` on the existing Apache/cPanel host; validate Apache syntax and existing rewrite/security behaviour before any production deployment. Confirm `mod_headers`, `mod_deflate` and `mod_filter` support and allowed overrides. This environment has no Apache staging server, so syntax/runtime activation is not claimed.
2. Verify a content-hashed JS/CSS response has `Cache-Control: public, max-age=31536000, immutable`, an unversioned image has one week, and `/` plus direct HTML route shells revalidate. Purge any host/CDN cache when replacing unversioned files; hash or rename assets for immediate invalidation.
3. Request text with `Accept-Encoding: gzip, br`; check `Content-Encoding` and `Vary: Accept-Encoding`. Existing images/PDF/GLB/audio are excluded from the new gzip list. If cPanel already compresses responses, avoid redundant host-level filters. Brotli needs server/module support; this change does not enable it or precompress files.
4. HTTP/2 needs server support (Apache mod_http2 or the installed equivalent), compatible TLS/ALPN and administrator virtual-host configuration. HTTP/3 needs a supporting server/proxy, QUIC/UDP443, TLS1.3 and Alt-Svc where appropriate. Neither can be enabled by frontend JavaScript or this .htaccess patch. Ask the hosting administrator to confirm protocol negotiation in browser network tools.
5. Re-run production Lighthouse and direct-route/mobile smoke checks after a separately approved deployment. Local route-shell tests do not prove Apache routing. Read-only production probes returned HTTP errors for HTML routes while image requests succeeded without Cache-Control/compression headers; investigate host/WAF access before asserting live fixes.

No DNS, hosting account, Apache server, official-domain files or GitHub Pages deployment was changed. Existing canonical-origin literals also need separate owner review; automated SEO scores alone do not establish canonical correctness. Leave this PR open for manual review.

## Dragon asset preservation (SHA-256)

All hashes below equal the base commit's bytes.

| File | SHA-256 |
| --- | --- |
| crimson-flight.glb | `eeaaa990e65f8c7337220dd83ae2379a2654cdb14a2f9608101f4e056e17dcf5` |
| dragon.glb | `2c6864da2539842c582652971696adf41feeeb92c0e417e28b07c1031f529648` |
| red-chinese-dragon.glb | `f4f7bd3aa4f2718ef37c211962ebff4e07ee59a718631b81a3a54d4a1b612839` |
| ryu-original.glb | `0e30b128ff69d4e5c51c673a4e94900fc945d5b0b9b74928295f9b295efadf3e` |
| ryu-rigged.glb | `e6d7f5c1f85390bc32cda071eda9485a3416623692163cd3c27c990d49051790` |
