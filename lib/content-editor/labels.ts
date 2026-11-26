/**
 * Human labels for the editor: each content path becomes a section, an optional group (the item
 * of a list) and a field name the club understands. Pure, like core.ts.
 */

export interface FieldDescription {
  section: string;
  /** Set when the field belongs to a list item: its number and Castilian title. */
  group?: string;
  label: string;
  hint?: string;
}

const COMMON_SECTIONS: Record<string, string> = {
  meta: "Google y redes sociales",
  hero: "Cabecera de la página",
  faq: "Preguntas frecuentes",
  faqs: "Preguntas frecuentes",
  faqHeading: "Preguntas frecuentes",
  cta: "Llamada final",
};

const MODULE_SECTIONS: Record<string, Record<string, string>> = {
  home: {
    hero: "Portada",
    philosophy: "Nuestra filosofía",
    history: "Nuestra historia",
    activities: "Qué hacemos",
    centers: "Dónde entrenamos",
    community: "Gorobel en Aiaraldea",
    finalCta: "Llamada final (sale también al final de «El club» y «Comunidad»)",
  },
  activities: { labels: "Textos que se repiten en cada actividad", sections: "Actividades" },
  centers: { labels: "Textos que se repiten en cada centro", centers: "Centros" },
  club: { philosophy: "Nuestra filosofía", history: "Nuestra historia", instagram: "Instagram" },
  community: { projects: "Proyectos", collaborations: "Colaboraciones", news: "Actualidad" },
  contact: {
    formSection: "Formulario",
    form: "Formulario: campos y avisos",
    direct: "Contacto directo",
    centers: "Dónde entrenamos",
  },
  "new-center": { focus: "Qué se entrena", interest: "Lista de interesados", form: "Formulario" },
};

const FIELD_NAMES: Record<string, string> = {
  title: "Título",
  titleLine1: "Título, primera línea",
  titleLine2: "Título, segunda línea",
  heading: "Título",
  faqHeading: "Título",
  label: "Texto pequeño sobre el título",
  eyebrow: "Texto pequeño sobre el título",
  intro: "Introducción",
  lead: "Texto bajo el título",
  body: "Texto",
  text: "Texto",
  description: "Descripción",
  name: "Nombre",
  summary: "Resumen",
  forWho: "Para quién",
  session: "Cómo es una sesión",
  tagsLabel: "Título de la lista",
  audiencesTitle: "Título de la lista",
  q: "Pregunta",
  a: "Respuesta",
  places: "Lugares",
  place: "Lugar (sobre la foto)",
  scroll: "Indicación para bajar",
  badgeValue: "Sello: cifra",
  badgeLabel: "Sello: texto",
  imageAlt: "Descripción de la foto",
  imageAlt1: "Descripción de la primera foto",
  imageAlt2: "Descripción de la segunda foto",
  imageAltPrefix: "Inicio de la descripción de cada foto",
  jumpTo: "Nombre del menú de accesos",
  whatsapp: "Botón de WhatsApp",
  cta: "Botón",
  primary: "Botón principal",
  secondary: "Botón secundario",
  link: "Enlace",
  laudio: "Laudio",
  amurrio: "Amurrio",
  help: "Recuadro de ayuda",
};

/** Names that depend on the object holding the key: a form's "name" is a field label. */
const CONTEXT_NAMES: Record<string, Record<string, string>> = {
  meta: {
    title: "Título en Google y en la pestaña del navegador",
    description: "Descripción en Google",
  },
  labels: {
    forWho: "Título «Para quién»",
    session: "Título «Cómo es una sesión»",
    address: "Título «Dirección»",
    viewActivities: "Botón «Ver actividades»",
    howToGet: "Botón «Cómo llegar»",
    talk: "Botón «Habla con el equipo»",
    schedulesHint: "Nota sobre horarios",
  },
  direct: {
    phoneNote: "Nota bajo el teléfono",
    emailNote: "Nota bajo el email",
    whatsappLabel: "WhatsApp: título",
    whatsappNote: "WhatsApp: nota",
    instagramNote: "Nota bajo Instagram",
  },
  centers: {
    laudioText: "Texto de Laudio",
    amurrioText: "Texto de Amurrio",
    seeCenter: "Botón «Ver el centro»",
    maps: "Botón «Cómo llegar»",
  },
  form: {
    heading: "Título del formulario",
    name: "Nombre: etiqueta",
    namePlaceholder: "Nombre: ejemplo dentro del campo",
    phone: "Teléfono: etiqueta",
    phonePlaceholder: "Teléfono: ejemplo dentro del campo",
    email: "Email: etiqueta",
    emailPlaceholder: "Email: ejemplo dentro del campo",
    interest: "«¿Qué te interesa?»: etiqueta",
    interestPlaceholder: "«¿Qué te interesa?»: texto antes de elegir",
    activities: "Opciones de «¿Qué te interesa?»",
    message: "Mensaje: etiqueta",
    messagePlaceholder: "Mensaje: ejemplo dentro del campo",
    privacyBefore: "Privacidad: texto antes del enlace",
    privacyPrefix: "Privacidad: texto antes del enlace",
    privacyLink: "Privacidad: texto del enlace",
    privacyAfter: "Privacidad: texto después del enlace",
    privacyRequired: "Aviso si no se acepta la privacidad",
    required: "Aviso de campo obligatorio",
    invalidEmail: "Aviso de email no válido",
    submit: "Botón de enviar",
    sending: "Botón mientras se envía",
    submitting: "Botón mientras se envía",
    note: "Nota bajo el botón",
    error: "Aviso si no se han podido guardar los datos",
    successTitle: "Al apuntarse: título",
    successBody: "Al apuntarse: texto",
    errors: "Avisos de error",
    success: "Mensaje enviado",
    failure: "Si no se ha podido enviar",
  },
  errors: {
    required: "Campo obligatorio",
    email: "Email no válido",
    phone: "Teléfono no válido",
    message: "Mensaje demasiado corto",
    privacy: "Privacidad sin aceptar",
  },
  failure: {
    tooMany: "Texto si se envían muchos seguidos",
    call: "Texto antes del teléfono",
  },
};

const ITEM_NOUNS: Record<string, string> = {
  pillars: "Pilar",
  blocks: "Bloque",
  sections: "Actividad",
  centers: "Centro",
  faqs: "Pregunta",
  values: "Valor",
  ideas: "Proyecto",
  points: "Punto",
  tags: "Etiqueta",
  ticker: "Palabra de la cinta",
  audiences: "Destinatario",
  items: "Elemento",
};

/** `items` lists are named after the object that holds them. */
const ITEMS_BY_PARENT: Record<string, string> = { faq: "Pregunta", activities: "Actividad", focus: "Bloque" };

/** Objects whose keys are ids: each option is named by its own (Castilian) text. */
const NAMED_BY_VALUE = new Set(["contact:form.activities"]);

const BUTTON_KEYS = new Set(["cta", "primary", "secondary", "link"]);

const UNSEEN_HINT = "No se ve en la página: lo leen Google y las personas que usan lector de pantalla.";
const META_HINT = "Es lo que aparece en Google y al compartir la página.";
const HINTS: Record<string, string> = {
  imageAlt: UNSEEN_HINT,
  imageAlt1: UNSEEN_HINT,
  imageAlt2: UNSEEN_HINT,
  imageAltPrefix: UNSEEN_HINT,
  jumpTo: UNSEEN_HINT,
};

const isIndex = (segment: string | undefined) => segment !== undefined && /^\d+$/.test(segment);

function child(node: unknown, key: string): unknown {
  return node !== null && typeof node === "object" ? (node as Record<string, unknown>)[key] : undefined;
}

function truncate(text: string, max = 48): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function humanize(key: string): string {
  const words = key.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/[-_]/g, " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function nameFor(parent: string | undefined, key: string): string {
  return (parent && CONTEXT_NAMES[parent]?.[key]) || FIELD_NAMES[key] || humanize(key);
}

function itemName(item: object): string | undefined {
  const { title, name, q } = item as Record<string, unknown>;
  const value = [title, name, q].find((candidate) => typeof candidate === "string" && candidate);
  return value as string | undefined;
}

/**
 * `reference` is the Castilian content of the module: list items are named by their Castilian
 * title in both languages, so the club finds the same item in Castilian and in Basque.
 */
export function describeField(module: string, path: string, reference: unknown): FieldDescription {
  const segments = path.split(".");
  const top = segments[0];
  const section = MODULE_SECTIONS[module]?.[top] ?? COMMON_SECTIONS[top] ?? humanize(top);
  let group: string | undefined;
  let parts: string[] = segments.length === 1 ? [nameFor(undefined, top)] : [];
  let node = child(reference, top);

  for (let i = 1; i < segments.length; i++) {
    const segment = segments[i];
    const parent = segments[i - 1];
    node = child(node, segment);
    if (isIndex(segment)) {
      const noun =
        parent === "items" ? (ITEMS_BY_PARENT[segments[i - 2]] ?? ITEM_NOUNS.items) : (ITEM_NOUNS[parent] ?? "Elemento");
      const number = Number(segment) + 1;
      if (node !== null && typeof node === "object") {
        const name = itemName(node);
        group = name ? `${noun} ${number}: ${truncate(name)}` : `${noun} ${number}`;
        parts = [];
      } else {
        parts.push(`${noun} ${number}`);
      }
      continue;
    }
    if (isIndex(segments[i + 1])) continue;
    if (segment === "label" && BUTTON_KEYS.has(parent)) continue;
    if (NAMED_BY_VALUE.has(`${module}:${segments.slice(0, i).join(".")}`) && typeof node === "string") {
      parts.push(`«${truncate(node)}»`);
      continue;
    }
    parts.push(nameFor(parent, segment));
  }

  const last = segments[segments.length - 1];
  const hint = HINTS[last] ?? (top === "meta" ? META_HINT : undefined);
  return {
    section,
    ...(group ? { group } : {}),
    label: parts.join(" · ") || "Texto",
    ...(hint ? { hint } : {}),
  };
}
