import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // https://onemorestorey.com is the only canonical host. If www reaches this app,
  // send it to the bare domain with a 301, keeping the path (query strings pass through).
  // trailingSlash stays false (the default), so /work/ already redirects to /work.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.onemorestorey.com" }],
        destination: "https://onemorestorey.com/:path*",
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;
