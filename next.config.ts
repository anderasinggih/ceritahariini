import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    images: {
        unoptimized: true,
    },
    typescript: {
        ignoreBuildErrors: process.env.SKIP_TYPECHECK === '1',
    },
    serverExternalPackages: ['sharp', 'mysql2'],
    experimental: {
        cpus: 1,
        workerThreads: false,
        webpackBuildWorker: false,
    },
};

export default nextConfig;
