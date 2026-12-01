/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // API calls go directly to NEXT_PUBLIC_BACKEND_URL (see src/api/client.js).
  // No /api rewrite is needed — this avoids ERR_TOO_MANY_REDIRECTS loops.
};

export default nextConfig;
