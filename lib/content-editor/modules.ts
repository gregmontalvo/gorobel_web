/** Pages whose texts the club edits from /admin/textos. Safe to import from client components. */
export const CONTENT_MODULE_IDS = [
  "home",
  "activities",
  "centers",
  "club",
  "community",
  "contact",
  "new-center",
] as const;

export type ContentModuleId = (typeof CONTENT_MODULE_IDS)[number];

export const CONTENT_MODULE_INFO: Record<ContentModuleId, { name: string; path: string }> = {
  home: { name: "Inicio", path: "/" },
  activities: { name: "Qué hacemos", path: "/que-hacemos" },
  centers: { name: "Centros", path: "/centros" },
  club: { name: "El club (sobre nosotros)", path: "/sobre-nosotros" },
  community: { name: "Comunidad", path: "/comunidad" },
  contact: { name: "Contacto", path: "/contacto" },
  "new-center": { name: "Fuerza y barre en Laudio (nuevo gimnasio)", path: "/nuevo-gimnasio" },
};

export function isContentModuleId(value: unknown): value is ContentModuleId {
  return typeof value === "string" && (CONTENT_MODULE_IDS as readonly string[]).includes(value);
}
