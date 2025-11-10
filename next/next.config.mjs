/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production';

const nextConfig = {
  reactStrictMode: true,
  output: "export", // ✅ replaces `next export`
  distDir: "out",   // optional: keeps output folder named "out"
  images: { unoptimized: true },
  assetPrefix: isProd ? './' : undefined, // only use relative assets in production export
  eslint: { ignoreDuringBuilds: true },
  basePath: '', 
  // webpack: (config) => {
  //   config.target = "electron-renderer";
  //   return config;
  // },
};

export default nextConfig;
