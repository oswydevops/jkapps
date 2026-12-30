import type { Lang } from './i18n';

/** Textos de la interfaz. Los de apps y servicios están en backend/data. */
const es = {
  meta: {
    description:
      'J.K Apps crea aplicaciones móviles, sitios web y sistemas de gestión. Conoce nuestros servicios y descarga nuestras apps.',
    home: 'Soluciones informáticas',
    services: 'Servicios y ofertas',
    apps: 'Aplicaciones',
    app: 'Descargar aplicación',
    notFound: 'Página no encontrada',
  },
  shell: {
    skip: 'Saltar al contenido',
    homeLink: 'J.K Apps, inicio',
    mainNav: 'Principal',
    openMenu: 'Abrir menú',
    closeMenu: 'Cerrar menú',
    language: 'Idioma',
    home: 'Inicio',
    services: 'Servicios',
    apps: 'Aplicaciones',
    quote: 'Pedir cotización',
    tagline: 'soluciones informáticas',
  },
  home: {
    pill: 'Soluciones informáticas',
    title: ['Software hecho', 'para tu negocio'],
    lead: 'Creamos aplicaciones móviles, sitios web y sistemas de gestión a tu medida.',
    seeApps: 'Ver aplicaciones',
    laptop:
      'Laptop en 3D con una página a medio armar. Se gira arrastrando y sus bloques se levantan al pasar el cursor.',
    seeServices: 'Ver servicios y ofertas',
    apps: ['Apps que ya', 'construimos'],
    mascot:
      'Mascota de J.K Apps: una laptop sonriente en 3D que te sigue con la mirada y salta cuando la tocas.',
    steps: ['De la idea', 'a tenerlo funcionando'],
    stepList: [
      { title: 'Conversamos', text: 'Nos cuentas cómo trabajas hoy y qué quieres resolver.' },
      { title: 'Diseñamos', text: 'Ves las pantallas y las corriges antes de programar.' },
      { title: 'Construimos', text: 'Avanzamos por partes que puedes ir probando.' },
      { title: 'Publicamos', text: 'Tu app o tu sitio queda en línea y listo para usarse.' },
    ],
  },
  services: {
    title: ['Servicios', 'y ofertas'],
    lead: 'Construimos la parte que ven tus clientes y la que mueve tu negocio por dentro. Elige un punto de partida y lo ajustamos a lo que necesitas.',
    offers: 'Ofertas',
    custom: 'A tu medida',
    detail: 'Servicios en detalle',
    tech: 'Trabajamos con',
  },
  apps: {
    title: ['Descarga', 'nuestras apps'],
    lead: 'Baja el instalador para Android directamente desde aquí, sin registro.',
    more: (app: string) => `Funciones e instalación de ${app}`,
    phone: (app: string) =>
      `Teléfono en 3D con una recreación de la pantalla de ${app}. Se gira arrastrando.`,
    all: 'Todas las aplicaciones',
    specs: 'Ficha técnica',
    version: 'Versión',
    category: 'Categoría',
    languages: 'Idiomas',
    megabytes: 'MB',
    install: (system: string) => `Cómo instalar en ${system}`,
    missing: 'No encontramos esa aplicación',
    missingText: 'Puede que el enlace esté mal escrito o que ya no se publique.',
    unavailable: 'No disponible',
    beta: 'Fase de pruebas',
    soon: 'Próximamente',
    soonText: (app: string) => `${app} está en camino para Android y iOS.`,
    downloadFor: 'Descargar para',
    download: (app: string, system: string) => `Descargar ${app} para ${system}`,
    started: 'Descarga iniciada',
  },
  notFound: {
    title: 'Esta página no existe',
    text: 'Revisa la dirección o vuelve al inicio para seguir navegando.',
    action: 'Ir al inicio',
  },
  loadError: {
    services: 'No pudimos cargar los servicios. Revisa tu conexión y vuelve a intentarlo.',
    apps: 'No pudimos cargar las aplicaciones. Revisa tu conexión y vuelve a intentarlo.',
    retry: 'Reintentar',
  },
};

export type Texts = typeof es;

const en: Texts = {
  meta: {
    description:
      'J.K Apps builds mobile apps, websites and management systems. See our services and download our apps.',
    home: 'IT solutions',
    services: 'Services and offers',
    apps: 'Apps',
    app: 'Download app',
    notFound: 'Page not found',
  },
  shell: {
    skip: 'Skip to content',
    homeLink: 'J.K Apps, home',
    mainNav: 'Main',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    language: 'Language',
    home: 'Home',
    services: 'Services',
    apps: 'Apps',
    quote: 'Get a quote',
    tagline: 'IT solutions',
  },
  home: {
    pill: 'IT solutions',
    title: ['Software built', 'for your business'],
    lead: 'We create mobile apps, websites and management systems tailored to you.',
    seeApps: 'See our apps',
    laptop:
      '3D laptop with a half-built page. Drag to rotate it; its blocks lift as the cursor passes over them.',
    seeServices: 'See services and offers',
    apps: ['Apps we have', 'already built'],
    mascot:
      'J.K Apps mascot: a smiling 3D laptop that follows you with its eyes and jumps when you tap it.',
    steps: ['From idea', 'to up and running'],
    stepList: [
      { title: 'We talk', text: 'You tell us how you work today and what you want to solve.' },
      { title: 'We design', text: 'You see the screens and correct them before we start coding.' },
      { title: 'We build', text: 'We move forward in parts you can try as we go.' },
      { title: 'We launch', text: 'Your app or website goes live, ready to use.' },
    ],
  },
  services: {
    title: ['Services', 'and offers'],
    lead: 'We build the part your customers see and the part that runs your business behind the scenes. Pick a starting point and we will adapt it to what you need.',
    offers: 'Offers',
    custom: 'Tailored to you',
    detail: 'Services in detail',
    tech: 'We work with',
  },
  apps: {
    title: ['Download', 'our apps'],
    lead: 'Get the Android installer right here, no sign-up needed.',
    more: (app) => `${app} features and installation`,
    phone: (app) => `3D phone with a recreation of the ${app} screen. Drag to rotate it.`,
    all: 'All apps',
    specs: 'Specifications',
    version: 'Version',
    category: 'Category',
    languages: 'Languages',
    megabytes: 'MB',
    install: (system) => `How to install on ${system}`,
    missing: 'We could not find that app',
    missingText: 'The link may be mistyped, or the app may no longer be published.',
    unavailable: 'Not available',
    beta: 'Testing phase',
    soon: 'Coming soon',
    soonText: (app) => `${app} is on its way to Android and iOS.`,
    downloadFor: 'Download for',
    download: (app, system) => `Download ${app} for ${system}`,
    started: 'Download started',
  },
  notFound: {
    title: 'This page does not exist',
    text: 'Check the address or go back to the home page to keep browsing.',
    action: 'Go to home page',
  },
  loadError: {
    services: 'We could not load the services. Check your connection and try again.',
    apps: 'We could not load the apps. Check your connection and try again.',
    retry: 'Try again',
  },
};

const fr: Texts = {
  meta: {
    description:
      'J.K Apps crée des applications mobiles, des sites web et des systèmes de gestion. Découvrez nos services et téléchargez nos applis.',
    home: 'Solutions informatiques',
    services: 'Services et offres',
    apps: 'Applications',
    app: 'Télécharger l’application',
    notFound: 'Page introuvable',
  },
  shell: {
    skip: 'Aller au contenu',
    homeLink: 'J.K Apps, accueil',
    mainNav: 'Principale',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    language: 'Langue',
    home: 'Accueil',
    services: 'Services',
    apps: 'Applications',
    quote: 'Demander un devis',
    tagline: 'solutions informatiques',
  },
  home: {
    pill: 'Solutions informatiques',
    title: ['Des logiciels faits', 'pour votre métier'],
    lead: 'Nous créons des applications mobiles, des sites web et des systèmes de gestion sur mesure.',
    seeApps: 'Voir les applications',
    laptop:
      'Ordinateur portable en 3D avec une page en construction. Faites-le glisser pour le tourner ; ses blocs se soulèvent au passage du curseur.',
    seeServices: 'Voir les services et offres',
    apps: ['Les applis que nous avons', 'déjà créées'],
    mascot:
      'Mascotte de J.K Apps : un ordinateur portable souriant en 3D qui vous suit du regard et saute quand vous le touchez.',
    steps: ['De l’idée', 'à la mise en service'],
    stepList: [
      {
        title: 'Nous discutons',
        text: 'Vous nous expliquez comment vous travaillez et ce que vous voulez résoudre.',
      },
      {
        title: 'Nous concevons',
        text: 'Vous voyez les écrans et les corrigez avant la programmation.',
      },
      {
        title: 'Nous construisons',
        text: 'Nous avançons par étapes que vous pouvez essayer au fur et à mesure.',
      },
      {
        title: 'Nous publions',
        text: 'Votre appli ou votre site est en ligne et prêt à l’emploi.',
      },
    ],
  },
  services: {
    title: ['Services', 'et offres'],
    lead: 'Nous construisons ce que voient vos clients et ce qui fait tourner votre entreprise en coulisses. Choisissez un point de départ et nous l’adaptons à vos besoins.',
    offers: 'Offres',
    custom: 'Sur mesure',
    detail: 'Services en détail',
    tech: 'Nous travaillons avec',
  },
  apps: {
    title: ['Téléchargez', 'nos applis'],
    lead: 'Obtenez l’installateur Android directement ici, sans inscription.',
    more: (app) => `Fonctions et installation de ${app}`,
    phone: (app) =>
      `Téléphone en 3D avec une recréation de l’écran de ${app}. Faites-le glisser pour le tourner.`,
    all: 'Toutes les applications',
    specs: 'Fiche technique',
    version: 'Version',
    category: 'Catégorie',
    languages: 'Langues',
    megabytes: 'Mo',
    install: (system) => `Comment installer sur ${system}`,
    missing: 'Nous n’avons pas trouvé cette application',
    missingText: 'Le lien est peut-être mal écrit ou l’application n’est plus publiée.',
    unavailable: 'Non disponible',
    beta: 'Phase de test',
    soon: 'Bientôt disponible',
    soonText: (app) => `${app} arrive sur Android et iOS.`,
    downloadFor: 'Télécharger pour',
    download: (app, system) => `Télécharger ${app} pour ${system}`,
    started: 'Téléchargement lancé',
  },
  notFound: {
    title: 'Cette page n’existe pas',
    text: 'Vérifiez l’adresse ou revenez à l’accueil pour continuer.',
    action: 'Aller à l’accueil',
  },
  loadError: {
    services: 'Impossible de charger les services. Vérifiez votre connexion et réessayez.',
    apps: 'Impossible de charger les applications. Vérifiez votre connexion et réessayez.',
    retry: 'Réessayer',
  },
};

export const TEXTS: Record<Lang, Texts> = { es, en, fr };
