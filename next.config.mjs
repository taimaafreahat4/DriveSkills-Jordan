/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.DRIVESKILLS_LOCAL_BUILD_DIR && { distDir: process.env.DRIVESKILLS_LOCAL_BUILD_DIR }),
  typescript: {
    ignoreBuildErrors: true,
  }
}

export default nextConfig
