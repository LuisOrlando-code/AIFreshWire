import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'ai-fresh-wire.vercel.app',
          },
        ],
        destination: 'https://www.aifreshwire.com/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
