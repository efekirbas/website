import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {import('next').NextConfig} */
const contentSecurityPolicy = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/ https://www.recaptcha.net/ https://va.vercel-scripts.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://cdn.myanimelist.net https://images.ctfassets.net",
    "font-src 'self' data:",
    "media-src 'self'",
    "connect-src 'self' https://www.google.com/recaptcha/ https://www.recaptcha.net/ https://api.iconify.design https://api.simplesvg.com https://api.unisvg.com https://vitals.vercel-insights.com https://va.vercel-scripts.com",
    "frame-src https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/ https://www.recaptcha.net/",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
].join('; ');

const securityHeaders = [
    {
        key: 'X-DNS-Prefetch-Control',
        value: 'on',
    },
    {
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains; preload',
    },
    {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
    },
    {
        key: 'X-Frame-Options',
        value: 'DENY',
    },
    {
        key: 'Referrer-Policy',
        value: 'strict-origin-when-cross-origin',
    },
    {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    },
    {
        key: 'X-XSS-Protection',
        value: '0',
    },
    {
        key: 'X-Permitted-Cross-Domain-Policies',
        value: 'none',
    },
    {
        key: 'Cross-Origin-Opener-Policy',
        value: 'same-origin-allow-popups',
    },
    {
        key: 'Origin-Agent-Cluster',
        value: '?1',
    },
    {
        key: 'Content-Security-Policy',
        value: contentSecurityPolicy,
    },
];

const apiSecurityHeaders = [
    {
        key: 'Cache-Control',
        value: 'no-store, max-age=0',
    },
    {
        key: 'Cross-Origin-Resource-Policy',
        value: 'same-origin',
    },
];

const nextConfig = (phase) => ({
    distDir:
        process.env.NEXT_DIST_DIR ||
        (phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next'),
    poweredByHeader: false,
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: securityHeaders,
            },
            {
                source: '/api/:path*',
                headers: apiSecurityHeaders,
            },
        ];
    },
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'cdn.myanimelist.net',
            },
            {
                protocol: 'https',
                hostname: 'images.ctfassets.net',
            },
        ],
    },
});

export default nextConfig;
