const KNOWN_LOCALES = new Set([
  "zh-cn",
  "zh-tw",
  "en",
  "ja",
  "ko",
  "fr",
  "de",
  "es",
  "pt",
  "ru",
  "ar",
  "eo",
]);

function localeFromPath(filePath: string | undefined): string {
  if (!filePath) return "zh-cn";
  const norm = filePath.replace(/\\/g, "/");
  const m =
    norm.match(
      /\/(?:content\/)?(?:posts|pages)\/([a-z]{2}(?:-[a-z]{2})?)\//i,
    ) || norm.match(/(?:^|\/)([a-z]{2}(?:-[a-z]{2})?)\/[^/]+\.(?:md|mdx)$/i);
  if (m?.[1] && KNOWN_LOCALES.has(m[1].toLowerCase())) {
    return m[1].toLowerCase();
  }
  return "zh-cn";
}

/**
 * 优先用 frontmatter.locale；否则从路径推断（posts/en/... → en）。
 */
export function resolveMarkdownLocale(
  file: {
    path?: string;
    dirname?: string;
    history?: string[];
    data?: { astro?: { frontmatter?: { locale?: string } } };
  },
  optionsLocale?: string,
): string {
  if (optionsLocale) return optionsLocale;
  const fm = file.data?.astro?.frontmatter?.locale;
  if (fm) return fm;
  const pathCandidates = [
    file.path,
    file.dirname,
    ...(file.history || []),
  ].filter(Boolean) as string[];
  for (const c of pathCandidates) {
    const loc = localeFromPath(c);
    if (loc !== "zh-cn") return loc;
  }
  return "zh-cn";
}
