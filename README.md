# Photography Portfolio

Next.js (App Router, TypeScript) site for ADIP JPEG.

```bash
npm install
npm run dev
```

`npm run build` then `npm start` runs the production version.

## Adding photos

Open `/admin`, sign in, pick a category and the photos. They appear on the site right away.

One-time setup in the Vercel project:

1. Storage: create a Blob store with public access and connect it to this project.
2. Settings, Environment Variables: add `ADMIN_PASSWORD` (at least 12 characters).
3. Redeploy.

## Where to change things

- `lib/site.ts`: email, Instagram, WhatsApp number, stats, services
- `lib/photos.ts`: built-in gallery photos and the categories
- `public/photos/`: built-in gallery images, longest side 2000 px
- `app/globals.css`: colors and layout

The full-resolution originals are in `img/` and are not served by the site.
