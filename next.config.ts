import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 90],
  },
  async rewrites() {
    // The club builds its founders campaign on Galerna and shows it under its own domain.
    // The page loads ../logo-w.png and ../icons/*, which resolve to the site root here.
    const landing = "https://app.galernamethod.com/gorobel";
    return {
      beforeFiles: [
        { source: "/fundadores", destination: `${landing}/fundadores/` },
        { source: "/logo-w.png", destination: `${landing}/logo-w.png` },
        { source: "/icons/:file", destination: `${landing}/icons/:file` },
      ],
    };
  },
  async redirects() {
    // Old WordPress-era articles: pointed at the closest new article, or the list.
    const oldPosts: Array<[string, string]> = [
      ["sala-musculacion-llodio-2026", "/blog"],
      ["crossfit-principiantes-amurrio", "/blog/empezar-a-entrenar-desde-cero"],
      ["mejor-gimnasio-llodio", "/blog/empezar-a-entrenar-desde-cero"],
      ["kickboxing-beneficios", "/blog"],
      ["crossfit-open-2026-llodio", "/blog"],
    ];
    // URLs of the WordPress site this one replaces (WPML: Basque under /eu with the same slugs).
    const wordpress: Array<[string, string]> = [
      ["/gorobel", "/sobre-nosotros"],
      ["/zer-egiten-dugun", "/que-hacemos"],
      ["/politica-de-privacidad", "/privacidad"],
      ["/gorobel-camp", "/que-hacemos"],
      ["/gorobel-camp-energia-valores-y-diversion-en-estado-puro", "/que-hacemos"],
      ["/jornada-puertas-abiertas", "/contacto"],
      ["/como-es-una-clase-de-boxeo-en-gorobel-los-viernes", "/que-hacemos"],
      ["/boxeo-en-amurrio-exhibicion-pily-flores", "/comunidad"],
      ["/exhibicion-de-boxeo-en-amurrio", "/comunidad"],
      ["/asi-_fue_la_exhibicion_de_boxeo_y_kick_boxing_organizada_por_gorobel_kirol_gunea_llodio", "/comunidad"],
      ["/gorobel-kirol-gunea-se-solidariza-con-las-cardiopatias-congenitas-participando-en-el-reto-8-mila-bihotzez", "/comunidad"],
      ["/resumen-24-1-the-open-de-crossfit-1-03-2024", "/blog"],
      ["/category/:slug*", "/blog"],
      ["/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})/:slug", "/blog"],
    ];
    const wordpressRedirects = wordpress.flatMap(([source, destination]) => [
      { source, destination, permanent: true },
      { source: `/eu${source}`, destination: `/eu${destination}`, permanent: true },
    ]);
    return [
      ...oldPosts.map(([slug, destination]) => ({
        source: `/blog/${slug}`,
        destination,
        permanent: true,
      })),
      ...wordpressRedirects,
    ];
  },
};

export default nextConfig;
