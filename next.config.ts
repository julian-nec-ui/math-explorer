import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // (it. 900, Julian) the dev server opened from a phone on the same Wi-Fi (http://<the Mac's IP>:3000): Next blocks
  // dev requests from another origin unless it is listed here — any address on the home network. Dev only
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*', '172.16.*.*', '*.local'],
};

export default nextConfig;
