import { Archivo, IBM_Plex_Mono } from "next/font/google";
import Motion from "../components/Motion";
import Nav from "../components/Nav";
import { categoryLinks, getCategories } from "../lib/photos.mjs";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-plex-mono",
});

export const metadata = {
  title: "Dipograph | Wedding, portrait and event photography in Bali",
  description:
    "Dipograph photographs weddings, portraits, products and events in Bali, in studio or on location.",
};

export default async function RootLayout({ children }) {
  const categories = categoryLinks(await getCategories()).slice(1);

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${archivo.variable} ${plexMono.variable}`}
    >
      <body>
        <Nav categories={categories} />
        {children}
        <Motion />
      </body>
    </html>
  );
}
