/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_R2_PUBLIC_BASE_URL?: string;
  readonly R2_PUBLIC_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}