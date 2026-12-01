/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Disable minification to get readable stack traces during build
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
  // Try to get better error output
  turbopack: {
    resolveAlias: {
      "@/*": {
        base: "./src/*",
      },
    },
  },
  async rewrites() {
    const backend = process.env.BACKEND_URL || "https://matjari-backend.vercel.app";
    return [
      {
        source: "/api/:path*",
        destination: `${backend}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
