export const SITE = {
  name: "Achell",
  version: "2.0.0",
  url: "https://achell.app",
  // Replace with your live Microsoft Store product ID once published in Partner Center
  microsoftStoreUrl: "https://apps.microsoft.com/detail/achell",
  githubUrl: "https://github.com/achell-app/achell",
  supportEmail: "support@achell.app",
  privacyEmail: "privacy@achell.app",
  osRequirement: "Windows 10 (19041) / Windows 11",
  architectures: "x64 & ARM64",
  ogImage: "/images/achell-og.png",
  logo: "/images/achell-logo.png",
} as const;

export type Locale = "en" | "id";

export function getLocalizedPath(path: string, locale: Locale): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "en") {
    return clean === "/" ? "/" : clean;
  }
  return clean === "/" ? "/id/" : `/id${clean}`;
}
