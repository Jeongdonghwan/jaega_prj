/** @type {import('next').NextConfig} */
module.exports = {
  output: 'export',
  trailingSlash: false,
  images: { unoptimized: true },
  ...(process.env.OUT_DIR ? { distDir: process.env.OUT_DIR } : {}),
  generateBuildId: async () => 'jaega', // 빌드 ID 고정 — 배포마다 _next/static 경로가 바뀌지 않게
};
