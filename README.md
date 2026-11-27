# Parapet: Day 14, cybersecurity company

A landing page for Parapet, a fictional 24/7 detection and response company for growing businesses. Its pitch is "Attacks don't sleep. Neither do we."

## Design system

- **Colour:** dark ink blocks, a cool paper background and white cards. Signal blue `#2f55ff` is the only accent, and red appears only for a live threat. Every colour is flat, with no gradients anywhere.
- **Type:** Geist, self-hosted. Headings are a single colour: ink on paper, white on dark blocks. Sections have no eyebrow labels, and nothing is italic.
- **Product card:** one component, `.ui`, is used for every interface shot. Each has a label row with a status pill, a value and a detail line.
- **Motif:** the perimeter rings. The logo (concept B) is two open rings around a watcher, and the same rings appear in the hero, the service cards, the coverage map and the exposure check. One generator in `script.js` draws all of them.
- **Rhythm:** sections alternate between rounded dark blocks and paper: the hero is a dark block, coverage is a dark block, and the exposure check is a dark block, with paper sections in between.

## What works

- **How it works:** the three steps are accessible tabs (click, arrow keys or autoplay). They switch the console between the alert list, the live incident and the plain-English report, and the console sidebar follows.
- **Coverage:** the legend lights one ring of the map. Blocked events cycle on the map while it is in view, with the threat stopped at the outer ring.
- **Pricing:** a device slider (10 to 2,000) and a monthly/yearly switch recalculate every plan's bill. Enterprise is suggested from 1,000 devices.
- **Free exposure check:** the form validates the email and website, cleans up the domain, then shows a score and risks derived from the domain name. It is front end only, and nothing is sent.
- **Also:** a demo booking dialog with validation, an emergency dialog, the threat brief sign-up, the mobile menu, a nav pill that follows the section in view and a dynamic footer year.

Motion is subtle and turns off completely under reduced motion. It covers:
- the hero intro and gently bobbing cards, which hold still while the pointer is over the hero picture
- a slow ring spin
- incident steps filling in
- count-ups
- in-view bar and track fills
- service-card ring turns on hover
- the footer wordmark rise

## Run

```
npm start          # http://127.0.0.1:4416
npm run verify     # overflow, hero fit, reduced motion, text/targets, axe, motion, dialog, menu, interactions
npm run icons      # favicon, app icons and og-image from the running page
```

The scripts reuse Playwright from Day-06 when this folder has no `node_modules`.

Photo credits are in `assets/PHOTOS.md`, and the Geist licence is in `assets/fonts/OFL-geist.txt`.
