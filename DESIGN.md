---
name: Dipograph
colors:
  bg: "#fbeae9"
  light: "#fff7f6"
  box: "#f6cfce"
  deep: "#430b14"
  ink: "#33070e"
  secondary: "#6d333a"
  on-deep: "#f9d5d3"
  deep-hover: "#641320"
  viewer: "#1c0408"
typography:
  display: { fontFamily: Archivo, fontWeight: 800, fontStretch: "112%", textTransform: uppercase }
  body: { fontFamily: Archivo, fontWeight: 500, fontSize: 16px }
  file: { fontFamily: IBM Plex Mono, fontSize: 12px }
rounded: { photo: 6px, box: 8px }
---

# Design

Values live in `app/globals.css`. The maroon and pink come from the red backdrop in the photographer's portrait.

- **Opening:** ten prints, drawn at random on every visit, land on a stack, the letters of the name rise, then the prints spread into a ring that circles the name once every 80 seconds. It pauses on hover, on keyboard focus and off screen.
- **Headings:** heavy, wide, uppercase Archivo. Each word swings up once from behind its own line (`components/Words.jsx`).
- **Color:** pink ground, a stronger pink for boxes, maroon for text, buttons and the footer. All other color comes from the photos.
- **Photos:** own proportions in the portfolio and in the selected work, square next to a service and 5:4 on the cards of a category page. The camera file name is the caption.
- **Navigation:** one small box at the top center that opens downward.
- **Category page:** an upright photo beside the title, then up to six photos as small cards next to a fixed text, each with its description on the left and a small 5:4 crop on the right. Each card tips over as it leaves at the top. The rest follow in rows. A wide photo band opens the next category (`components/Category.jsx`).
- **Page change:** the old page fades out in 270ms, then the new one fades in and its title swings up (`components/Page.jsx`).
- **Motion:** smooth wheel scrolling with Lenis, a menu that hides on the way down and returns on the way up, and photos in the selected work that move slower than their frames. All of it is in `components/Motion.jsx`, and none of it runs with reduced motion.
