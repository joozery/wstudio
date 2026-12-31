import type { MetadataRoute } from "next";

/** Lets phones and tablets install the site as an app on the home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "W Studio Wedding",
    short_name: "W Studio",
    description: "ปฏิทินบริหารงาน คิวทีมงาน และจองแพ็กเกจของ W Studio Wedding",
    lang: "th",
    start_url: "/",
    display: "standalone",
    background_color: "#faf7f2",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
