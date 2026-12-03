---
name: Snappy
description: The Snappy Correspondence Bureau. A photobooth strip, sent in two halves.
colors:
  post: "#f2c6c2"
  post-2: "#eab3ae"
  ink: "#5c1f2b"
  ink-2: "#7a3a44"
  mustard: "#e3b04b"
  air: "#9cc3d5"
  air-2: "#7fb0c7"
  paper: "#fbf3e6"
  paper-2: "#f3e6d0"
  strip-white: "#fffaf2"
  mint: "#bfd8c4"
typography:
  display:
    fontFamily: "Jost, Futura, Century Gothic, sans-serif"
    fontSize: "clamp(34px, 3.9vw, 58px)"
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: "0.04em"
  headline:
    fontFamily: "Jost, Futura, Century Gothic, sans-serif"
    fontSize: "clamp(26px, 3.4vw, 44px)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "0.08em"
  title:
    fontFamily: "Jost, Futura, Century Gothic, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.16em"
  body:
    fontFamily: "Jost, Futura, Century Gothic, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Jost, Futura, Century Gothic, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.2em"
  hand:
    fontFamily: "Caveat, cursive"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.15
rounded:
  none: "0px"
  slot: "2px"
spacing:
  gutter: "16px"
  gutter-wide: "32px"
  section: "96px"
  section-wide: "128px"
  container: "1200px"
components:
  button-plaque:
    backgroundColor: "{colors.mustard}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 36px"
    height: "56px"
  button-plaque-hover:
    backgroundColor: "#ebbd5d"
    textColor: "{colors.ink}"
  button-paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 36px"
    height: "56px"
  button-paper-hover:
    backgroundColor: "#fff8ee"
  text-action:
    textColor: "{colors.ink}"
    padding: "0 8px"
    height: "44px"
  input-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "44px"
    padding: "0 4px"
  chip-film-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    height: "44px"
    padding: "0 12px"
  chip-film:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "44px"
    padding: "0 12px"
  card-paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "6px"
  nav-link:
    textColor: "{colors.ink}"
    height: "44px"
---

# Design System: Snappy

## Overview

**Creative North Star: "The Correspondence Bureau"**

Snappy is run like a tiny, fastidious postal service. Each half of a photobooth strip is posted like a letter, and the strip is the reply that completes it. The whole system speaks the language of a post office counter seen through a symmetric, pastel, deadpan lens: drenched postal pink ground, burgundy ink for every line and letter, mustard stamps, airmail chevrons and letter paper. It evokes a Wes Anderson-like look without borrowing any film's names, logos or signage.

Composition is strict and ceremonial. Everything sits on one centre axis: a symmetric header with a link either side of the wordmark, centred title cards in Futura-style caps between double rules, objects (envelope, booth, strip) dead centre with supporting matter balanced left and right. Density is low; one object holds each view. Perforation is the structural device: perforated rules divide sections, perforated stamp edges cut buttons and frames, rubber postmarks mark what is committed and dashed slots mark what is still pending.

The surface is flat pink paper, and only physical objects (envelopes, the strip, paper notices, the booth cabinet) lift off it with soft, burgundy-tinted drop shadows. Type is all one family (Jost) in two registers: tracked uppercase for the bureau's official voice, sentence-case body for plain explanation. A handwritten face (Caveat) appears only for what a person writes.

**Key Characteristics:**
- One centre axis; symmetric headers, centred title cards, centred hero objects.
- Drenched postal pink ground; burgundy ink for all type and line work.
- Perforation as grid: perforated rules, stamp-edged buttons and frames.
- Committed frames carry a rubber postmark; pending frames are dashed and hatched.
- Square corners everywhere; depth only for physical paper objects.
- Tracked uppercase Jost for official voice; Caveat only for people's own words.

## Colors

A drenched pastel post office: pink ground, burgundy ink, and three supporting stationery colours, each tied to one kind of object.

### Primary
- **Bureau Burgundy** (ink): all type, rules, outlines, the emblem, the selected film chip, the focus ring and the print slot. It is the only text colour.
- **Burgundy Faded** (ink-2): secondary text (body under headings, captions, sublines, the footer). Measured at about 5.4:1 on the pink ground, so it carries body text at AA.

### Secondary
- **Stamp Mustard** (mustard): the primary plaque button, postage stamps, the booth placard, text selection and the inner ring on an active or selected frame. It is a fill behind ink text, never a text colour.

### Tertiary
- **Airmail Blue** (air): the booth cabinet, the emblem's lens and the stamp's tiny booth. **Airmail Blue Deep** (air-2) is the blue band in the airmail chevron border.
- **Wall Mint** (mint): one of the three wall colours in the drawn illustrative portraits only.

### Neutral
- **Postal Pink** (post): the page ground on every surface, the phone action bar, the posting overlay and the browser theme colour.
- **Pink Shadow** (post-2): the scrollbar track.
- **Letter Paper** (paper): envelopes, the regulations notice, forms, note cards, camera-off and notice states, and the paper plaque.
- **Envelope Lining** (paper-2): the envelope back, the open flap and empty frame wells.
- **Strip White** (strip-white): the photo strip itself, slightly brighter than letter paper so the souvenir reads as its own stock.

### Named Rules
**The Ink Only Rule.** Every word on the page is set in burgundy ink (or ink-2), never in mustard, blue or pink. Colour fills sit behind ink; they never carry text.

**The Paper Is For Objects Rule.** Letter paper appears only on things you could hold: envelopes, the strip, forms, notices and notes. The page itself is always postal pink.

## Typography

**Display Font:** Jost (with Futura, Century Gothic, sans-serif)
**Body Font:** Jost (same family)
**Hand Font:** Caveat (with cursive)

**Character:** A geometric Futura-family sans used as a bureau's rubber-stamp lettering in tracked caps and as plain, warm body text in sentence case; Caveat is a person's handwriting, reserved for what people write.

### Hierarchy
- **Display** (600, clamp(34px, 3.9vw, 58px), 0.95, uppercase, 0.04em): the split hero headline either side of the envelope.
- **Headline** (600, clamp(26px, 3.4vw, 44px) for section title cards, up to clamp(28px, 4vw, 52px) for page h1s; 1.04 to 1.1; uppercase, 0.08em): centred title cards above a double rule or perforated rule.
- **Title** (600, 16px, uppercase, 0.16em): timetable entries and in-card headings; the Particulars card heading uses 15px at 0.22em.
- **Body** (400, 17px, 1.55; 16px in lists and definitions): explanations, set in ink-2, measures kept under about 460px. Lining, tabular numerals site-wide.
- **Label** (600, 11 to 13px, uppercase, 0.16em to 0.3em): nav links, field labels, column heads, strip captions, envelope addresses, the wordmark subline. 11px is the floor for any functional text.
- **Hand** (Caveat 700, 22 to 30px, about 1.15): note cards, the handwritten note field and the envelope's "To" line.
- **Wordmark** (Jost 700, 22 to 24px, uppercase, 0.28em) with an 11px subline at 0.24em.

### Named Rules
**The Hand Belongs To People Rule.** Caveat appears only for words a person wrote or addressed (notes, the note field, the envelope's addressee). The bureau never writes by hand.

**The Rubber Stamp Rule.** Anything official (headings, labels, buttons, captions) is uppercase Jost at 600 with wide tracking (0.08em on large headings, 0.14em to 0.3em on small labels). Body text is never uppercase.

## Layout

A single centre axis inside a 1200px container with 16px gutters on phones and 32px from the small breakpoint up. Wide views use a symmetric three-column grid (1fr, auto, 1fr) with the hero object in the auto column: the landing headline splits either side of the envelope, the booth sits between its strip and its particulars, the waiting page puts the note card and the address card either side of the envelope. Below the large breakpoint (1024px) these collapse to one centred column.

Sections breathe at 96px vertical padding, 128px from the medium breakpoint. Long-form content narrows sharply: title cards around 640 to 760px, the timetable 820px, body copy about 440 to 460px. The first viewport fills the small viewport height so the envelope and its plaque land above the fold at 1440x900 and 390x844.

Phones are the base (iPhone 12 to 14, 390x844, checked down to Safari's visible 390x664). On capture and letter views the primary actions move into a fixed bottom bar: postal pink, a 1.5px ink top rule, 12px top padding and bottom padding of max(14px, the safe-area inset). On large screens the bar becomes static under the object. Pages with the bar reserve bottom padding (about 144px) so nothing hides beneath it. Tap targets are at least 44px; form inputs are at least 16px.

### Named Rules
**The Centre Axis Rule.** Every view is symmetric about its vertical centre. Asymmetry is carried only by small, deliberate tilts on postmarks and note cards.

## Elevation & Depth

The page is flat. Depth belongs only to physical stationery, which casts soft, long, burgundy-tinted drop shadows (negative spread, large blur) so objects appear to rest on the pink paper. Structure is drawn with inset ink lines, never with shadow. The only glow in the system is the booth's lamps, which brighten for the flash.

### Shadow Vocabulary
- **Envelope** (`inset 0 0 0 1.5px ink, 0 30px 50px -26px rgb(92 31 43 / 0.55), 0 4px 10px -4px rgb(92 31 43 / 0.25)`): envelopes.
- **Strip** (`0 1px 0 rgb(92 31 43 / 0.08), 0 16px 28px -14px rgb(92 31 43 / 0.5), 0 2px 6px -2px rgb(92 31 43 / 0.25)`): the photo strip.
- **Notice** (`0 24px 40px -28px rgb(92 31 43 / 0.55)`): the regulations notice; forms and address cards use `0 18px 30px -24px rgb(92 31 43 / 0.6)`.
- **Cabinet** (`inset 0 0 0 2px ink, inset 0 3px 0 2px rgb(255 255 255 / 0.35), 0 24px 40px -20px rgb(92 31 43 / 0.45)`): the booth.
- **Lamp flash** (`0 0 40px 14px rgb(255 238 200 / 0.95), 0 0 110px 40px rgb(255 246 225 / 0.7)`): the functional fill-light flash, about 50ms.

### Named Rules
**The Paper Rests Rule.** Only objects you could hold cast a shadow, and it always falls straight down, soft and burgundy-tinted. No offset, hard-edged or coloured block shadows.

## Shapes

Square corners throughout: buttons, cards, inputs, chips, frames and envelopes have no radius. Edges are articulated with ink lines instead: single 1.5px rules, nested double frames (1.5px outer, 1px inner, a few pixels apart), and the double rule (a 1.5px line with a hairline echo above it). The signature edge is perforation: a 4px scalloped mask cuts plaque buttons and stamps, a 3px one cuts each strip frame, and a perforated dotted rule (1.6px dots every 12px at 55% opacity) divides sections and sits under the header. The only rounded forms are the booth itself (cabinet, lamps, pediment, plinth, slot) and the countdown's lens ring.

## Components

### Buttons
Pressed like a stamp: tactile, official and centred.
- **Shape:** square, perforated 4px scalloped edge, 56px tall, 36px side padding.
- **Plaque (primary):** mustard fill with a double inset ink frame (1.5px line, gap, 1px line) inside the perforation; ink label in 15px uppercase Jost 600 at 0.14em.
- **Hover / Active:** lightens to a brighter mustard and lifts 1px (250ms expo-out); presses down 1px and to 98.5% (80ms). Disabled is 60% opacity.
- **Paper (secondary):** the same plaque in letter paper with a single inset ink frame; used beside a mustard plaque, never alone as the main action.
- **Text action (tertiary):** ink text at 15px weight 500, underlined at 40% ink, the underline turning solid on hover; 44px tall tap target.

### Chips (film choice)
- **Style:** square, 44px tall, 12px uppercase at 0.12em. Unselected is transparent with a 1.5px inset ink line; selected is solid ink with paper text.
- **State:** a two-option radio group; once the film is set by the first half, it is shown as a sentence instead.

### Cards / Containers
- **Corner Style:** square.
- **Background:** letter paper on the pink ground.
- **Shadow Strategy:** the notice or form shadow from Elevation.
- **Border:** a paper mat (6 to 8px) around a 1.5px ink frame, sometimes with a second 1px frame inside it (the regulations notice, the closing title card).
- **Internal Padding:** 20px in forms, 24 to 48px in notices.

### Inputs / Fields
- **Style:** an underline field: transparent, 1.5px ink bottom rule, 44px tall, 17px Jost (22px Caveat for the note field). Labels are 12px uppercase above, with "(optional)" in sentence case ink-2. Placeholder is a muted burgundy (#84434d).
- **Focus:** a translucent white wash behind the field, plus the site-wide 2px ink outline offset 4px on keyboard focus.

### Navigation
- **Style:** a symmetric header: one nav link at each end, the emblem and wordmark centred, a perforated rule below. Links are 12 to 13px uppercase at 0.18em, the underline appearing on hover. On phones the links shorten ("How", "Begin"). The footer mirrors it: perforated rule, a centred ink-2 line, the bureau name in 11px caps.

### The Photo Strip (signature)
Two columns by three rows of 4:3 frames on strip-white stock, each frame cut with a 3px perforated edge, the caption set in 11px caps at the foot. A committed half is cancelled by a rubber postmark (double ring, "POSTED", the date and wavy cancellation lines, tilted about 14 degrees). Pending frames are dashed (1.5px at 55% ink) over a faint diagonal hatch. The active or selected frame is ringed ink then mustard. New frames develop in from a bright exposure over 900ms.

### The Airmail Envelope (signature)
Letter paper inside a red-and-blue airmail chevron border, a faint flap fold line, a perforated mustard stamp top right, "Par avion" in caps top left, the addressee in Caveat and the sender in caps. It serves as a plinth for the presented strip and as the vehicle of the posting sequence: the strip slides in, the flap folds shut, the postmark lands and the envelope rises off-screen (about 3.2s, skipped under reduced motion).

### The Booth (signature)
A symmetric front elevation: airmail-blue cabinet outlined in ink, two lamps that glow on and flash as fill light, the live viewfinder dead centre in a paper-and-ink mat, a mustard placard and a dark print slot beneath. The countdown is a lens ring with cross-hairs and a large paper numeral.

### Wardrobe (props and soft focus)
A tray under the booth titled "Wardrobe": 60px perforated stamp tiles, each with its prop drawn in the bureau's hand (ink outlines, flat palette fills) and an 11px caps label. Groups, divided by hairline rules: Soft focus; hats (Bowler, Beret, Flowers); eyewear (Shades, Hearts); extras (Moustache, Blush); then Bare to clear. One prop per group; the chosen tile turns mustard with an inner ink ring. On phones the tray is one horizontal swipe row. Props are placed from on-device face landmarks (up to two faces), drawn into the live viewfinder canvas and burned into captured frames, so the strip prints exactly what the viewfinder showed. Soft focus blurs and warms skin inside the face outline only; eyes, brows and lips stay sharp.

### Note Card
A letter-paper card with a 1.5px ink inset line and a soft shadow, the note in 26px Caveat, the sender in 11px caps beneath, tilted 1.5 degrees.

## Do's and Don'ts

### Do:
- **Do** keep every view symmetric on one centre axis: symmetric header, centred title cards, the hero object dead centre.
- **Do** set all type in burgundy ink (ink or ink-2) and keep mustard, blue and pink as fills behind it.
- **Do** use the mustard plaque for exactly one primary action per view, with the paper plaque or a text action for anything secondary.
- **Do** mark committed frames with a postmark and pending frames with the dashed, hatched slot.
- **Do** divide sections with the perforated rule or a double rule, and frame notices with nested ink lines.
- **Do** keep functional text at 11px or larger, inputs at 16px or larger and tap targets at 44px or taller.
- **Do** put phone actions in the fixed pink bottom bar with safe-area padding on capture and letter views.

### Don't:
- **Don't** colour text mustard, airmail blue or pink; the accent never carries text.
- **Don't** use Caveat for anything the bureau says; it is only for what people write.
- **Don't** round corners on buttons, cards, inputs or frames.
- **Don't** use offset, hard-edged or coloured block shadows; paper rests with a soft burgundy drop shadow.
- **Don't** add stickers, eyebrow labels above headings, or a camera-app hero (headline left, phone right, feature cards).
- **Don't** put letter paper on the page ground; paper is for objects.
- **Don't** present illustrative strips as real people; marketing portraits stay drawn.
