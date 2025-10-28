/* eslint-disable @typescript-eslint/no-require-imports */
const isTurbo = !!process.env.TURBOPACK;
let withPWA = (config: object) => config; // default passthrough

if (!isTurbo) {
  withPWA = require('next-pwa')({
    dest: 'public',
    register: true,
    skipWaiting: true,
    disable: process.env.NODE_ENV === 'development',
  });
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['encrypted-tbn0.gstatic.com', 'cdn.example.com'],
  },
};

module.exports = withPWA(nextConfig);
