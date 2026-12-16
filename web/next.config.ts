import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  turbopack: {
    root: import.meta.dirname,
  },
}

export default nextConfig
