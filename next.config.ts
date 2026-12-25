import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The site is one page for now. These keep the old menu addresses working.
  async redirects() {
    return [
      { source: "/services", destination: "/#services", permanent: false },
      { source: "/portfolio", destination: "/#portfolio", permanent: false },
    ];
  },
};

export default nextConfig;
