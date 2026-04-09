import type { NextConfig } from 'next'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

const nextConfig: NextConfig = {
  // React strict mode — catches side-effect bugs early
  reactStrictMode: true,

  // Remove X-Powered-By header — minor security hardening
  poweredByHeader: false,

  // Compiler
  compiler: {
    // Remove console.* calls in production builds
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn'] } : false,
  },

  // Security headers on all routes
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }]
  },

  // Image optimisation — allowlist external avatar sources
  images: {
    remotePatterns: [
      {
        // Google OAuth avatars (lh3.googleusercontent.com)
        protocol: 'https',
        hostname: '**.googleusercontent.com',
      },
    ],
  },
}

export default nextConfig
