import { createJiti } from "jiti";
import type { NextConfig } from "next";

// Create a helper function to load your env
(async () => {
  const jiti = createJiti(new URL(import.meta.url).pathname);
  await jiti.import("./env");
})();

// Define the Next.js config
const nextConfig: NextConfig = {
  /* Your config options here */
};

export default nextConfig;
