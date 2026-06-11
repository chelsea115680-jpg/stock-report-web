/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // pptxgenjs는 서버에서만 쓰는 Node 패키지 — 번들링 대신 외부 처리
  experimental: {
    serverComponentsExternalPackages: ["pptxgenjs"],
  },
};

module.exports = nextConfig;
