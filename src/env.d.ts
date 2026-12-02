/// <reference types="astro/client" />
/** Astro 公开环境变量类型 */
interface ImportMetaEnv {
  /** Google Search Console 站点验证值（可选） */
  readonly PUBLIC_GOOGLE_SITE_VERIFICATION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
