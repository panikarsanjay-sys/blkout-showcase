import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    /* All images are served from /assets/ in public dir */
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;

