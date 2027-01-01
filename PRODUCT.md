# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
People looking for a photographer in Bali: couples, families, and brands or businesses. All are equally important, none is the primary audience.

## Product Purpose
Dipograph (formerly Adip JPEG) is the portfolio of an Indonesian photographer working in Bali. Visitors look through many photos, find the kind of work they need and send an enquiry.

## Capabilities and Constraints
- One portfolio with a page per category. Categories come from the folders in `img/portfolio/`.
- `npm run photos` makes the web copies in `public/photos/`. New originals are not committed.
- The admin page only opens on the secret address in `ADMIN_HOST` (host name only, `localhost:3000` in `.env.local` for development) and is a 404 elsewhere. Never link to it or write the address in this public repository.
- It asks for `ADMIN_PASSWORD` (at least 12 characters) and uploads photos to Vercel Blob. They appear without a redeploy, before the ones in `public/photos/`. A new category still starts as a folder in `public/photos/`.
- Booking buttons and the contact form open WhatsApp with the message filled in, there is no form backend.
- Undecided: hosting.

## Brand Commitments
The name is Dipograph, set as DIPOGRAPH in the logo. Photos carry their camera file name as a caption. The visual direction was approved on 2026-12-26: structured like gosparrow.ca, in its own maroon and pink, with none of Sparrow's logo, text, photos, font or blue.

## Evidence on Hand
- Ten real photos and one portrait of the photographer.
- Confirmed by the owner: 4+ years, 280+ projects, 50 clients, location Bali.
- No testimonials, client names or prices. Do not invent them, and do not fill the portfolio with stock or generated photos.

## Product Principles
- The photos lead, everything else stays quiet.
- Photos are shown in their own proportions in the portfolio.
- Adding work takes no code.
