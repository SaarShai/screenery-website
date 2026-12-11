import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 90 is used by the festive page's large photos
  images: { qualities: [75, 90] },
  async headers() {
    return [
      {
        source: "/email/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
