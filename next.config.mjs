/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: "/", destination: "/rights-issue-2025", permanent: false }];
  },
};
export default nextConfig;
