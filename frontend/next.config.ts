import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'imagedelivery.net' },
    ],
  },
  async redirects() {
    return [
      { source: '/student', destination: '/login', permanent: false },
      { source: '/student/:path*', destination: '/login', permanent: false },
      { source: '/superadmin', destination: '/admin/login', permanent: false },
      { source: '/superadmin/:path*', destination: '/admin/login', permanent: false },
    ];
  },
  async rewrites() {
    const rawOrigin =
      process.env.INTERNAL_API_ORIGIN ||
      process.env.NEXT_PUBLIC_BACKEND_ORIGIN ||
      'http://127.0.0.1:5000';
    const backendOrigin = rawOrigin.replace('://localhost', '://127.0.0.1');
    return [
      {
        source: '/api/v1/:path*',
        destination: `${backendOrigin}/api/v1/:path*`,
      },
      {
        source: '/uploads/:path*',
        destination: `${backendOrigin}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;

