import { withSentryConfig } from '@sentry/nextjs'

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: process.env.NODE_ENV === 'development', // Skip ESLint in dev for faster startup
  },
  typescript: {
    ignoreBuildErrors: process.env.NODE_ENV === 'development', // Skip TypeScript checks in dev
  },
  images: {
    unoptimized: process.env.NODE_ENV === 'development', // Disable image optimization in dev
    domains: ['blob.v0.app'], // Allow external image domains
  },
  // Performance optimizations
  experimental: {
    optimizeCss: process.env.NODE_ENV === 'production', // Only optimize CSS in production
    turbo: {
      // Enable Turbopack for faster builds
      rules: {
        '*.svg': {
          loaders: ['@svgr/webpack'],
          as: '*.js',
        },
      },
    },
  },
  // Webpack configuration to handle OpenTelemetry issues
  webpack: (config, { isServer }) => {
    // Ignore OpenTelemetry warnings in development
    if (process.env.NODE_ENV === 'development') {
      config.ignoreWarnings = [
        /Critical dependency: the request of a dependency is an expression/,
        /Critical dependency: require function is used in a way in which dependencies cannot be statically extracted/,
      ]
    }

    // Fix for 'self is not defined' error - simplified approach
    if (isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        url: false,
        zlib: false,
        http: false,
        https: false,
        assert: false,
        os: false,
        path: false,
      }
    }

    // Optimize for production builds
    if (process.env.NODE_ENV === 'production') {
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          chunks: 'all',
          cacheGroups: {
            vendor: {
              test: /[\\/]node_modules[\\/]/,
              name: 'vendors',
              chunks: 'all',
            },
          },
        },
      }
    }

    return config
  },
  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ]
  },
}

const sentryWebpackPluginOptions = {
  // Additional config options for the Sentry webpack plugin. Keep in mind that
  // the following options are set automatically, and overriding them is not
  // recommended:
  //   release, url, configFile, stripPrefix, urlPrefix, include, ignore

  org: "your-org",
  project: "ict-portal",

  // An auth token is required for uploading source maps.
  authToken: process.env.SENTRY_AUTH_TOKEN,

  silent: true, // Suppresses source map uploading logs during build

  // For all available options, see:
  // https://github.com/getsentry/sentry-webpack-plugin#options
}

// Only use Sentry in production to speed up development
export default process.env.NODE_ENV === 'production'
  ? withSentryConfig(nextConfig, sentryWebpackPluginOptions)
  : nextConfig
