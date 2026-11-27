import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ChainReady",
    short_name: "ChainReady",
    description: "Ship with confidence. Prove your readiness.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f8f4",
    theme_color: "#a3e635",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
