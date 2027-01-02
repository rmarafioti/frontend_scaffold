// Next.js config. next/image may load remote images only from this website's own Cloudinary
// folders (docs/cms/client-website.md → Images), never from all of res.cloudinary.com. Server
// actions accept a larger body, for the contact form's photos. Every route sends the security
// headers below (CLAUDE.md → Security).

// FILL: this website's CMS media folder (docs/site.md), given by the CMS.
const MEDIA_FOLDER = "media_folder";
// FILL: the Cloudinary folder of the site's own images (docs/site.md), or delete it and its entry
// below if they live in public/. The template's own hero images are in frontend_scaffold.
const STATIC_FOLDER = "frontend_scaffold";

// Development only: React needs eval for its error messages, and hot reload needs a websocket.
const IS_DEV = process.env.NODE_ENV === "development";

// What the browser may load, and from where. It starts strict: anything else the site uses is
// blocked until its origin is added here. FILL: list what the site loads from elsewhere (maps,
// widgets, analytics, forms sent from the browser, other image hosts), add each origin to the
// directive docs/cms/client-website.md → Security policy names, and record it in docs/site.md. The
// CMS and Buttondown aren't listed: only the server calls them.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  // 'unsafe-inline' because Next.js puts each page's data in inline scripts, and a static page
  // can't carry the per-request nonce that would allow only those.
  `script-src 'self' 'unsafe-inline'${IS_DEV ? " 'unsafe-eval'" : ""}`,
  // Inline event handlers (onerror="...") stay blocked all the same.
  "script-src-attr 'none'",
  // 'unsafe-inline' because next/image and Next.js's own error pages use inline styles.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https://res.cloudinary.com/dzpne110u/",
  "font-src 'self'",
  `connect-src 'self'${IS_DEV ? " ws:" : ""}`,
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The same rule as frame-ancestors, for browsers that don't support it.
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  // Two years. No includeSubDomains or preload: the client's domain may have subdomains that
  // aren't ours, and one without HTTPS would stop working.
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [{ source: "/(.*)", headers: SECURITY_HEADERS }];
  },
  experimental: {
    serverActions: {
      // The contact form sends up to 3 photos of at most 1 MB each to its server action, and the
      // default limit is 1 MB. 4 MB fits them plus the form's multipart overhead, and stays under
      // the 4.5 MB a Vercel function accepts (docs/cms/contact.md → Photos).
      bodySizeLimit: "4mb",
    },
  },
  images: {
    remotePatterns: [
      // Uploads from the CMS: production, then local testing.
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: `/dzpne110u/image/upload/*/3dwd/${MEDIA_FOLDER}/**`,
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: `/dzpne110u/image/upload/*/3dwd-dev/${MEDIA_FOLDER}/**`,
      },
      // This website's own static images.
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: `/dzpne110u/image/upload/**/${STATIC_FOLDER}/**`,
      },
    ],
  },
};

export default nextConfig;
