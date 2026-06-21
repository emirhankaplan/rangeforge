/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The _design-reference folder holds the original Claude Design HTML exports;
  // it is documentation only and must never be compiled by Next.
  pageExtensions: ["tsx", "ts", "jsx", "js"],
};

export default nextConfig;
