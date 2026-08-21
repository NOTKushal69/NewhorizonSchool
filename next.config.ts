import path from "node:path";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cPanel/Passenger-based Node.js hosting (common on shared hosts like
  // Babal.host) expects a self-contained server.js it can start directly.
  // "standalone" output produces exactly that — see DEPLOY-CPANEL.md.
  output: "standalone",

  // A stray lockfile in the parent directory makes Turbopack guess the wrong
  // workspace root; pin it to this project.
  turbopack: {
    root: path.resolve(process.cwd()),
  },
};

export default nextConfig;
