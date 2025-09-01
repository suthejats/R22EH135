/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  transpilePackages: ['logging-middleware'],
  env: {
    CUSTOM_KEY: 'my-value',
  },
}

module.exports = nextConfig
