import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
      {
        protocol: "https",
        hostname: "images-api.printify.com",
      },
      {
        protocol: "https",
        hostname: "images.printify.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.brokedadsclub.com" }],
        destination: "https://brokedadsclub.com/:path*",
        permanent: true,
      },
      { source: "/shop/club-patch", destination: "/shop", permanent: false },
      { source: "/shop/candy-stripe-patch", destination: "/shop", permanent: false },
      { source: "/shop/club-tee", destination: "/shop", permanent: true },
      {
        source: "/guides/youth-sports-all-in-cost-checklist",
        destination: "/guides/the-sports-signup-fee-you-didnt-budget-for",
        permanent: true,
      },
      {
        source: "/guides/dad-tax-examples-the-small-asks-that-stack",
        destination: "/guides/the-dad-tax",
        permanent: true,
      },
      {
        source: "/guides/trunk-dinner-kit-beat-gas-station-panic",
        destination: "/guides/gas-station-dinner",
        permanent: true,
      },
      {
        source: "/guides/the-calendar-is-two-dollars",
        destination: "/guides/christmas-on-a-budget-for-dads#advent-calendar-the-2-box",
        permanent: true,
      },
      {
        source: "/guides/the-list-is-one-name",
        destination: "/guides/christmas-on-a-budget-for-dads#black-friday-toys-one-name",
        permanent: true,
      },
      {
        source: "/guides/the-card-is-the-gift",
        destination: "/guides/christmas-on-a-budget-for-dads#teacher-gift-the-card",
        permanent: true,
      },
      {
        source: "/guides/the-tree-is-one-price",
        destination: "/guides/christmas-on-a-budget-for-dads#christmas-tree-one-height-one-price",
        permanent: true,
      },
      {
        source: "/guides/the-photo-is-one-pose",
        destination: "/guides/christmas-on-a-budget-for-dads#santa-photos-free-first",
        permanent: true,
      },
      {
        source: "/guides/the-label-is-one-date",
        destination: "/guides/christmas-on-a-budget-for-dads#shipping-gifts-one-date",
        permanent: true,
      },
      {
        source: "/guides/the-envelope-is-five-dollars",
        destination: "/guides/christmas-on-a-budget-for-dads#school-holiday-shop-five-dollars",
        permanent: true,
      },
      {
        source: "/guides/the-ticket-is-one-adult",
        destination: "/guides/christmas-on-a-budget-for-dads#winter-concert-one-adult-ticket",
        permanent: true,
      },
      {
        source: "/guides/the-swap-is-five-dollars",
        destination: "/guides/christmas-on-a-budget-for-dads#class-gift-swap-spend-five",
        permanent: true,
      },
      {
        source: "/guides/the-bow-is-the-sweater",
        destination: "/guides/christmas-on-a-budget-for-dads#ugly-sweater-day-tape-a-bow",
        permanent: true,
      },
      {
        source: "/guides/the-car-leaves-before-10",
        destination: "/guides/christmas-on-a-budget-for-dads#the-christmas-drive-leave-before-10",
        permanent: true,
      },
      {
        source: "/guides/the-store-closes-at-6",
        destination: "/guides/christmas-on-a-budget-for-dads#christmas-eve-store-hours-done-by-6",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
