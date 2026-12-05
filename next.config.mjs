/** @type {import('next').NextConfig} */
export default {
  // Files read with fs at runtime must be traced into the serverless bundle.
  outputFileTracingIncludes: {
    "/api/generate": ["./skills/**/*"],
    "/": ["./content/guides/**/*"],
    "/guides/[slug]": ["./content/guides/**/*"],
  },
};
