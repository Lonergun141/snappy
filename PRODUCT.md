# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Any two people who want a photobooth strip together but can't stand in the same booth at the same time: friends, family, partners, colleagues. Neither needs an account. The first person usually starts on a laptop or phone when the idea strikes; the second person typically opens the shared link on their phone, often later, from a chat app.

## Product Purpose

An asynchronous photobooth. The first person (the host) shoots their three frames now; the second person (the guest) shoots theirs whenever they are free; the finished strip prints for both. Success is a finished two-person strip that both people keep (saved as an image), with nobody having to coordinate a time.

## Positioning

Live photobooth apps make both people join at the same moment. This one does not wait for the other person: each half is shot on its own schedule and the strip assembles itself when the second half arrives.

## Operating Context

- Host flow: `/booth`: turn on the camera, 3-2-1 countdown per frame with a white screen flash as fill light, three frames, redo any single frame or reshoot all, choose a film, accept, receive a share link.
- Guest flow: `/s/[id]`: sees the host's three frames in the left column, shoots three frames for the right column with the same countdown and retakes, film matches the host's, then the strip prints.
- The host's open page notices the finished strip (polling) and prints it too. Either person can save the strip as a PNG with a date stamp.
- The host can also shoot the guest's half on the same device ("they're right here").
- Links are shared through chat apps and the native share sheet.

## Capabilities and Constraints

- Next.js 16 (App Router, Cache Components) on Vercel; Supabase Postgres + Storage provisioned through the Vercel Marketplace; functions pinned to `sin1`.
- Exactly three frames per side, 4:3 cells, two columns by three rows.
- Two films today: a colour film and black-and-white (`color` / `mono` in the data).
- Strips are visible to anyone with the link and are kept indefinitely (confirmed rule).
- No accounts, no sign-up. Camera access is required; a blocked-camera state exists.
- Wardrobe: face-tracked props (hats, eyewear, moustache, blush) and a soft-focus beauty filter, printed into the frames. Tracking runs on the device (MediaPipe Face Landmarker); its WASM runtime (jsDelivr) and model (Google storage, ~3.7 MB) are fetched once per browser, starting when the camera turns on. No video leaves the device for this.
- Dev server runs on port 3003 (3000 and 3001 are used by other projects on this machine).

## Brand Commitments

- Name: currently "Snappy". The user is open to a new name that suits the new visual world; any new name needs the user's approval before it ships.
- Visual direction requested by the user (binding): a Wes Anderson-like look and layout. Evoke the style; never copy a specific film's names, logos, characters or signage.

## Evidence on Hand

No testimonials, user counts, press or partner logos exist. Do not invent any. Example strips on marketing surfaces must be clearly illustrative (drawn stand-ins), not presented as real customers.

## Product Principles

1. Nobody waits for anybody: each half stands on its own.
2. Retakes are free until you say "send"; nothing leaves the device before that.
3. The strip is the souvenir: the finished artifact deserves the ceremony.
4. Zero setup: a link and a camera are all either person needs.

## Accessibility & Inclusion

Camera flow must work on phones first (portrait screens, thumbs). Motion respects reduced-motion settings; flashes are a functional fill light and must stay brief.
