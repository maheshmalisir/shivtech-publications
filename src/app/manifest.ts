import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Shivtech Publications", short_name: "Shivtech", start_url: "/", display: "standalone", background_color: "#ffffff", theme_color: "#011a40", icons: [192, 512].map((n) => ({ src: `/brand/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png" })) };
}
