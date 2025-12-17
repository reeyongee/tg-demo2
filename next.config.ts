import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Ensure 3D libraries are transpiled correctly */
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei', 'gsap'],

  /* Allow external images if next/image is used later */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'simon-daufresne.s3.eu-central-1.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
    ],
  },

  /* Webpack config to handle shader files if we were importing them directly, 
     but we are using strings in TS files so strict webpack config isn't needed. 
     However, ensuring no strict mode issues with R3F is good practice. */
  reactStrictMode: true,
};

export default nextConfig;
