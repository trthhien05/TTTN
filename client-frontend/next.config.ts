import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/shop',
        destination: '/collections/shop-all-new',
        permanent: true,
      },
    ]
  },
};

export default nextConfig;
