/** @type {import('next').NextConfig} */

// Uploaded files (admin uploads and the site's documents) are linked as /uploads/... and, on the
// server, served from its uploads folder by the web server in front of Next. A local copy of the
// site has only some of them in public/uploads: set UPLOADS_ORIGIN (e.g. https://newsite.mlldev.com)
// to fetch the rest from there. Unset, nothing changes.
const uploadsOrigin = (process.env.UPLOADS_ORIGIN || "").replace(/\/+$/, "");

const nextConfig = {
  async rewrites() {
    if (!uploadsOrigin) return [];
    // fallback: only for paths no file in public/ (or page) answers.
    return { fallback: [{ source: "/uploads/:path*", destination: `${uploadsOrigin}/uploads/:path*` }] };
  },
};
export default nextConfig;
