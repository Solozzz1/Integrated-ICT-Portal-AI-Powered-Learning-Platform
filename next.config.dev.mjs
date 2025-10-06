/** @type {import('next').NextConfig} */
const devConfig = {
    // Fast refresh and hot reloading
    reactStrictMode: true,

    // Skip type checking and linting in development
    eslint: {
        ignoreDuringBuilds: true,
    },
    typescript: {
        ignoreBuildErrors: true,
    },

    // Disable image optimization in development
    images: {
        unoptimized: true,
        domains: ['blob.v0.app', 'localhost'],
    },

    // Development-specific optimizations
    experimental: {
        // Disable CSS optimization in development
        optimizeCss: false,

        // Enable faster builds
        turbo: {
            rules: {
                '*.svg': {
                    loaders: ['@svgr/webpack'],
                    as: '*.js',
                },
            },
        },
    },

    // Reduce bundle analysis overhead
    webpack: (config, { dev, isServer }) => {
        if (dev) {
            // Skip bundle analysis in development
            config.optimization.splitChunks = false;

            // Reduce module resolution overhead
            config.resolve.symlinks = false;
        }
        return config;
    },

    // Security headers (minimal for development)
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: [
                    {
                        key: 'X-Frame-Options',
                        value: 'SAMEORIGIN',
                    },
                ],
            },
        ]
    },
}

export default devConfig
