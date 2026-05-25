import type { NextConfig } from "next";
import { networkInterfaces } from "os";

const allowedDevOrigins = ['*.*.*.*'];
const nets = networkInterfaces();
for (const name of Object.keys(nets)) {
  for (const net of nets[name] ?? []) {
    if (net.family === 'IPv4' && !net.internal) {
      allowedDevOrigins.push(net.address);
    }
  }
}

const nextConfig: NextConfig = {
  allowedDevOrigins,
};

export default nextConfig;
