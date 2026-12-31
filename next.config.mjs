import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {import('next').NextConfig} */
function buildContentSecurityPolicy(isDev) {
    return [
        "default-src 'self'",
        `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://va.vercel-scripts.com`,
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https://cdn.myanimelist.net https://images.ctfassets.net",
        "font-src 'self' data:",
        "media-src 'self'",
        "connect-src 'self' https://api.iconify.design https://api.simplesvg.com https://api.unisvg.com https://vitals.vercel-insights.com https://va.vercel-scripts.com",
        "worker-src 'self'",
        "manifest-src 'self'",
        "child-src 'none'",
        "frame-src 'none'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        ...(!isDev ? ["upgrade-insecure-requests"] : []),
    ].join('; ');
}

function buildSecurityHeaders(isDev) {
    return [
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
        value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), accelerometer=(), gyroscope=(), magnetometer=(), serial=(), hid=(), display-capture=(), browsing-topics=()',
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
        value: 'same-origin',
    },
    {
        key: 'Origin-Agent-Cluster',
        value: '?1',
    },
    {
        key: 'Content-Security-Policy',
        value: buildContentSecurityPolicy(isDev),
    },
    {
        key: 'X-Flag',
        value: 'efek{n1c3_r3c0n_ch3ck_my_cv3s}',
    },
];
}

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

const nextConfig = (phase) => {
    const isDev = phase === PHASE_DEVELOPMENT_SERVER;

    return {
    distDir:
        process.env.NEXT_DIST_DIR ||
        (isDev ? '.next-dev' : '.next'),
    poweredByHeader: false,
    outputFileTracingIncludes: {
        '/*': ['./src/content/articles/**/*'],
    },
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: buildSecurityHeaders(isDev),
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
    };
};

export default nextConfig;
