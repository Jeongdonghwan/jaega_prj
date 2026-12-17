/** @type {import('next').NextConfig} */
module.exports = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  generateBuildId: async () => 'jaega', // 빌드 ID 고정 — 배포마다 _next/static 경로가 바뀌지 않게
};
