export const SITE_NAME = "Kountt";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.URL ||
  "https://kountt.vinodjangid.site"
).replace(/\/$/, "");

export function getAppOrigin(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL || process.env.URL;
  if (configured) {
    return configured.replace(/\/$/, "");
  }

  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const forwardedProto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";

  if (forwardedHost && !forwardedHost.startsWith("localhost")) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  if (process.env.NODE_ENV === "production") {
    return SITE_URL;
  }

  return new URL(request.url).origin;
}

export const SITE_TITLE = "Kountt | Event Registration & Gate Check-in";

export const SITE_DESCRIPTION =
  "Create campus event pages in minutes. Students register without an account, pay via UPI with 12-digit UTR verification, and enter with single-use QR passes.";

export const OG_IMAGE = {
  url: "/og-image.webp",
  width: 1919,
  height: 1079,
  alt: "Kountt event registration, UPI verification, and gate check-in",
} as const;

export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
}) {
  return {
    title,
    description,
    ...(path ? { alternates: { canonical: path } } : {}),
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      ...(path ? { url: path } : {}),
      siteName: SITE_NAME,
      type: "website" as const,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [OG_IMAGE.url],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}
