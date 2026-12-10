/** @type {import('next').NextConfig} */
const nextConfig = {
    output: "standalone",
    allowedDevOrigins: ["192.168.68.102"],
    poweredByHeader: false,
    async headers() {
        return [
            {
                source: "/((?!embed(?:/|$)).*)",
                headers: [
                    { key: "X-Frame-Options", value: "SAMEORIGIN" },
                    { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
                ],
            },
            {
                source: "/embed/:path*",
                headers: [{ key: "Content-Security-Policy", value: "frame-ancestors *" }],
            },
        ];
    },
    images: {
        dangerouslyAllowSVG: true,
        // dangerouslyAllowLocalIP: true,
        remotePatterns: [
            {
                protocol: "https",
                hostname: "backend.myweathr.com",
                port: "",
                pathname: "/assets/*",
                search: `?v=${process.env.NEXT_PUBLIC_ASSETS_VERSION}`,
            },
            {
                protocol: "https",
                hostname: "myweathr.com",
                port: "",
                pathname: "/assets/*",
                search: `?v=${process.env.NEXT_PUBLIC_ASSETS_VERSION}`,
            },
            {
                protocol: "http",
                hostname: "localhost",
                port: "8055",
                pathname: "/assets/*",
                search: `?v=${process.env.NEXT_PUBLIC_ASSETS_VERSION}`,
            },
            {
                protocol: "http",
                hostname: "localhost",
                port: "3000",
                pathname: "/assets/*",
                search: `?v=${process.env.NEXT_PUBLIC_ASSETS_VERSION}`,
            },
        ],
        localPatterns: [
            {
                pathname: "/api/**",
            },
            {
                pathname: "/assets/**",
            },
        ],
    },
};

// eslint-disable-next-line no-undef
module.exports = nextConfig;
