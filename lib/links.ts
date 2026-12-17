export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** URL pública del sitio, incluida la ruta base. */
export const SITE_URL = ((process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000") + BASE_PATH).replace(/\/$/, "");
