/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_CLIENT_ID: string;
  // Agrega aquí otras variables si las usas
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}