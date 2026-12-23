export type Language = 'es' | 'en';
export type ThemeMode = 'dark' | 'light';

export interface EditorialSection {
  id: string;
  label: string;
  shortTitle: string;
}

export type ArticleBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'quote'; text: string }
  | {
      type: 'image';
      src: string;
      alt: string;
      caption?: string;
      width?: number;
      height?: number;
    }
  | { type: 'list'; items: string[] };

export interface PostItem {
  id: string;
  slug: string;
  canonicalSlug: string;
  category: string;
  readTime: string;
  date: string;
  publishedAt: string;
  displayDate: string;
  author: string;
  isDemo?: boolean;
  tags: string[];
  relatedConcepts: string[];
  coverImage: string;
  coverAlt: string;
  coverCaption?: string;
  title: string;
  subtitle: string;
  metaDescription: string;
  content: ArticleBlock[];
}

export const BLOG_POST_SLUGS: Record<string, string> = {
  'post-01': 'experimentamos-la-realidad-o-la-interpretamos',
  'post-02': 'quien-esta-observando-tus-pensamientos',
  'post-03': 'el-ego-la-identidad-que-creemos-ser',
  'post-04': 'la-atencion-aquello-a-lo-que-damos-existencia',
  'post-05': 'el-papel-de-las-creencias-en-nuestra-percepcion',
  'post-06': 'la-consciencia-y-el-misterio-de-observar',
};

const LEGACY_POST_SLUGS: Record<string, string> = {
  'por-que-dos-personas-viven-el-mismo-hecho-de-formas-opuestas': 'post-01',
  'la-atencion-como-recurso-escaso-en-la-era-del-ruido-digital': 'post-04',
  'preguntas-incomodas-para-reevaluar-tus-certezas-cotidianas': 'post-03',
  'el-silencio-como-herramienta-para-escuchar-lo-que-ya-piensas': 'post-02',
  'memoria-selectiva-como-editamos-el-pasado-sin-darnos-cuenta': 'post-05',
  'habitar-el-presente-cuando-la-mente-siempre-se-adelanta': 'post-06',
};

export function getPostPath(postId: string): string {
  const slug = BLOG_POST_SLUGS[postId];
  return slug ? `/blog/${slug}/` : '/blog/';
}

export function getPostIdBySlug(slug: string): string | null {
  const match = Object.entries(BLOG_POST_SLUGS).find(([, s]) => s === slug);
  if (match) return match[0];
  return LEGACY_POST_SLUGS[slug] ?? null;
}

export interface LegalDocument {
  id: 'privacidad' | 'aviso-legal' | 'cookies' | 'sitemap';
  eyebrow: string;
  title: string;
  updatedAt: string;
  sections: {
    heading: string;
    paragraphs: string[];
    list?: string[];
  }[];
}

export interface ExplorationArea {
  id: string;
  categoryKey: string;
  eyebrow: string;
  title: string;
  titleAccent: string;
  subtitle: string;
  copy: string;
  topicsLabel: string;
  topics: string;
  cta: string;
}

export interface SocialChannelItem {
  id: 'tiktok' | 'instagram' | 'youtube';
  name: string;
  role: string;
  description: string;
  url: string;
  ctaLabel: string;
  pendingLabel: string;
}

export interface LocalizedContent {
  meta: {
    brandLabel: string;
    homeAriaLabel: string;
    skipLabel: string;
    dotNavAria: string;
    dotNavGoTo: string;
    headerNavLeftAria: string;
    headerNavRightAria: string;
    mobileNavAria: string;
    openMenu: string;
    closeMenu: string;
    langSwitchAria: string;
    themeToLight: string;
    themeToDark: string;
  };
  nav: {
    home: string;
    blog: string;
    experiments: string;
    about: string;
    aboutErick: string;
    aboutEditorial: string;
    pillars: string;
    book: string;
    project: string;
    community: string;
    bookFull: string;
  };
  sections: EditorialSection[];
  hero: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    lead: string;
    ctaPrimary: string;
    ctaSecondary: string;
    scrollAria: string;
    scrollLabel: string;
    isotipoAlt: string;
  };
  purpose: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    paragraphs: string[];
    cta: string;
  };
  areas: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    items: ExplorationArea[];
  };
  blog: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    lead: string;
    viewAll: string;
    readEssay: string;
    allCategories: string;
    archiveEyebrow: string;
    archiveTitleStart: string;
    archiveTitleAccent: string;
    archiveLead: string;
    archiveMetaTitle: string;
    archiveMetaDescription: string;
    searchPlaceholder: string;
    searchAria: string;
    sortNewest: string;
    sortOldest: string;
    sortAria: string;
    demoNote: string;
    demoBadge: string;
    authorPrefix: string;
    relatedConceptsTitle: string;
    recommendedTitle: string;
    breadcrumbHome: string;
    breadcrumbBlog: string;
    backToBlog: string;
    backToHome: string;
    emptyCategory: string;
    featuredLabel: string;
    previewLabel: string;
    archiveCountLabel: string;
  };
  experimentsSection: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    lead: string;
    cta: string;
  };
  book: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    subtitle: string;
    lead: string;
    copy: string;
    highlights: [string, string, string];
    cta: string;
    secondaryCta: string;
    coverAria: string;
    coverAlt: string;
  };
  social: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    lead: string;
    cta: string;
    channels: SocialChannelItem[];
  };
  author: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    subtitle: string;
    role: string;
    paragraphs: string[];
    ctaProfile: string;
    ctaAuthor: string;
    ctaSite: string;
    isotipoAlt: string;
  };
  start: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    copyStart: string;
    copyBook: string;
    copyEnd: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  community: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    copy: string;
    placeholder: string;
    emailAria: string;
    consentPrefix: string;
    consentLink: string;
    consentSuffix: string;
    cta: string;
    submitting: string;
    errorInvalid: string;
    errorConsent: string;
    notConfiguredNotice: string;
    successPrefix: string;
    successSuffix: string;
    errorSubmit: string;
    secondaryLink: string;
  };
  drawer: {
    readerAria: string;
    close: string;
    interestedTitle: string;
    readBookCta: string;
    nextEssay: string;
  };
  footer: {
    logoAria: string;
    tagline: string;
    exploreTitle: string;
    exploreHome: string;
    exploreBlog: string;
    exploreExperiments: string;
    exploreBook: string;
    exploreAboutErick: string;
    exploreEditorial: string;
    exploreCommunity: string;
    connectTitle: string;
    connectTiktok: string;
    connectInstagram: string;
    connectYoutube: string;
    connectAmazon: string;
    connectWaitlist: string;
    legalTitle: string;
    legalPrivacy: string;
    legalNotice: string;
    legalCookies: string;
    legalSitemap: string;
    rights: string;
    backToTop: string;
    backToTopAria: string;
    copyrightLine: string;
    designerPrefix: string;
    designerName: string;
  };
  pages: {
    experiments: {
      metaTitle: string;
      metaDescription: string;
      breadcrumb: string;
      eyebrow: string;
      titleStart: string;
      titleAccent: string;
      lead: string;
      categoriesLabel: string;
      categories: {
        id: string;
        label: string;
        experimentKey: 'optical' | 'attention' | 'memory';
        summary: string;
      }[];
      attentionTest: {
        eyebrow: string;
        title: string;
        lead: string;
        startBtn: string;
        resetBtn: string;
        instruction: string;
        question: string;
        scoreLabel: string;
        resultRight: string;
        resultMissed: string;
        explanation: string;
        targetWord: string;
        items: { word: string; countTarget: boolean }[];
      };
      memoryTest: {
        eyebrow: string;
        title: string;
        lead: string;
        phaseStudyTitle: string;
        phaseStudyHint: string;
        readyBtn: string;
        phaseRecallTitle: string;
        phaseRecallHint: string;
        checkBtn: string;
        replayBtn: string;
        studyWords: string[];
        testWords: { word: string; wasInList: boolean; isLure?: boolean }[];
        resultTitle: string;
        lureCaught: string;
        lureAvoided: string;
        explanation: string;
      };
      nextStepsEyebrow: string;
      nextStepsTitle: string;
      ctaBlog: string;
      ctaEditorial: string;
    };
    aboutErick: {
      metaTitle: string;
      metaDescription: string;
      eyebrow: string;
      titleStart: string;
      titleAccent: string;
      role: string;
      subtitle: string;
      introParagraphs: string[];
      portraitAlt: string;
      portraitNote: string;
      trajectoryEyebrow: string;
      trajectoryTitle: string;
      trajectory: {
        period: string;
        heading: string;
        body: string;
      }[];
      themesEyebrow: string;
      themesTitle: string;
      themes: {
        num: string;
        title: string;
        desc: string;
      }[];
      perspectivesEyebrow: string;
      perspectivesTitle: string;
      perspectivesLead: string;
      perspectives: {
        label: string;
        desc: string;
      }[];
      principlesEyebrow: string;
      principlesTitle: string;
      principles: string[];
      manifestoEyebrow: string;
      manifestoTitle: string;
      manifestoParagraphs: string[];
      philosophyQuote: string;
      ctaBlog: string;
      socialEyebrow: string;
      socialTitleStart: string;
      socialTitleAccent: string;
      socialCopy: string;
      socialCta: string;
      linkEditorial: string;
      linkBook: string;
      linkCommunity: string;
    };
    editorial: {
      metaTitle: string;
      metaDescription: string;
      eyebrow: string;
      titleStart: string;
      titleAccent: string;
      subtitle: string;
      manifestoEyebrow: string;
      manifestoTitle: string;
      manifestoParagraphs: string[];
      manifestoQuote: string;
      pillarsEyebrow: string;
      pillarsTitle: string;
      pillars: {
        num: string;
        title: string;
        lead: string;
        body: string;
      }[];
      perspectivesEyebrow: string;
      perspectivesTitle: string;
      perspectivesNote: string;
      perspectives: {
        name: string;
        desc: string;
      }[];
      nextStepsEyebrow: string;
      nextStepsTitle: string;
      linkAuthorTitle: string;
      linkAuthorDesc: string;
      linkBookTitle: string;
      linkBookDesc: string;
      linkCommunityTitle: string;
      linkCommunityDesc: string;
    };
    bookLanding: {
      metaTitle: string;
      metaDescription: string;
      breadcrumb: string;
      eyebrow: string;
      pageTitleStart: string;
      pageTitleAccent: string;
      pageLead: string;
      titleStart: string;
      titleAccent: string;
      subtitle: string;
      authorLabel: string;
      lead: string;
      ctaBuy: string;
      ctaAuthor: string;
      synopsisEyebrow: string;
      synopsisTitle: string;
      synopsisParagraphs: string[];
      synopsisQuote: string;
      forWhoEyebrow: string;
      forWhoTitle: string;
      forWhoItems: string[];
      insideEyebrow: string;
      insideTitle: string;
      insideItems: {
        num: string;
        title: string;
        desc: string;
      }[];
      upcomingEyebrow: string;
      upcomingTitle: string;
      upcomingCopy: string;
      closingTitle: string;
      closingCopy: string;
      closingCta: string;
    };
    communityPage: {
      metaTitle: string;
      metaDescription: string;
      eyebrow: string;
      titleStart: string;
      titleAccent: string;
      lead: string;
      stepLabel: string;
      ofLabel: string;
      prev: string;
      next: string;
      submit: string;
      submitting: string;
      step1: {
        eyebrow: string;
        title: string;
        hint: string;
        options: string[];
        errorRequired: string;
      };
      step2: {
        eyebrow: string;
        title: string;
        hint: string;
        options: string[];
        errorRequired: string;
      };
      step3: {
        eyebrow: string;
        title: string;
        hint: string;
        placeholder: string;
        optionalTag: string;
      };
      step4: {
        eyebrow: string;
        title: string;
        nameLabel: string;
        namePlaceholder: string;
        emailLabel: string;
        emailPlaceholder: string;
        consentPrefix: string;
        consentLink: string;
        consentSuffix: string;
        errorName: string;
        errorEmail: string;
        errorConsent: string;
      };
      success: {
        eyebrow: string;
        title: string;
        message: string;
        backHome: string;
        goBlog: string;
      };
      errorSubmit: string;
    };
  };
  posts: PostItem[];
  legalDocs: Record<'privacidad' | 'aviso-legal' | 'cookies' | 'sitemap', LegalDocument>;
}

// Clave de Web3Forms / endpoint configurable para newsletter y formularios
export const WEB3FORMS_ACCESS_KEY: string =
  import.meta.env?.VITE_WEB3FORMS_KEY || '';

export const NEWSLETTER_ENDPOINT: string =
  import.meta.env?.VITE_NEWSLETTER_ENDPOINT || '';

export const SITE_DATA = {
  brandName: 'Percepción Universal',
  domain: 'percepcionuniversal.com',
  url: 'https://percepcionuniversal.com',
  email: 'contacto@percepcionuniversal.com',
  year: 2026,
  tiktokHandle: '@percepcionuniversal',
  links: {
    tiktok: 'https://www.tiktok.com/@percepcionuniversal',
    instagram: import.meta.env?.VITE_INSTAGRAM_URL || '',
    youtube: import.meta.env?.VITE_YOUTUBE_URL || '',
    amazonBook:
      'https://www.amazon.com.au/CLAVE-VIBRACI%C3%93N-CONCIENCIA-CREACI%C3%93N-CONSCIENTE-ebook/dp/B0FXNC6ZQC?ref_=ast_author_mpb',
    amazonAuthor:
      'https://www.amazon.com.au/stores/Erick-Navarrete/author/B0F9SJG9Y8?ref=ap_rdr&shoppingPortalEnabled=true',
    authorSite: 'https://www.ericknavarrete.com',
  },
  assets: {
    darkHorizontal: '/assets/brand/logo-dark-horizontal.png',
    darkStacked: '/assets/brand/logo-dark-stacked.png',
    darkIsotipo: '/assets/brand/isotipo-dark.png',
    lightStacked: '/assets/brand/logo-light-stacked.png',
    lightIsotipo: '/assets/brand/isotipo-light.png',
    bookCover: 'https://m.media-amazon.com/images/I/61QvVXCq8IL._SL1500_.jpg',
  },
} as const;

const ES_POSTS: PostItem[] = [
  {
    id: 'post-01',
    slug: 'experimentamos-la-realidad-o-la-interpretamos',
    canonicalSlug: 'experimentamos-la-realidad-o-la-interpretamos',
    category: 'Percepción',
    readTime: '6 min',
    date: 'Ensayo de demostración',
    publishedAt: '2026-12-20',
    displayDate: '20 dic 2026',
    author: 'Erick Navarrete',
    isDemo: true,
    tags: ['Psicología', 'Percepción', 'Sesgos cognitivos', 'Realidad'],
    relatedConcepts: ['Filtro perceptual', 'Sesgos de interpretación', 'Observación'],
    coverImage: '/src/assets/images/essay_perception_cover_1797799691999.jpg',
    coverAlt: 'Composición minimalista en blanco y negro sobre la percepción humana',
    coverCaption: 'Un mismo estímulo proyectado en dos marcos internos distintos.',
    title: '¿Experimentamos la realidad o la interpretamos?',
    subtitle:
      'Antes de que un hecho se convierta en experiencia, atraviesa nuestra memoria, nuestro estado emocional y las expectativas desde las que miramos.',
    metaDescription:
      'Ensayo sobre la diferencia entre los hechos y nuestra interpretación perceptual: cómo la mente filtra el mundo que creemos observar directamente.',
    content: [
      {
        type: 'paragraph',
        text: 'Dos personas comparten exactamente la misma conversación, en la misma habitación y frente a las mismas palabras. Una sale aliviada, convencida de haber sido escuchada. La otra regresa a casa con una sensación de rechazo. Si el acontecimiento exterior fue idéntico, ¿en qué punto se bifurcó la experiencia?',
      },
      {
        type: 'paragraph',
        text: 'Tendemos a imaginar nuestros sentidos como cámaras neutras que registran el mundo sin alterarlo. Sin embargo, tanto la psicología cognitiva como la observación cotidiana muestran que percibir no es recibir datos en bruto: es construir un modelo rápido que permita dar sentido a lo que ocurre.',
      },
      {
        type: 'heading',
        text: 'El filtro que opera en silencio',
      },
      {
        type: 'paragraph',
        text: 'Lo más complejo de la percepción es que tiende a ocultar su propio mecanismo. Cuando reaccionamos con sospecha, enfado o alivio, rara vez pensamos: "estoy interpretando esta escena desde mi historia previa". Lo vivimos como certeza inmediata: "esto es así, cualquiera lo vería".',
      },
      {
        type: 'quote',
        text: 'No discutimos tanto por lo que sucedió, sino por la versión que cada mente consideró evidente.',
      },
      {
        type: 'paragraph',
        text: 'Desde la psicología, los sesgos de confirmación y atribución explican buena parte de este fenómeno: la mente busca coherencia con lo que ya espera encontrar. Desde la filosofía, la distinción entre lo que existe y el modo en que aparece ante un sujeto abre una pregunta central sobre los límites de nuestra certeza.',
      },
      {
        type: 'heading',
        text: 'Introducir una pausa entre estímulo y relato',
      },
      {
        type: 'paragraph',
        text: 'Cuestionar la propia interpretación no significa dudar de todo ni negar los hechos objetivos. Significa aprender a distinguir dónde termina lo que ocurrió y dónde empieza el comentario automático que añadimos encima.',
      },
      {
        type: 'list',
        items: [
          'Describir los hechos observables sin adjetivos antes de sacar una conclusión.',
          'Preguntar qué estado físico o emocional traías antes de entrar en la escena.',
          'Considerar al menos otra lectura plausible del mismo acontecimiento.',
        ],
      },
      {
        type: 'paragraph',
        text: 'En esa pequeña grieta entre observar e interpretar aparece una libertad práctica: dejar de obedecer cada primer impulso como si fuera la única lectura posible.',
      },
    ],
  },
  {
    id: 'post-02',
    slug: 'quien-esta-observando-tus-pensamientos',
    canonicalSlug: 'quien-esta-observando-tus-pensamientos',
    category: 'Consciencia',
    readTime: '5 min',
    date: 'Ensayo de demostración',
    publishedAt: '2026-12-18',
    displayDate: '18 dic 2026',
    author: 'Erick Navarrete',
    isDemo: true,
    tags: ['Consciencia', 'Mente', 'Observador', 'Introspección'],
    relatedConcepts: ['Metacognición', 'Identificación mental', 'Atención'],
    coverImage: '/src/assets/images/essay_silence_cover_1797801561061.jpg',
    coverAlt: 'Superficie de agua oscura en calma con una onda concéntrica bajo luz tenue',
    coverCaption: 'Cuando la superficie se aquieta, distinguir el movimiento del observador resulta más claro.',
    title: '¿Quién está observando tus pensamientos?',
    subtitle:
      'En el instante en que notas que estás pensando algo, aparece una distancia sutil entre el pensamiento y aquello que se da cuenta de él.',
    metaDescription:
      'Exploración filosófica y psicológica sobre la capacidad de observar nuestros propios pensamientos sin confundirnos por completo con ellos.',
    content: [
      {
        type: 'paragraph',
        text: 'Pasamos gran parte del día hablando con nosotros mismos en silencio. Planeamos, repasamos conversaciones pasadas, anticipamos problemas o evaluamos lo que hacemos. Y casi siempre asumimos que somos exactamente esa voz que narra sin descanso.',
      },
      {
        type: 'paragraph',
        text: 'Sin embargo, basta un segundo de atención deliberada para notar algo llamativo: si puedes darte cuenta de que ha aparecido un pensamiento de preocupación o de impaciencia, entonces hay una diferencia funcional entre el pensamiento observado y la capacidad de observarlo.',
      },
      {
        type: 'heading',
        text: 'La distancia que cambia la relación con la mente',
      },
      {
        type: 'paragraph',
        text: 'En psicología contemporánea se estudia esta capacidad bajo el concepto de metacognición o descentramiento: poder mirar un evento mental como un evento transitorio y no como una orden indiscutible. En tradiciones filosóficas y contemplativas antiguas se planteó una pregunta equivalente desde la experiencia directa: qué permanece presente cuando los contenidos mentales cambian.',
      },
      {
        type: 'quote',
        text: 'Notar un pensamiento ya es haber salido un paso fuera de su inercia.',
      },
      {
        type: 'paragraph',
        text: 'Diferenciar estas perspectivas importa: la ciencia describe correlatos cerebrales y procesos cognitivos; la experiencia subjetiva explora cómo se siente habitar esa lucidez desde dentro. No se contradicen ni necesitan mezclarse de forma confusa.',
      },
      {
        type: 'heading',
        text: 'Observar sin convertirlo en combate',
      },
      {
        type: 'paragraph',
        text: 'Observar no es vaciar la mente por la fuerza. Es reconocer el tránsito mental con suficiente serenidad como para no creer todo lo que aparece en pantalla automáticamente.',
      },
    ],
  },
  {
    id: 'post-03',
    slug: 'el-ego-la-identidad-que-creemos-ser',
    canonicalSlug: 'el-ego-la-identidad-que-creemos-ser',
    category: 'Existencia',
    readTime: '6 min',
    date: 'Ensayo de demostración',
    publishedAt: '2026-12-16',
    displayDate: '16 dic 2026',
    author: 'Erick Navarrete',
    isDemo: true,
    tags: ['Filosofía', 'Identidad', 'Existencia', 'Psicología'],
    relatedConcepts: ['Narrativa personal', 'Ego funcional', 'Autoconocimiento'],
    coverImage: '/src/assets/images/essay_questions_cover_1797799693325.jpg',
    coverAlt: 'Arquitectura minimalista en escala de grises evocando estructura e identidad',
    coverCaption: 'La identidad que defendemos suele ser una construcción acumulada en el tiempo.',
    title: 'El ego: la identidad que creemos ser',
    subtitle:
      'Construimos una imagen de nosotros mismos para orientarnos en el mundo, pero a menudo terminamos defendiendo esa imagen como si fuera nuestra totalidad.',
    metaDescription:
      'Una mirada sobria al concepto de ego e identidad: para qué sirve la narrativa personal y en qué momento empieza a limitarnos.',
    content: [
      {
        type: 'paragraph',
        text: 'Cuando alguien pronuncia nuestro nombre o cuestiona una opinión que valoramos, algo en nuestro interior se tensa casi al instante. No reacciona únicamente el cuerpo físico; reacciona una idea compleja de quiénes creemos ser.',
      },
      {
        type: 'paragraph',
        text: 'A menudo se habla del ego como un enemigo que habría que eliminar. Pero desde una mirada psicológica equilibrada, contar con un sentido de identidad resulta indispensable para recordar nuestra historia, asumir compromisos y relacionarnos con otros.',
      },
      {
        type: 'heading',
        text: 'Cuando el mapa se confunde con el territorio',
      },
      {
        type: 'paragraph',
        text: 'El problema surge cuando esa construcción biográfica —hecha de logros, heridas, etiquetas y comparaciones— deja de funcionar como una herramienta práctica y se vuelve una armadura rígida que debemos proteger a toda costa.',
      },
      {
        type: 'quote',
        text: 'Confundimos proteger nuestra imagen con cuidar nuestra existencia.',
      },
      {
        type: 'paragraph',
        text: 'Si definimos nuestra identidad únicamente por tener razón, por un rol laboral o por la aprobación externa, cualquier cambio de circunstancia se experimenta como una amenaza existencial. La filosofía y la espiritualidad reflexiva coinciden aquí en una invitación prudente: revisar periódicamente qué partes de nuestra identidad elegimos y cuáles simplemente heredamos sin cuestionar.',
      },
    ],
  },
  {
    id: 'post-04',
    slug: 'la-atencion-aquello-a-lo-que-damos-existencia',
    canonicalSlug: 'la-atencion-aquello-a-lo-que-damos-existencia',
    category: 'Consciencia',
    readTime: '5 min',
    date: 'Ensayo de demostración',
    publishedAt: '2026-12-14',
    displayDate: '14 dic 2026',
    author: 'Erick Navarrete',
    isDemo: true,
    tags: ['Atención', 'Consciencia', 'Presencia', 'Psicología'],
    relatedConcepts: ['Atención selectiva', 'Ruido digital', 'Experiencia subjetiva'],
    coverImage: '/src/assets/images/essay_attention_cover_1797799694056.jpg',
    coverAlt: 'Luz y sombra geométrica minimalista simbolizando el foco de atención',
    coverCaption: 'Aquello que enfocamos ocupa el centro de nuestra experiencia consciente.',
    title: 'La atención: aquello a lo que damos existencia en nuestra experiencia',
    subtitle:
      'Aunque ocurren miles de estímulos a la vez, solo aquello que recibe nuestra atención adquiere peso real en nuestra vida vivida.',
    metaDescription:
      'Reflexión sobre el papel de la atención selectiva en la construcción de la experiencia cotidiana y la calidad de nuestra vida mental.',
    content: [
      {
        type: 'paragraph',
        text: 'En cualquier segundo, tu entorno ofrece más información de la que puedes procesar: sonidos lejanos, temperatura del aire, sensaciones corporales, tareas pendientes y recuerdos sueltos. Sin embargo, tu experiencia consciente solo ilumina una fracción mínima de ese conjunto.',
      },
      {
        type: 'paragraph',
        text: 'Decir que la atención da existencia a algo en nuestra experiencia no es una afirmación mágica sobre la materia física; es una observación rigurosa sobre la fenomenología humana. Aquello a lo que no prestas atención puede existir fuera de ti, pero prácticamente no existe dentro de tu vivencia.',
      },
      {
        type: 'heading',
        text: 'La economía silenciosa de tu foco',
      },
      {
        type: 'paragraph',
        text: 'Vivimos rodeados de sistemas diseñados para capturar nuestra atención antes de que decidamos dónde colocarla. Si pasamos horas entrenando el foco en la comparación, la urgencia o la distracción fragmentada, el tono general de nuestra jornada se moldea alrededor de esos mismos estímulos.',
      },
      {
        type: 'quote',
        text: 'La calidad de nuestra experiencia cotidiana se parece mucho a la suma de aquello a lo que atendemos sin darnos cuenta.',
      },
      {
        type: 'paragraph',
        text: 'Recuperar cierta soberanía sobre la atención empieza con gestos pequeños y verificables: terminar una lectura sin saltar de pantalla, escuchar a alguien sin preparar una respuesta inmediata o notar dónde se desvía la mente cuando aparece el silencio.',
      },
    ],
  },
  {
    id: 'post-05',
    slug: 'el-papel-de-las-creencias-en-nuestra-percepcion',
    canonicalSlug: 'el-papel-de-las-creencias-en-nuestra-percepcion',
    category: 'Percepción',
    readTime: '6 min',
    date: 'Ensayo de demostración',
    publishedAt: '2026-12-12',
    displayDate: '12 dic 2026',
    author: 'Erick Navarrete',
    isDemo: true,
    tags: ['Creencias', 'Percepción', 'Memoria', 'Sesgos'],
    relatedConcepts: ['Marcos mentales', 'Memoria constructiva', 'Certezas'],
    coverImage: '/src/assets/images/essay_memory_cover_1797801559616.jpg',
    coverAlt: 'Paneles de vidrio traslúcidos entre niebla suave generando reflejos superpuestos',
    coverCaption: 'Las creencias actúan como lentes semitransparentes frente a cada experiencia nueva.',
    title: 'El papel de las creencias en nuestra percepción del mundo',
    subtitle:
      'No solo creemos en lo que vemos; con frecuencia vemos y recordamos exactamente aquello que confirma lo que ya creíamos.',
    metaDescription:
      'Cómo las creencias adquiridas condicionan lo que percibimos, recordamos y consideramos posible en la vida cotidiana.',
    content: [
      {
        type: 'paragraph',
        text: 'Solemos pensar que primero reunimos pruebas neutras y después formamos nuestras creencias. Pero la mente opera muchas veces en sentido inverso: las creencias previas actúan como criterios de selección que deciden qué detalles notamos, qué olvidamos y qué explicaciones nos resultan verosímiles.',
      },
      {
        type: 'paragraph',
        text: 'Esto ocurre tanto en ideas sobre el mundo como en creencias íntimas sobre nosotros mismos: lo que consideramos imposible, el tipo de intenciones que atribuimos a los demás o los relatos repetidos sobre nuestro pasado.',
      },
      {
        type: 'heading',
        text: 'Creencias explícitas y creencias invisibles',
      },
      {
        type: 'paragraph',
        text: 'Las creencias más influyentes rara vez son las que declaramos en voz alta. Suelen ser supuestos tácitos aprendidos temprano que nunca volvimos a revisar. Como no los cuestionamos, ni siquiera parecen creencias: parecen descripción directa de la realidad.',
      },
      {
        type: 'quote',
        text: 'Una creencia examinada se convierte en hipótesis; una creencia invisible funciona como destino automático.',
      },
      {
        type: 'paragraph',
        text: 'Revisar una creencia no exige sustituirla por otra más cómoda. Exige preguntarse con honestidad de dónde proviene, qué evidencias reales la respaldan hoy y qué posibilidades deja fuera de nuestro campo visual.',
      },
    ],
  },
  {
    id: 'post-06',
    slug: 'la-consciencia-y-el-misterio-de-observar',
    canonicalSlug: 'la-consciencia-y-el-misterio-de-observar',
    category: 'Existencia',
    readTime: '6 min',
    date: 'Ensayo de demostración',
    publishedAt: '2026-12-09',
    displayDate: '9 dic 2026',
    author: 'Erick Navarrete',
    isDemo: true,
    tags: ['Consciencia', 'Filosofía', 'Espiritualidad', 'Existencia'],
    relatedConcepts: ['Experiencia subjetiva', 'Sentido', 'Asombro'],
    coverImage: '/src/assets/images/essay_presence_cover_1797801560670.jpg',
    coverAlt: 'Haz de luz natural descendiendo en una estancia minimalista de piedra en penumbra',
    coverCaption: 'Habitar la pregunta abierta sin reducir el misterio a respuestas apresuradas.',
    title: 'La consciencia y el misterio de observar',
    subtitle:
      'Sabemos describir muchos procesos físicos del cerebro, pero el hecho mismo de que exista una experiencia interior sigue siendo una de las preguntas más fascinantes de nuestra existencia.',
    metaDescription:
      'Reflexión sobre el fenómeno de la consciencia, el diálogo entre ciencia, filosofía y espiritualidad, y el valor de sostener preguntas abiertas.',
    content: [
      {
        type: 'paragraph',
        text: 'Es tan habitual estar despiertos, sentir el peso del cuerpo o percibir el paso del tiempo que casi olvidamos lo extraordinario que resulta tener experiencia subjetiva. No somos únicamente mecanismos que procesan señales; algo se experimenta desde dentro.',
      },
      {
        type: 'paragraph',
        text: 'La neurociencia avanza cada década en cartografiar qué áreas cerebrales se correlacionan con la percepción, la memoria o la vigilia. Al mismo tiempo, la filosofía de la mente sigue señalando por qué explicar la mecánica física no agota todavía la pregunta sobre cómo aparece la vivencia consciente.',
      },
      {
        type: 'heading',
        text: 'Diferenciar conocimiento e interpretación',
      },
      {
        type: 'paragraph',
        text: 'Aquí conviene mantener rigor y humildad. La ciencia aporta evidencia verificable y límites saludables contra el autoengaño; la filosofía aclara conceptos; y la espiritualidad —entendida sin dogmas— atiende a la dimensión vivencial de sentido, conexión y asombro frente al hecho de existir.',
      },
      {
        type: 'quote',
        text: 'Aprender a sostener un misterio sin llenarlo de certezas apresuradas es una forma madura de lucidez.',
      },
      {
        type: 'paragraph',
        text: 'Quizás la consciencia no sea un tema que se agote en definiciones. Es el espacio desde el que formulamos cualquier pregunta, miramos el mundo y descubrimos qué significa estar vivos.',
      },
    ],
  },
];

const EN_POSTS: PostItem[] = [
  {
    id: 'post-01',
    slug: 'do-we-experience-reality-or-interpret-it',
    canonicalSlug: 'experimentamos-la-realidad-o-la-interpretamos',
    category: 'Perception',
    readTime: '6 min',
    date: 'Demo essay',
    publishedAt: '2026-12-20',
    displayDate: 'Dec 20, 2026',
    author: 'Erick Navarrete',
    isDemo: true,
    tags: ['Psychology', 'Perception', 'Cognitive biases', 'Reality'],
    relatedConcepts: ['Perceptual filter', 'Interpretation bias', 'Observation'],
    coverImage: '/src/assets/images/essay_perception_cover_1797799691999.jpg',
    coverAlt: 'Minimalist monochrome composition illustrating human perception',
    coverCaption: 'A single stimulus projected through two distinct inner frames.',
    title: 'Do we experience reality or interpret it?',
    subtitle:
      'Before an event becomes lived experience, it passes through our memory, emotional state, and the expectations from which we look.',
    metaDescription:
      'An essay on the gap between raw facts and perceptual interpretation—and how our mind filters the world we assume we see directly.',
    content: [
      {
        type: 'paragraph',
        text: 'Two people share the exact same conversation in the same room with the exact same words. One walks away relieved, feeling understood. The other goes home feeling quietly dismissed. If the outward event was identical, where did their experiences split?',
      },
      {
        type: 'paragraph',
        text: 'We like to picture our senses as neutral cameras recording reality untouched. Yet cognitive psychology and everyday observation show that perceiving is not passive reception—it is rapid model-building aimed at making sense of what happens.',
      },
      {
        type: 'heading',
        text: 'The filter that hides itself',
      },
      {
        type: 'paragraph',
        text: 'The trickiest aspect of perception is that it conceals its own mechanism. When we react with suspicion or frustration, we rarely think: "I am interpreting this through my history." We think: "This is simply how things are."',
      },
      {
        type: 'quote',
        text: 'We rarely argue over what happened, only over the version each mind considered obvious.',
      },
      {
        type: 'paragraph',
        text: 'Introducing a short pause between stimulus and verdict does not mean doubting objective reality—it means noticing where facts end and automatic commentary begins.',
      },
    ],
  },
  {
    id: 'post-02',
    slug: 'who-is-observing-your-thoughts',
    canonicalSlug: 'quien-esta-observando-tus-pensamientos',
    category: 'Consciousness',
    readTime: '5 min',
    date: 'Demo essay',
    publishedAt: '2026-12-18',
    displayDate: 'Dec 18, 2026',
    author: 'Erick Navarrete',
    isDemo: true,
    tags: ['Consciousness', 'Mind', 'Observer', 'Introspection'],
    relatedConcepts: ['Metacognition', 'Mental identification', 'Attention'],
    coverImage: '/src/assets/images/essay_silence_cover_1797801561061.jpg',
    coverAlt: 'Still dark water surface with a single concentric ripple under soft light',
    coverCaption: 'When the surface quiets, distinguishing movement from awareness becomes clearer.',
    title: 'Who is observing your thoughts?',
    subtitle:
      'The moment you notice you are thinking a thought, a quiet space opens between the thought itself and the awareness noticing it.',
    metaDescription:
      'A psychological and philosophical reflection on observing your own thoughts without automatically identifying with every inner voice.',
    content: [
      {
        type: 'paragraph',
        text: 'We spend much of the day in silent conversation with ourselves—rehearsing, replaying, evaluating. Most of the time we assume we are that nonstop narrator.',
      },
      {
        type: 'paragraph',
        text: 'Yet one deliberate pause reveals something striking: if you can notice that a worried or impatient thought just appeared, there is a functional difference between the mental event and the capacity noticing it.',
      },
      {
        type: 'heading',
        text: 'Distance without suppression',
      },
      {
        type: 'paragraph',
        text: 'In psychology this is studied as metacognition or decentering; in contemplative philosophy, as direct inquiry into subjective awareness. Keeping science and direct experience distinct lets both illuminate without confusing one for the other.',
      },
      {
        type: 'quote',
        text: 'Noticing a thought already means stepping one pace outside its momentum.',
      },
    ],
  },
  {
    id: 'post-03',
    slug: 'the-ego-the-identity-we-believe-we-are',
    canonicalSlug: 'el-ego-la-identidad-que-creemos-ser',
    category: 'Existence',
    readTime: '6 min',
    date: 'Demo essay',
    publishedAt: '2026-12-16',
    displayDate: 'Dec 16, 2026',
    author: 'Erick Navarrete',
    isDemo: true,
    tags: ['Philosophy', 'Identity', 'Existence', 'Psychology'],
    relatedConcepts: ['Self-narrative', 'Functional ego', 'Self-inquiry'],
    coverImage: '/src/assets/images/essay_questions_cover_1797799693325.jpg',
    coverAlt: 'Minimalist monochrome architecture evoking structure and identity',
    coverCaption: 'The identity we defend is often a narrative assembled over time.',
    title: 'The ego: the identity we believe we are',
    subtitle:
      'We construct a self-image to navigate the world, yet often end up defending that image as if it were the whole of who we are.',
    metaDescription:
      'A grounded look at ego and personal identity: why a self-narrative helps us function and when it turns into a rigid armor.',
    content: [
      {
        type: 'paragraph',
        text: 'Whenever someone challenges an opinion we hold dear, something inside tenses almost instantly. What reacts is rarely our physical body alone—it is an assembled idea of who we believe ourselves to be.',
      },
      {
        type: 'heading',
        text: 'When the map replaces the territory',
      },
      {
        type: 'paragraph',
        text: 'Psychologically, a coherent sense of identity helps us keep commitments and relate to others. It becomes limiting only when biographical labels turn into armor we must protect at the expense of curiosity.',
      },
      {
        type: 'quote',
        text: 'We often mistake protecting our self-image for caring for our actual life.',
      },
    ],
  },
  {
    id: 'post-04',
    slug: 'attention-what-we-give-existence-to',
    canonicalSlug: 'la-atencion-aquello-a-lo-que-damos-existencia',
    category: 'Consciousness',
    readTime: '5 min',
    date: 'Demo essay',
    publishedAt: '2026-12-14',
    displayDate: 'Dec 14, 2026',
    author: 'Erick Navarrete',
    isDemo: true,
    tags: ['Attention', 'Consciousness', 'Presence', 'Psychology'],
    relatedConcepts: ['Selective attention', 'Digital noise', 'Lived experience'],
    coverImage: '/src/assets/images/essay_attention_cover_1797799694056.jpg',
    coverAlt: 'Minimalist geometric light and shadow representing focused attention',
    coverCaption: 'Whatever holds our focus steps into the center of conscious experience.',
    title: 'Attention: what we give existence to in our experience',
    subtitle:
      'Thousands of stimuli surround us each second, yet only what receives our attention carries weight inside our lived experience.',
    metaDescription:
      'Reflections on selective attention and how reclaiming where we place our focus reshapes everyday conscious life.',
    content: [
      {
        type: 'paragraph',
        text: 'At every moment your environment offers far more signals than consciousness can illuminate. Saying attention brings things into existence in our experience is not a magical claim about matter—it is a grounded observation about human phenomenology.',
      },
      {
        type: 'quote',
        text: 'The texture of our daily life closely mirrors the sum of what we attend to without noticing.',
      },
    ],
  },
  {
    id: 'post-05',
    slug: 'the-role-of-beliefs-in-our-perception',
    canonicalSlug: 'el-papel-de-las-creencias-en-nuestra-percepcion',
    category: 'Perception',
    readTime: '6 min',
    date: 'Demo essay',
    publishedAt: '2026-12-12',
    displayDate: 'Dec 12, 2026',
    author: 'Erick Navarrete',
    isDemo: true,
    tags: ['Beliefs', 'Perception', 'Memory', 'Biases'],
    relatedConcepts: ['Mental frames', 'Constructive memory', 'Assumptions'],
    coverImage: '/src/assets/images/essay_memory_cover_1797801559616.jpg',
    coverAlt: 'Translucent glass panels in mist producing layered reflections',
    coverCaption: 'Beliefs act as semi-transparent lenses in front of every new encounter.',
    title: 'The role of beliefs in our perception of the world',
    subtitle:
      'We do not merely believe what we see; often we notice and remember what confirms what we already believed.',
    metaDescription:
      'How implicit and explicit beliefs quietly filter what we notice, recall, and consider possible.',
    content: [
      {
        type: 'paragraph',
        text: 'We like to believe we gather neutral evidence first and form beliefs afterward. Yet prior assumptions quietly steer what details stand out, what gets forgotten, and what feels plausible.',
      },
      {
        type: 'quote',
        text: 'An examined belief becomes a working hypothesis; an unexamined belief acts like an invisible script.',
      },
    ],
  },
  {
    id: 'post-06',
    slug: 'consciousness-and-the-mystery-of-observing',
    canonicalSlug: 'la-consciencia-y-el-misterio-de-observar',
    category: 'Existence',
    readTime: '6 min',
    date: 'Demo essay',
    publishedAt: '2026-12-09',
    displayDate: 'Dec 9, 2026',
    author: 'Erick Navarrete',
    isDemo: true,
    tags: ['Consciousness', 'Philosophy', 'Spirituality', 'Existence'],
    relatedConcepts: ['Subjective experience', 'Meaning', 'Wonder'],
    coverImage: '/src/assets/images/essay_presence_cover_1797801560670.jpg',
    coverAlt: 'Shaft of natural light descending into a calm stone room',
    coverCaption: 'Holding an open question without rushing to seal it with easy answers.',
    title: 'Consciousness and the mystery of observing',
    subtitle:
      'We can map physical processes in the brain, yet the sheer fact that inner experience exists remains one of the deepest questions of existence.',
    metaDescription:
      'Reflections on consciousness across neuroscience, philosophy, and grounded spirituality—and the value of holding open questions.',
    content: [
      {
        type: 'paragraph',
        text: 'Being awake and experiencing the world from the inside is so familiar that we rarely notice how remarkable it is. Neuroscience maps neural correlates; philosophy clarifies the question; and non-dogmatic spirituality explores the lived sense of meaning and wonder.',
      },
      {
        type: 'quote',
        text: 'Learning to hold a mystery without filling it with hasty certainties is a mature form of clarity.',
      },
    ],
  },
];

export const CONTENT: Record<Language, LocalizedContent> = {
  es: {
    meta: {
      brandLabel: 'Percepción Universal',
      homeAriaLabel: 'Percepción Universal Inicio',
      skipLabel: 'Saltar al contenido',
      dotNavAria: 'Navegación de pantallas',
      dotNavGoTo: 'Ir a',
      headerNavLeftAria: 'Navegación principal',
      headerNavRightAria: 'Redes, controles y comunidad',
      mobileNavAria: 'Navegación móvil',
      openMenu: 'Abrir menú',
      closeMenu: 'Cerrar menú',
      langSwitchAria: 'Cambiar idioma',
      themeToLight: 'Cambiar a tema claro',
      themeToDark: 'Cambiar a tema oscuro',
    },
    nav: {
      home: 'Inicio',
      blog: 'Explorar',
      experiments: 'Experimentos',
      about: 'Sobre',
      aboutErick: 'Sobre Erick',
      aboutEditorial: 'El Proyecto',
      pillars: 'Áreas',
      book: 'Obras',
      project: 'El Proyecto',
      community: 'Cartas',
      bookFull: 'Obras · La clave de la vibración',
    },
    sections: [
      { id: 'inicio', label: 'Inicio', shortTitle: 'Inicio' },
      { id: 'proyecto', label: '01 · El propósito', shortTitle: 'Propósito' },
      { id: 'areas', label: '02 · Áreas de exploración', shortTitle: 'Áreas' },
      { id: 'blog', label: '03 · Explorar', shortTitle: 'Explorar' },
      { id: 'juego-percepcion', label: '04 · Experimentar', shortTitle: 'Experimentar' },
      { id: 'libro', label: 'Obras · La clave de la vibración', shortTitle: 'Obras' },
      { id: 'autor', label: '05 · Sobre Erick', shortTitle: 'Erick' },
      { id: 'tiktok', label: '06 · Conectar', shortTitle: 'Conectar' },
      { id: 'comunidad', label: '07 · Cartas de percepción', shortTitle: 'Cartas' },
      { id: 'footer', label: 'Pie editorial', shortTitle: 'Cierre' },
    ],
    hero: {
      eyebrow: 'UN ESPACIO PARA EXPLORAR LA EXPERIENCIA HUMANA',
      titleStart: 'No vemos el mundo tal como es. Lo experimentamos a través de ',
      titleAccent: 'quienes somos.',
      lead: 'Una exploración de la consciencia, la percepción y las ideas que nos ayudan a comprender nuestra existencia.',
      ctaPrimary: 'Explorar contenidos',
      ctaSecondary: 'Conocer el proyecto',
      scrollAria: 'Desplazar hacia abajo',
      scrollLabel: 'Scroll',
      isotipoAlt: 'Isotipo oficial de Percepción Universal',
    },
    purpose: {
      eyebrow: '01 / EL PROPÓSITO',
      titleStart: 'Mirar más allá de ',
      titleAccent: 'lo evidente.',
      paragraphs: [
        'Vivimos interpretando el mundo. Lo hacemos a través de nuestros pensamientos, experiencias, emociones, creencias y expectativas. Pero pocas veces nos detenemos a observar cómo construimos esa interpretación.',
        'Percepción Universal nace de esa curiosidad: explorar los mecanismos que condicionan nuestra experiencia, cuestionar aquello que damos por sentado y descubrir nuevas formas de comprendernos a nosotros mismos y al universo que habitamos.',
        'No se trata de encontrar respuestas definitivas, sino de aprender a formular mejores preguntas.',
      ],
      cta: 'Leer el manifiesto completo',
    },
    areas: {
      eyebrow: '02 / ÁREAS DE EXPLORACIÓN',
      titleStart: 'Tres caminos. Una misma ',
      titleAccent: 'búsqueda.',
      items: [
        {
          id: 'pilar-percepcion',
          categoryKey: 'Percepción',
          eyebrow: 'PERCEPCIÓN',
          title: 'La realidad que ',
          titleAccent: 'interpretamos.',
          subtitle: 'Área 01 · Percepción',
          copy: 'Cómo nuestros sentidos, pensamientos, experiencias y creencias construyen la manera en que vemos el mundo.',
          topicsLabel: 'Temas',
          topics: 'Psicología, percepción, creencias, realidad y sesgos cognitivos.',
          cta: 'Explorar Percepción →',
        },
        {
          id: 'pilar-consciencia',
          categoryKey: 'Consciencia',
          eyebrow: 'CONSCIENCIA',
          title: 'El universo que ',
          titleAccent: 'experimentamos.',
          subtitle: 'Área 02 · Consciencia',
          copy: 'La mente, la atención y la capacidad de observar nuestra propia experiencia. ¿Qué significa ser consciente?',
          topicsLabel: 'Temas',
          topics: 'Mente, atención, presencia, observador e introspección.',
          cta: 'Explorar Consciencia →',
        },
        {
          id: 'pilar-existencia',
          categoryKey: 'Existencia',
          eyebrow: 'EXISTENCIA',
          title: 'El sentido de ',
          titleAccent: 'estar vivos.',
          subtitle: 'Área 03 · Existencia',
          copy: 'Una mirada a las preguntas que atraviesan nuestra existencia, desde la filosofía y la espiritualidad hasta nuestra relación con el universo.',
          topicsLabel: 'Temas',
          topics: 'Filosofía, espiritualidad, identidad, sentido y universo.',
          cta: 'Explorar Existencia →',
        },
      ],
    },
    blog: {
      eyebrow: '03 / EXPLORAR',
      titleStart: 'Ideas que invitan a mirar de ',
      titleAccent: 'otra manera.',
      lead: 'Ensayos, reflexiones e investigaciones sobre aquello que nos rodea y aquello que sucede dentro de nosotros. Un espacio para profundizar, conectar conceptos y descubrir perspectivas que quizás nunca nos habíamos planteado.',
      viewAll: 'Ver todas las publicaciones',
      readEssay: 'Leer ensayo',
      allCategories: 'Todos',
      archiveEyebrow: 'Biblioteca editorial · Explorar',
      archiveTitleStart: 'Explorar ideas. Cuestionar perspectivas. Ampliar ',
      archiveTitleAccent: 'la mirada.',
      archiveLead:
        'Una biblioteca abierta de ensayos, reflexiones e investigaciones sobre la consciencia, la percepción y la existencia.',
      archiveMetaTitle: 'Explorar — Biblioteca editorial | Percepción Universal',
      archiveMetaDescription:
        'Biblioteca abierta de ensayos sobre percepción, consciencia y existencia. Busca, filtra por categoría y lee cada ensayo completo.',
      searchPlaceholder: 'Buscar por título, tema o concepto...',
      searchAria: 'Buscar publicaciones en la biblioteca',
      sortNewest: 'Más recientes',
      sortOldest: 'Más antiguos',
      sortAria: 'Orden cronológico',
      demoNote:
        'Los textos actuales funcionan como contenido editorial de demostración para mostrar la estructura de la biblioteca, no como estudios científicos publicados.',
      demoBadge: 'Ensayo demo',
      authorPrefix: 'Por',
      relatedConceptsTitle: 'Conceptos relacionados',
      recommendedTitle: 'Artículos recomendados',
      breadcrumbHome: 'Inicio',
      breadcrumbBlog: 'Explorar',
      backToBlog: 'Volver a la biblioteca',
      backToHome: 'Volver al inicio',
      emptyCategory: 'No hay publicaciones que coincidan con tu búsqueda o categoría.',
      featuredLabel: 'Destacado',
      previewLabel: 'Vista previa',
      archiveCountLabel: 'publicaciones',
    },
    experimentsSection: {
      eyebrow: '04 / EXPERIMENTAR',
      titleStart: 'No todo se comprende leyendo. Algunas cosas necesitan ',
      titleAccent: 'experimentarse.',
      lead: '¿Alguna vez has visto algo y después has descubierto que no era exactamente lo que creías? Explora pequeños experimentos sobre percepción, atención, memoria y consciencia. Observa cómo funciona tu mente y descubre hasta qué punto tu experiencia está condicionada por ella.',
      cta: 'Descubrir los experimentos',
    },
    book: {
      eyebrow: 'OBRAS · PUBLICACIÓN',
      titleStart: 'La clave de la ',
      titleAccent: 'vibración',
      subtitle: 'Conciencia, energía y creación consciente de la realidad · Erick Navarrete',
      lead: 'Algunas preguntas necesitan más espacio para desarrollarse. Esta obra reúne exploraciones sobre cómo nuestro estado interno, nuestros pensamientos y nuestra atención influyen en la manera en que experimentamos lo cotidiano.',
      copy: 'Lejos de dogmas o promesas instantáneas, el libro propone observación honesta, pensamiento claro y coherencia entre lo que piensas, sientes y haces.',
      highlights: [
        'Exploración aterrizada sobre estados internos, hábitos mentales y percepción.',
        'La relación cotidiana entre atención, emociones y decisiones.',
        'Coherencia práctica más allá de los clichés espirituales.',
      ],
      cta: 'Ver en Amazon →',
      secondaryCta: 'Explorar Obras',
      coverAria: 'Ver La clave de la vibración en Amazon',
      coverAlt:
        'Portada del libro La clave de la vibración: Conciencia, energía y creación consciente de la realidad',
    },
    social: {
      eyebrow: '06 / CONECTAR',
      titleStart: 'Las ideas no terminan ',
      titleAccent: 'aquí.',
      lead: 'Algunas reflexiones nacen en un artículo. Otras comienzan con una pregunta, una conversación o una observación cotidiana. Comparto ideas, preguntas y pequeñas exploraciones en diferentes formatos. Si quieres acompañar esta búsqueda, también puedes encontrarme en redes.',
      cta: 'Seguir explorando',
      channels: [
        {
          id: 'tiktok',
          name: 'TikTok',
          role: 'Reflexiones y contenido audiovisual',
          description: 'Cápsulas breves sobre percepción, atención y preguntas cotidianas.',
          url: 'https://www.tiktok.com/@percepcionuniversal',
          ctaLabel: 'Abrir TikTok →',
          pendingLabel: 'Enlace configurable próximamente',
        },
        {
          id: 'instagram',
          name: 'Instagram',
          role: 'Ideas, imágenes y publicaciones',
          description: 'Notas visuales, fragmentos de ensayos y apuntes para pensar con calma.',
          url: '',
          ctaLabel: 'Abrir Instagram →',
          pendingLabel: 'Enlace configurable próximamente',
        },
        {
          id: 'youtube',
          name: 'YouTube',
          role: 'Conversaciones y exploraciones en profundidad',
          description: 'Desarrollos extensos sobre consciencia, mente y experiencia humana.',
          url: '',
          ctaLabel: 'Abrir YouTube →',
          pendingLabel: 'Enlace configurable próximamente',
        },
      ],
    },
    author: {
      eyebrow: '05 / SOBRE EL PROYECTO',
      titleStart: 'Detrás de cada pregunta hay una ',
      titleAccent: 'búsqueda.',
      subtitle: 'Soy Erick, creador de Percepción Universal',
      role: 'Autor y creador editorial · Percepción Universal',
      paragraphs: [
        'Este proyecto nace de una inquietud que atraviesa muchas de mis preguntas: comprender cómo experimentamos la realidad, qué nos condiciona y qué podemos descubrir cuando aprendemos a observar.',
        'Me interesa conectar ideas de la psicología, la filosofía, la ciencia y la espiritualidad, explorando sus puntos de encuentro sin dejar de cuestionar sus diferencias.',
        'No busco transmitir una verdad absoluta ni ofrecer respuestas prefabricadas. Quiero compartir reflexiones, investigaciones y perspectivas que nos permitan mirar más allá de lo habitual. Percepción Universal es el espacio donde esa búsqueda toma forma.',
      ],
      ctaProfile: 'Conocer más sobre Erick',
      ctaAuthor: 'Perfil en Amazon →',
      ctaSite: 'ericknavarrete.com →',
      isotipoAlt: 'Isotipo oficial de Percepción Universal junto a la presentación de Erick Navarrete',
    },
    start: {
      eyebrow: 'Continuar',
      titleStart: 'Empieza por una ',
      titleAccent: 'pregunta distinta.',
      copyStart: 'Recorre la biblioteca de ensayos para profundizar a tu ritmo, o descubre ',
      copyBook: 'La clave de la vibración',
      copyEnd: ' en la sección de obras.',
      ctaPrimary: 'Ir a Explorar',
      ctaSecondary: 'Ver Obras',
    },
    community: {
      eyebrow: '07 / CARTAS DE PERCEPCIÓN',
      titleStart: 'Una pausa para ',
      titleAccent: 'pensar.',
      copy: 'Nuevos ensayos, reflexiones y preguntas para explorar nuestra percepción, nuestra consciencia y la experiencia de estar vivos. Sin ruido ni publicaciones innecesarias. Solo ideas que merecen un poco más de atención.',
      placeholder: 'tu@correo.com',
      emailAria: 'Correo electrónico para recibir las cartas',
      consentPrefix: 'Acepto la ',
      consentLink: 'Política de Privacidad',
      consentSuffix: ' para recibir únicamente novedades editoriales cuando la newsletter esté activa.',
      cta: 'Quiero recibir las cartas',
      submitting: 'Enviando...',
      errorInvalid: 'Por favor, introduce un correo electrónico válido.',
      errorConsent: 'Marca la casilla de privacidad y consentimiento antes de continuar.',
      notConfiguredNotice:
        'Este formulario está preparado para conectarse con un proveedor de email marketing (aún sin integración activa). Para no simular un registro inexistente, no guardamos suscripciones falsas: puedes escribir directamente a contacto@percepcionuniversal.com.',
      successPrefix: '¡Gracias!',
      successSuffix: 'hemos registrado tu solicitud correctamente.',
      errorSubmit:
        'No pudimos procesar el envío en este momento. Inténtalo de nuevo más tarde o escribe a contacto@percepcionuniversal.com.',
      secondaryLink: 'O participa en la encuesta de la futura comunidad →',
    },
    drawer: {
      readerAria: 'Lector editorial',
      close: 'Cerrar ✕',
      interestedTitle: 'Seguir profundizando',
      readBookCta: 'Ver "La clave de la vibración" →',
      nextEssay: 'Siguiente ensayo',
    },
    footer: {
      logoAria: 'Volver al inicio de Percepción Universal',
      tagline:
        'Una exploración de la consciencia, la percepción y la existencia. Proyecto editorial independiente creado por Erick Navarrete.',
      exploreTitle: 'Secciones',
      exploreHome: 'Inicio',
      exploreBlog: 'Explorar',
      exploreExperiments: 'Experimentos',
      exploreBook: 'Obras',
      exploreAboutErick: 'Sobre Erick',
      exploreEditorial: 'El Proyecto',
      exploreCommunity: 'Cartas / Comunidad',
      connectTitle: 'Conectar',
      connectTiktok: 'TikTok (@percepcionuniversal)',
      connectInstagram: 'Instagram (configurable)',
      connectYoutube: 'YouTube (configurable)',
      connectAmazon: 'Amazon Author',
      connectWaitlist: 'Cartas de Percepción',
      legalTitle: 'Legal y contacto',
      legalPrivacy: 'Política de privacidad',
      legalNotice: 'Aviso legal',
      legalCookies: 'Política de cookies',
      legalSitemap: 'Sitemap',
      rights: 'Todos los derechos reservados.',
      backToTop: 'Volver arriba',
      backToTopAria: 'Volver al inicio de la página',
      copyrightLine: 'Percepción Universal · Erick Navarrete',
      designerPrefix: 'Contacto:',
      designerName: 'contacto@percepcionuniversal.com',
    },
    pages: {
      experiments: {
        metaTitle: 'Experimentos — Percepción, atención y memoria | Percepción Universal',
        metaDescription:
          'Experimentos interactivos sobre ilusiones ópticas, atención selectiva, memoria y percepción visual para observar cómo interpreta tu mente.',
        breadcrumb: 'Experimentos',
        eyebrow: 'Laboratorio editorial · Experimentos',
        titleStart: 'Experimentar para ',
        titleAccent: 'comprender.',
        lead: 'Pequeñas experiencias que nos permiten observar cómo funciona nuestra mente y cuestionar la manera en que interpretamos el mundo.',
        categoriesLabel: 'Categorías de experimentación',
        categories: [
          {
            id: 'ilusiones-opticas',
            label: 'Ilusiones ópticas',
            experimentKey: 'optical',
            summary:
              'Comprueba cómo el contexto visual altera tono, longitud y tamaño aunque los estímulos físicos sean idénticos.',
          },
          {
            id: 'percepcion-visual',
            label: 'Percepción visual',
            experimentKey: 'optical',
            summary:
              'La vista no copia el exterior: compara elementos relativos para construir una interpretación rápida.',
          },
          {
            id: 'atencion-selectiva',
            label: 'Atención selectiva',
            experimentKey: 'attention',
            summary:
              'Observa cómo priorizar un objetivo vuelve invisibles otros detalles o genera interferencia cognitiva.',
          },
          {
            id: 'memoria',
            label: 'Memoria',
            experimentKey: 'memory',
            summary:
              'Descubre cómo la mente completa huecos y recuerda conceptos asociados que nunca estuvieron presentes.',
          },
          {
            id: 'interpretacion-estimulos',
            label: 'Interpretación de estímulos',
            experimentKey: 'attention',
            summary:
              'Cuando dos señales compiten entre sí, el hábito automático suele adelantarse a la lectura consciente.',
          },
        ],
        attentionTest: {
          eyebrow: 'Experimento 02 · Atención selectiva e interferencia',
          title: 'Contar bajo distracción semántica',
          lead: 'Cuenta cuántas veces aparece exactamente la palabra "VER" en la secuencia inferior, ignorando el significado de las demás palabras relacionadas con mirar.',
          startBtn: 'Iniciar secuencia',
          resetBtn: 'Reiniciar prueba',
          instruction: 'Lee la lista de izquierda a derecha y selecciona el número exacto de veces que aparece "VER":',
          question: '¿Cuántas veces aparece la palabra exacta "VER"?',
          scoreLabel: 'Observación',
          resultRight: 'Atención precisa: distinguiste el estímulo exacto entre distractores semánticos.',
          resultMissed: 'El filtro semántico interfirió en tu conteo.',
          explanation:
            'La palabra exacta "VER" aparece 3 veces. Las palabras "VERDE", "MIRAR", "VERDAD" y "OJO" activan redes visuales y fonéticas similares, demostrando cómo la atención selectiva debe inhibir interpretaciones automáticas para sostener una instrucción precisa.',
          targetWord: 'VER',
          items: [
            { word: 'MIRAR', countTarget: false },
            { word: 'VER', countTarget: true },
            { word: 'VERDE', countTarget: false },
            { word: 'LUZ', countTarget: false },
            { word: 'VERDAD', countTarget: false },
            { word: 'VER', countTarget: true },
            { word: 'OJO', countTarget: false },
            { word: 'OBSERVAR', countTarget: false },
            { word: 'VERSO', countTarget: false },
            { word: 'VER', countTarget: true },
            { word: 'VISTA', countTarget: false },
            { word: 'CLARO', countTarget: false },
          ],
        },
        memoryTest: {
          eyebrow: 'Experimento 03 · Memoria constructiva',
          title: '¿Recuerdas la palabra o la deduces?',
          lead: 'Lee con atención estas 8 palabras relacionadas con el descanso durante unos segundos. Después pulsa "Pasar a la prueba" para comprobar cuáles estaban realmente en la lista.',
          phaseStudyTitle: 'Fase 1 · Observa la lista',
          phaseStudyHint: 'Tómate unos segundos para leer las ocho palabras sin anotarlas.',
          readyBtn: 'Pasar a la prueba →',
          phaseRecallTitle: 'Fase 2 · Selecciona solo las palabras que viste antes',
          phaseRecallHint: 'Marca únicamente las que aparecían literalmente en la pantalla anterior.',
          checkBtn: 'Comprobar mi memoria →',
          replayBtn: 'Repetir experimento',
          studyWords: [
            'Cama',
            'Almohada',
            'Noche',
            'Descanso',
            'Sábanas',
            'Silencio',
            'Oscuridad',
            'Párpados',
          ],
          testWords: [
            { word: 'Almohada', wasInList: true },
            { word: 'Sueño', wasInList: false, isLure: true },
            { word: 'Noche', wasInList: true },
            { word: 'Montaña', wasInList: false },
            { word: 'Oscuridad', wasInList: true },
            { word: 'Dormir', wasInList: false, isLure: true },
            { word: 'Sábanas', wasInList: true },
            { word: 'Reloj', wasInList: false },
          ],
          resultTitle: 'Resultado de la prueba',
          lureCaught:
            'Tu memoria asoció el contexto e incluyó palabras vinculadas al tema ("Sueño" o "Dormir") que nunca aparecieron.',
          lureAvoided:
            'Evitaste las palabras anzuelo ("Sueño" y "Dormir"), aunque la mente suele sugerirlas por asociación.',
          explanation:
            'Inspirado en el paradigma Deese-Roediger-McDermott de psicología cognitiva: la memoria no archiva copias intactas, sino redes de significado. Cuando reconstruimos un recuerdo, completamos huecos con lo que resulta coherente con la historia general.',
        },
        nextStepsEyebrow: 'Seguir explorando',
        nextStepsTitle: 'Conecta la experiencia con la lectura',
        ctaBlog: 'Explorar ensayos en la biblioteca →',
        ctaEditorial: 'Leer el propósito del proyecto',
      },
      aboutErick: {
        metaTitle: 'Sobre Erick Navarrete — Autor y creador | Percepción Universal',
        metaDescription:
          'Presentación de Erick Navarrete, origen y motivación de Percepción Universal, perspectivas que conecta, principios y manifiesto editorial.',
        eyebrow: 'Sobre Erick / Sobre el proyecto',
        titleStart: 'Una búsqueda que se convierte en ',
        titleAccent: 'palabras.',
        role: 'Creador de Percepción Universal · Autor de La clave de la vibración',
        subtitle:
          'Soy Erick Navarrete. Escribo e investigo sobre cómo experimentamos la realidad, qué condiciona nuestra mirada y cómo formular mejores preguntas.',
        introParagraphs: [
          'Percepción Universal no nació para enseñar cómo deben vivir los demás ni para ofrecer respuestas definitivas. Nació de una inquietud personal sostenida: entender por qué vivimos gran parte de nuestra experiencia en piloto automático y qué cambia cuando aprendemos a observar cómo interpretamos.',
          'Mi papel aquí no es el de un gurú, sino el de un autor que investiga, contrasta fuentes, conecta ideas y comparte preguntas abiertas con claridad y honestidad.',
        ],
        portraitAlt:
          'Isotipo de Percepción Universal — espacio reservado para el retrato de Erick Navarrete',
        portraitNote: 'Espacio reservado para retrato editorial de Erick Navarrete',
        trajectoryEyebrow: 'Origen y motivación',
        trajectoryTitle: 'Cómo empezó esta investigación editorial',
        trajectory: [
          {
            period: 'Inquietud',
            heading: 'La pregunta sobre el filtro humano',
            body: 'Todo partió de notar una escena cotidiana repetida: ante un mismo acontecimiento, distintas personas viven mundos emocionales opuestos. Entender ese mecanismo perceptual se convirtió en el eje de mis apuntes.',
          },
          {
            period: 'Búsqueda',
            heading: 'Conectar disciplinas sin mezclar sus límites',
            body: 'En lugar de encerrarme en un solo enfoque, empecé a cruzar lecturas de psicología cognitiva, filosofía, divulgación científica y tradición contemplativa, cuidando de no confundir evidencia empírica con reflexión existencial.',
          },
          {
            period: 'Plataforma',
            heading: 'De notas y obras a una biblioteca viva',
            body: 'Tras publicar "La clave de la vibración" y abrir conversaciones breves en video, Percepción Universal reúne ensayos, experimentos y obras en un hogar editorial pensado para permanecer.',
          },
        ],
        themesEyebrow: 'Qué temas investiga',
        themesTitle: 'Tres ejes de indagación continua',
        themes: [
          {
            num: '01',
            title: 'Percepción e interpretación',
            desc: 'Sesgos cognitivos, creencias adquiridas, memoria constructiva y la distancia entre un hecho y su lectura subjetiva.',
          },
          {
            num: '02',
            title: 'Consciencia y atención',
            desc: 'El papel del foco en la experiencia cotidiana, la capacidad metacognitiva de observar los pensamientos y la presencia.',
          },
          {
            num: '03',
            title: 'Existencia y sentido',
            desc: 'Identidad, narrativa personal, preguntas filosóficas sobre el ser humano y espiritualidad práctica libre de dogmas.',
          },
        ],
        perspectivesEyebrow: 'Qué perspectivas conecta',
        perspectivesTitle: 'Cuatro lentes diferenciados, sin pseudociencia',
        perspectivesLead:
          'Conectar disciplinas exige respetar lo que cada una puede afirmar y lo que no. En este proyecto diferenciamos explícitamente cuatro planos:',
        perspectives: [
          {
            label: '01 · Ciencia',
            desc: 'Conocimientos respaldados por investigaciones y evidencia contrastable, sin usar terminología científica para validar creencias personales.',
          },
          {
            label: '02 · Psicología',
            desc: 'Comprensión de procesos mentales, emocionales, atencionales y conductuales que explican cómo interpretamos y reaccionamos.',
          },
          {
            label: '03 · Filosofía',
            desc: 'Preguntas, argumentos e interpretaciones rigurosas sobre la realidad, la identidad y los límites de nuestro conocimiento.',
          },
          {
            label: '04 · Espiritualidad',
            desc: 'Perspectivas vivenciales sobre la consciencia, el silencio y el sentido de estar vivos, abordadas sin dogmas ni fórmulas comerciales.',
          },
        ],
        principlesEyebrow: 'Principios editoriales',
        principlesTitle: 'Qué orienta este trabajo',
        principles: [
          'Profundidad sin complicación innecesaria: lenguaje claro, natural y evocador.',
          'Pensamiento crítico sin frialdad académica: rigor compatible con la cercanía humana.',
          'Espiritualidad sin clichés ni promesas mágicas: evitar afirmaciones grandilocuentes y fórmulas vacías.',
          'Curiosidad honesta: formular mejores preguntas antes que aparentar tener todas las respuestas.',
        ],
        manifestoEyebrow: 'Manifiesto editorial',
        manifestoTitle: 'Una invitación a observar',
        manifestoParagraphs: [
          'No todo lo que creemos es necesariamente cierto. No todo lo que percibimos representa la totalidad de lo que existe. Y no todas las respuestas que hemos heredado merecen dejar de ser cuestionadas.',
          'Somos observadores de un mundo que intentamos comprender, pero también somos parte de aquello que observamos.',
          'Nuestra mente interpreta, nuestra historia condiciona y nuestra consciencia nos permite detenernos a contemplar el proceso.',
          'Quizás comprender la realidad no consista únicamente en mirar hacia fuera, sino también en aprender a observar desde dónde estamos mirando.',
          'En Percepción Universal exploramos esas preguntas.',
          'Con curiosidad, pensamiento crítico y apertura espiritual. Con la voluntad de conectar conocimientos, cuestionar creencias y descubrir nuevas perspectivas.',
          'No para imponer una manera de ver el mundo, sino para ampliar las posibilidades de comprenderlo.',
          'Porque cambiar nuestra mirada puede cambiar nuestra manera de experimentar la existencia.',
        ],
        philosophyQuote:
          'Cambiar nuestra mirada puede cambiar nuestra manera de experimentar la existencia.',
        ctaBlog: 'Explorar la biblioteca de ensayos →',
        socialEyebrow: 'Ecosistema · Redes sociales',
        socialTitleStart: 'Las preguntas continúan en ',
        socialTitleAccent: 'distintos formatos.',
        socialCopy:
          'Las redes sociales sirven para descubrir el proyecto con piezas breves; esta web es el lugar para detenerse y profundizar con calma.',
        socialCta: `Seguir a ${SITE_DATA.tiktokHandle} en TikTok →`,
        linkEditorial: 'Ver El Proyecto →',
        linkBook: 'Ver Obras →',
        linkCommunity: 'Cartas de Percepción →',
      },
      editorial: {
        metaTitle: 'El Proyecto — Percepción Universal | Manifiesto y visión',
        metaDescription:
          'Conoce la identidad de Percepción Universal, el manifiesto editorial "Una invitación a observar" y las áreas de exploración.',
        eyebrow: 'El Proyecto / Identidad editorial',
        titleStart: 'Una exploración de la consciencia, la percepción y la ',
        titleAccent: 'existencia.',
        subtitle:
          'Un proyecto editorial independiente para investigar, cuestionar, conectar conocimientos y abrir nuevas perspectivas sobre la experiencia humana.',
        manifestoEyebrow: 'Manifiesto editorial',
        manifestoTitle: 'Una invitación a observar',
        manifestoParagraphs: [
          'No todo lo que creemos es necesariamente cierto. No todo lo que percibimos representa la totalidad de lo que existe. Y no todas las respuestas que hemos heredado merecen dejar de ser cuestionadas.',
          'Somos observadores de un mundo que intentamos comprender, pero también somos parte de aquello que observamos.',
          'Nuestra mente interpreta, nuestra historia condiciona y nuestra consciencia nos permite detenernos a contemplar el proceso.',
          'Quizás comprender la realidad no consista únicamente en mirar hacia fuera, sino también en aprender a observar desde dónde estamos mirando.',
          'En Percepción Universal exploramos esas preguntas.',
          'Con curiosidad, pensamiento crítico y apertura espiritual. Con la voluntad de conectar conocimientos, cuestionar creencias y descubrir nuevas perspectivas.',
          'No para imponer una manera de ver el mundo, sino para ampliar las posibilidades de comprenderlo.',
          'Porque cambiar nuestra mirada puede cambiar nuestra manera de experimentar la existencia.',
        ],
        manifestoQuote:
          'No vemos el mundo tal como es. Lo experimentamos a través de quienes somos.',
        pillarsEyebrow: 'Áreas de exploración',
        pillarsTitle: 'Tres caminos. Una misma búsqueda.',
        pillars: [
          {
            num: '01',
            title: 'Percepción',
            lead: 'La realidad que interpretamos.',
            body: 'Cómo nuestros sentidos, pensamientos, experiencias y creencias construyen la manera en que vemos el mundo. Temas: psicología, percepción, creencias, realidad y sesgos cognitivos.',
          },
          {
            num: '02',
            title: 'Consciencia',
            lead: 'El universo que experimentamos.',
            body: 'La mente, la atención y la capacidad de observar nuestra propia experiencia. ¿Qué significa ser consciente? Temas: mente, atención, presencia, observador e introspección.',
          },
          {
            num: '03',
            title: 'Existencia',
            lead: 'El sentido de estar vivos.',
            body: 'Una mirada a las preguntas que atraviesan nuestra existencia, desde la filosofía y la espiritualidad hasta nuestra relación con el universo. Temas: filosofía, espiritualidad, identidad, sentido y universo.',
          },
        ],
        perspectivesEyebrow: 'Criterio editorial',
        perspectivesTitle: 'Cuatro perspectivas diferenciadas',
        perspectivesNote:
          'No presentamos interpretaciones espirituales como hechos científicos ni usamos lenguaje pseudocientífico para dar autoridad a los textos.',
        perspectives: [
          {
            name: 'Ciencia',
            desc: 'Conocimientos respaldados por investigaciones y evidencia.',
          },
          {
            name: 'Psicología',
            desc: 'Procesos mentales, emocionales y conductuales.',
          },
          {
            name: 'Filosofía',
            desc: 'Preguntas, argumentos e interpretaciones sobre la existencia.',
          },
          {
            name: 'Espiritualidad',
            desc: 'Perspectivas y experiencias relacionadas con la consciencia y el sentido de la vida.',
          },
        ],
        nextStepsEyebrow: 'Continúa explorando',
        nextStepsTitle: 'Otras puertas dentro del proyecto',
        linkAuthorTitle: 'Sobre Erick Navarrete',
        linkAuthorDesc: 'La presentación del autor, el origen de la búsqueda y los principios de escritura.',
        linkBookTitle: 'Obras',
        linkBookDesc: 'Publicaciones extensas para desarrollar ideas que requieren más espacio.',
        linkCommunityTitle: 'Cartas de Percepción',
        linkCommunityDesc: 'Newsletter y espacio de lectores en construcción, sin ruido.',
      },
      bookLanding: {
        metaTitle:
          'Obras — La clave de la vibración | Erick Navarrete · Percepción Universal',
        metaDescription:
          'Las ideas también toman forma en los libros. Conoce las obras de Erick Navarrete, incluyendo La clave de la vibración.',
        breadcrumb: 'Obras',
        eyebrow: 'Obras · Libros y publicaciones',
        pageTitleStart: 'Las ideas también toman forma en ',
        pageTitleAccent: 'los libros.',
        pageLead:
          'Algunas preguntas necesitan más espacio para desarrollarse. Las obras reúnen exploraciones y reflexiones que invitan a profundizar en nuestra experiencia, nuestra identidad y nuestra manera de comprender el mundo.',
        titleStart: 'La clave de la ',
        titleAccent: 'vibración',
        subtitle: 'Conciencia, energía y creación consciente de la realidad',
        authorLabel: 'Autor: Erick Navarrete',
        lead: 'Una obra que examina cómo nuestros pensamientos repetidos, estados emocionales y hábitos internos moldean la manera en que percibimos y respondemos a lo cotidiano.',
        ctaBuy: 'Ver libro en Amazon →',
        ctaAuthor: 'Sobre Erick Navarrete',
        synopsisEyebrow: 'Sobre esta obra',
        synopsisTitle: 'Más allá de las consignas rápidas',
        synopsisParagraphs: [
          'En el discurso espiritual comercial abundan frases sobre "vibración" y "energía" que rara vez explican cómo se relacionan con nuestra mente cotidiana, con los patrones que repetimos o con la manera en que interpretamos lo que nos ocurre.',
          'Esta obra aborda el tema desde la observación de los estados internos: qué ocurre cuando prestamos atención a la coherencia entre lo que pensamos, lo que sentimos y las decisiones que sostenemos día a día.',
          'No propone fórmulas mágicas ni soluciones instantáneas; invita a la observación lúcida, la responsabilidad personal y el cuestionamiento honesto.',
        ],
        synopsisQuote:
          'No ofrece fórmulas rápidas ni respuestas absolutas. Propone observación, claridad y coherencia cotidiana.',
        forWhoEyebrow: 'Enfoque de lectura',
        forWhoTitle: 'A quién puede acompañar este libro',
        forWhoItems: [
          'Lectores interesados en observar sus estados internos y hábitos mentales con mayor honestidad.',
          'Personas cansadas de los clichés motivacionales que prefieren una mirada reflexiva y práctica.',
          'Quienes desean conectar la reflexión sobre la consciencia con decisiones cotidianas concretas.',
        ],
        insideEyebrow: 'Ejes del libro',
        insideTitle: 'Temas que recorre la obra',
        insideItems: [
          {
            num: '01',
            title: 'Estados internos y percepción',
            desc: 'Cómo cambia la lectura de una situación según el estado mental y emocional desde el que miras.',
          },
          {
            num: '02',
            title: 'Pensamientos, emociones y hábitos',
            desc: 'La relación concreta entre tus inercias mentales diarias y la dirección de tus acciones.',
          },
          {
            num: '03',
            title: 'Coherencia entre pensar, sentir y hacer',
            desc: 'Observar las brechas cotidianas sin autoengaño ni exigencias artificiales.',
          },
          {
            num: '04',
            title: 'Atención y responsabilidad',
            desc: 'Aprender a notar el piloto automático para responder con mayor criterio.',
          },
        ],
        upcomingEyebrow: 'Archivo en evolución',
        upcomingTitle: 'Próximas obras y cuadernos editoriales',
        upcomingCopy:
          'Percepción Universal es un proyecto vivo. A medida que nuevas investigaciones y libros tomen forma, quedarán reunidos en esta sección sin inventar títulos ni publicaciones futuras.',
        closingTitle: 'Acceder a la obra publicada',
        closingCopy:
          'Disponible a través de Amazon mediante enlace externo configurable.',
        closingCta: 'Abrir página en Amazon →',
      },
      communityPage: {
        metaTitle: 'Cartas de Percepción y Comunidad — Percepción Universal',
        metaDescription:
          'Participa en el diseño de la futura comunidad de lectores y descubre Cartas de Percepción.',
        eyebrow: 'Comunidad en construcción',
        titleStart: 'Pensar juntos, sin ',
        titleAccent: 'ruido.',
        lead: 'Antes de abrir un espacio estable para lectores queremos escuchar qué temas y formatos te resultarían realmente valiosos.',
        stepLabel: 'Paso',
        ofLabel: 'de',
        prev: '← Anterior',
        next: 'Siguiente →',
        submit: 'Enviar y unirme →',
        submitting: 'Enviando...',
        step1: {
          eyebrow: 'Intereses',
          title: '¿Qué te gustaría explorar en este espacio?',
          hint: 'Puedes elegir una o varias opciones.',
          options: [
            'Lectura compartida y debate de ensayos',
            'Preguntas abiertas sobre percepción y mente',
            'Experimentos de observación y atención',
            'Recibir ensayos extensos antes de publicarlos',
            'Conversaciones sobre libros y filosofía',
          ],
          errorRequired: 'Selecciona al menos una opción para continuar.',
        },
        step2: {
          eyebrow: 'Formato',
          title: '¿Qué formato encaja mejor con tu ritmo?',
          hint: 'Elige una opción.',
          options: [
            'Cartas por correo electrónico',
            'Espacio escrito / foro tranquilo',
            'Conversaciones en directo ocasionales',
            'Me es indiferente',
          ],
          errorRequired: 'Elige un formato preferido para continuar.',
        },
        step3: {
          eyebrow: 'Tu pregunta',
          title: '¿Hay alguna pregunta sobre percepción, consciencia o existencia que te interese investigar?',
          hint: 'Este paso es completamente opcional.',
          placeholder:
            'Escribe una pregunta, concepto o tema que te gustaría ver tratado en futuros ensayos...',
          optionalTag: 'Opcional',
        },
        step4: {
          eyebrow: 'Contacto',
          title: '¿Dónde podemos escribirte cuando esté listo?',
          nameLabel: 'Nombre',
          namePlaceholder: 'Tu nombre',
          emailLabel: 'Correo electrónico',
          emailPlaceholder: 'tu@correo.com',
          consentPrefix: 'He leído y acepto la ',
          consentLink: 'Política de privacidad',
          consentSuffix:
            ' y consiento que Percepción Universal me contacte sobre la futura comunidad.',
          errorName: 'Por favor, indica tu nombre.',
          errorEmail: 'Por favor, introduce un correo electrónico válido.',
          errorConsent:
            'Debes aceptar la Política de privacidad para continuar.',
        },
        success: {
          eyebrow: 'Solicitud recibida',
          title: 'Gracias por compartir tu perspectiva.',
          message:
            'Hemos recibido tus respuestas. Te avisaremos personalmente cuando este espacio abra sus puertas.',
          backHome: 'Volver al inicio',
          goBlog: 'Ir a Explorar →',
        },
        errorSubmit:
          'No se pudo enviar el formulario en este momento. Comprueba tu conexión o escribe a contacto@percepcionuniversal.com.',
      },
    },
    posts: ES_POSTS,
    legalDocs: {
      privacidad: {
        id: 'privacidad',
        eyebrow: 'Documento legal',
        title: 'Política de privacidad',
        updatedAt: 'Última actualización: 2026',
        sections: [
          {
            heading: '1. Responsable del tratamiento',
            paragraphs: [
              'En cumplimiento del Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), se informa de que los datos personales recogidos a través de percepcionuniversal.com serán tratados bajo la responsabilidad de:',
            ],
            list: [
              'Titular: Erick Navarrete / [RAZÓN SOCIAL O DATOS FISCALES COMPLETOS]',
              'Identificación fiscal: [NÚMERO DE IDENTIFICACIÓN FISCAL]',
              'Domicilio: [DIRECCIÓN POSTAL COMPLETA, CIUDAD, PAÍS]',
              'Correo electrónico de contacto: contacto@percepcionuniversal.com',
            ],
          },
          {
            heading: '2. Finalidad del tratamiento',
            paragraphs: [
              'Los datos facilitados voluntariamente por la persona usuaria (por ejemplo, en el formulario de Cartas de Percepción o comunicaciones directas) se utilizarán exclusivamente para:',
            ],
            list: [
              'Gestionar la suscripción a futuros envíos editoriales cuando el proveedor de newsletter esté conectado.',
              'Responder consultas o mensajes enviados a contacto@percepcionuniversal.com.',
              'Cumplir las obligaciones legales aplicables.',
            ],
          },
          {
            heading: '3. Legitimación y conservación',
            paragraphs: [
              'La base legal es el consentimiento expreso prestado al marcar la casilla correspondiente (art. 6.1.a RGPD), revocable en cualquier momento escribiendo a contacto@percepcionuniversal.com.',
              'En ausencia de un proveedor de correo configurado en el entorno actual, el formulario de Cartas de Percepción no transmite ni simula altas en listas externas.',
            ],
          },
          {
            heading: '4. Derechos de las personas interesadas',
            paragraphs: [
              'Puedes ejercer tus derechos de acceso, rectificación, supresión, limitación, oposición y portabilidad escribiendo a contacto@percepcionuniversal.com.',
            ],
          },
        ],
      },
      'aviso-legal': {
        id: 'aviso-legal',
        eyebrow: 'Documento legal',
        title: 'Aviso legal',
        updatedAt: 'Última actualización: 2026',
        sections: [
          {
            heading: '1. Datos identificativos',
            paragraphs: [
              'En cumplimiento de la Ley 34/2002 (LSSI-CE), el presente sitio web editorial pertenece a Percepción Universal · Erick Navarrete.',
            ],
            list: [
              'Titular: Erick Navarrete / [DATOS FISCALES COMPLETOS]',
              'Correo electrónico: contacto@percepcionuniversal.com',
              'Dominio: https://percepcionuniversal.com',
            ],
          },
          {
            heading: '2. Naturaleza editorial de los contenidos',
            paragraphs: [
              'Los ensayos, experimentos interactivos y textos de Percepción Universal tienen una finalidad divulgativa, filosófica y reflexiva. En ningún caso constituyen asesoramiento médico, psicológico, psiquiátrico, legal o financiero profesional.',
              'Los textos identificados como contenido editorial de demostración muestran la arquitectura del proyecto y no deben interpretarse como artículos científicos revisados por pares.',
            ],
          },
          {
            heading: '3. Propiedad intelectual',
            paragraphs: [
              'Los textos, estructura editorial, diseño e identidad visual de percepcionuniversal.com pertenecen a su titular o legítimos autores. Queda prohibida su reproducción comercial sin autorización previa, permitiéndose la cita breve con mención explícita a la fuente.',
            ],
          },
        ],
      },
      cookies: {
        id: 'cookies',
        eyebrow: 'Documento legal',
        title: 'Política de cookies',
        updatedAt: 'Última actualización: 2026',
        sections: [
          {
            heading: '1. Uso actual de cookies y almacenamiento local',
            paragraphs: [
              'En su versión actual, percepcionuniversal.com no utiliza cookies publicitarias, perfiles comerciales ni rastreadores analíticos de terceros.',
            ],
          },
          {
            heading: '2. Preferencias técnicas en tu navegador',
            paragraphs: [
              'El sitio emplea exclusivamente almacenamiento local técnico (localStorage) en tu navegador para recordar tus preferencias de lectura:',
            ],
            list: [
              'pu_theme: recuerda si prefieres el modo oscuro o claro.',
              'pu_lang: recuerda el idioma de navegación seleccionado (español o inglés).',
            ],
          },
          {
            heading: '3. Futuras integraciones',
            paragraphs: [
              'Si en el futuro se incorporasen herramientas de analítica o servicios externos que instalen cookies no técnicas, se actualizará esta política y se habilitará un panel previo de consentimiento antes de su activación.',
            ],
          },
        ],
      },
      sitemap: {
        id: 'sitemap',
        eyebrow: 'Índice del sitio',
        title: 'Sitemap editorial',
        updatedAt: 'percepcionuniversal.com',
        sections: [
          {
            heading: 'Páginas principales',
            paragraphs: ['Estructura completa de Percepción Universal:'],
            list: [
              'Inicio — Portada editorial (/)',
              'Explorar — Biblioteca editorial (/blog/)',
              'Experimentos — Experiencias interactivas (/experimentos/)',
              'Obras — Libros y publicaciones (/libros/la-clave-de-la-vibracion/)',
              'Sobre Erick — Autor, principios y manifiesto (/sobre-erick/)',
              'El Proyecto — Identidad y áreas de exploración (/sobre-percepcion/)',
              'Comunidad / Cartas (/comunidad/)',
              'Política de privacidad (/politica-de-privacidad/)',
              'Aviso legal (/aviso-legal/)',
              'Política de cookies (/politica-de-cookies/)',
            ],
          },
          {
            heading: 'Ensayos de demostración en biblioteca',
            paragraphs: ['Cada ensayo cuenta con URL propia en /blog/:'],
            list: ES_POSTS.map(
              (post) => `${post.category} · ${post.readTime} — ${post.title} (/blog/${post.canonicalSlug}/)`
            ),
          },
        ],
      },
    },
  },
  en: {
    meta: {
      brandLabel: 'Percepción Universal',
      homeAriaLabel: 'Percepción Universal Home',
      skipLabel: 'Skip to content',
      dotNavAria: 'Section navigation',
      dotNavGoTo: 'Go to',
      headerNavLeftAria: 'Primary navigation',
      headerNavRightAria: 'Social, controls and newsletter',
      mobileNavAria: 'Mobile navigation',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      langSwitchAria: 'Switch language',
      themeToLight: 'Switch to light theme',
      themeToDark: 'Switch to dark theme',
    },
    nav: {
      home: 'Home',
      blog: 'Explore',
      experiments: 'Experiments',
      about: 'About',
      aboutErick: 'About Erick',
      aboutEditorial: 'The Project',
      pillars: 'Areas',
      book: 'Works',
      project: 'The Project',
      community: 'Letters',
      bookFull: 'Works · La clave de la vibración',
    },
    sections: [
      { id: 'inicio', label: 'Home', shortTitle: 'Home' },
      { id: 'proyecto', label: '01 · Purpose', shortTitle: 'Purpose' },
      { id: 'areas', label: '02 · Exploration Areas', shortTitle: 'Areas' },
      { id: 'blog', label: '03 · Explore', shortTitle: 'Explore' },
      { id: 'juego-percepcion', label: '04 · Experiment', shortTitle: 'Experiment' },
      { id: 'libro', label: 'Works · La clave de la vibración', shortTitle: 'Works' },
      { id: 'autor', label: '05 · About Erick', shortTitle: 'Erick' },
      { id: 'tiktok', label: '06 · Connect', shortTitle: 'Connect' },
      { id: 'comunidad', label: '07 · Perception Letters', shortTitle: 'Letters' },
      { id: 'footer', label: 'Footer', shortTitle: 'End' },
    ],
    hero: {
      eyebrow: 'A SPACE TO EXPLORE THE HUMAN EXPERIENCE',
      titleStart: 'We do not see the world as it is. We experience it through ',
      titleAccent: 'who we are.',
      lead: 'An exploration of consciousness, perception, and the ideas that help us understand our existence.',
      ctaPrimary: 'Explore content',
      ctaSecondary: 'Learn about the project',
      scrollAria: 'Scroll down',
      scrollLabel: 'Scroll',
      isotipoAlt: 'Official Percepción Universal emblem',
    },
    purpose: {
      eyebrow: '01 / THE PURPOSE',
      titleStart: 'Looking beyond ',
      titleAccent: 'the obvious.',
      paragraphs: [
        'We live interpreting the world through our thoughts, experiences, emotions, beliefs, and expectations. Yet we rarely pause to observe how we build that interpretation.',
        'Percepción Universal grows from that curiosity: exploring the mechanisms that shape our experience, questioning what we take for granted, and discovering new ways to understand ourselves and the universe we inhabit.',
        'It is not about finding final answers, but learning to ask better questions.',
      ],
      cta: 'Read the full manifesto',
    },
    areas: {
      eyebrow: '02 / EXPLORATION AREAS',
      titleStart: 'Three paths. One shared ',
      titleAccent: 'inquiry.',
      items: [
        {
          id: 'pilar-percepcion',
          categoryKey: 'Perception',
          eyebrow: 'PERCEPTION',
          title: 'The reality we ',
          titleAccent: 'interpret.',
          subtitle: 'Area 01 · Perception',
          copy: 'How our senses, thoughts, experiences, and beliefs construct the way we see the world.',
          topicsLabel: 'Topics',
          topics: 'Psychology, perception, beliefs, reality, and cognitive biases.',
          cta: 'Explore Perception →',
        },
        {
          id: 'pilar-consciencia',
          categoryKey: 'Consciousness',
          eyebrow: 'CONSCIOUSNESS',
          title: 'The universe we ',
          titleAccent: 'experience.',
          subtitle: 'Area 02 · Consciousness',
          copy: 'The mind, attention, and the capacity to observe our own experience. What does it mean to be conscious?',
          topicsLabel: 'Topics',
          topics: 'Mind, attention, presence, observer, and introspection.',
          cta: 'Explore Consciousness →',
        },
        {
          id: 'pilar-existencia',
          categoryKey: 'Existence',
          eyebrow: 'EXISTENCE',
          title: 'The meaning of ',
          titleAccent: 'being alive.',
          subtitle: 'Area 03 · Existence',
          copy: 'A look at the questions running through existence, from philosophy and spirituality to our relationship with the universe.',
          topicsLabel: 'Topics',
          topics: 'Philosophy, spirituality, identity, meaning, and the universe.',
          cta: 'Explore Existence →',
        },
      ],
    },
    blog: {
      eyebrow: '03 / EXPLORE',
      titleStart: 'Ideas that invite a ',
      titleAccent: 'different gaze.',
      lead: 'Essays, reflections, and inquiries on what surrounds us and what unfolds within us. A quiet space to go deeper, connect concepts, and discover perspectives you may not have considered.',
      viewAll: 'View all publications',
      readEssay: 'Read essay',
      allCategories: 'All',
      archiveEyebrow: 'Editorial Library · Explore',
      archiveTitleStart: 'Explore ideas. Question perspectives. Widen ',
      archiveTitleAccent: 'your gaze.',
      archiveLead:
        'An open library of essays, reflections, and inquiries on consciousness, perception, and existence.',
      archiveMetaTitle: 'Explore — Editorial Library | Percepción Universal',
      archiveMetaDescription:
        'An open library of essays on perception, consciousness, and existence. Search, filter by category, and read each essay in full.',
      searchPlaceholder: 'Search by title, topic, or concept...',
      searchAria: 'Search publications in the library',
      sortNewest: 'Newest first',
      sortOldest: 'Oldest first',
      sortAria: 'Chronological order',
      demoNote:
        'Current essays serve as demonstration editorial content showing the library structure, rather than peer-reviewed scientific publications.',
      demoBadge: 'Demo essay',
      authorPrefix: 'By',
      relatedConceptsTitle: 'Related concepts',
      recommendedTitle: 'Recommended essays',
      breadcrumbHome: 'Home',
      breadcrumbBlog: 'Explore',
      backToBlog: 'Back to library',
      backToHome: 'Back to home',
      emptyCategory: 'No publications match your search or selected category.',
      featuredLabel: 'Featured',
      previewLabel: 'Previewing',
      archiveCountLabel: 'publications',
    },
    experimentsSection: {
      eyebrow: '04 / EXPERIMENT',
      titleStart: 'Not everything is understood by reading. Some things must be ',
      titleAccent: 'experienced.',
      lead: 'Have you ever seen something and later discovered it was not what you assumed? Explore brief experiments on perception, attention, memory, and consciousness to see how your mind shapes experience.',
      cta: 'Discover the experiments',
    },
    book: {
      eyebrow: 'WORKS · PUBLICATION',
      titleStart: 'La clave de la ',
      titleAccent: 'vibración',
      subtitle: 'Consciousness, energy, and conscious creation of reality · Erick Navarrete',
      lead: 'Some questions need room to unfold. This book examines how recurring thoughts, internal states, and daily habits influence how we perceive and respond to everyday life.',
      copy: 'Free from dogma or instant promises, it invites honest observation and practical coherence between what you think, feel, and do.',
      highlights: [
        'Grounded reflection on internal states, mental habits, and perception.',
        'The everyday link between attention, emotion, and choices.',
        'Practical coherence beyond commercial spiritual clichés.',
      ],
      cta: 'View on Amazon →',
      secondaryCta: 'Explore Works',
      coverAria: 'View La clave de la vibración on Amazon',
      coverAlt:
        'Book cover of La clave de la vibración: Consciousness, energy, and conscious creation of reality',
    },
    social: {
      eyebrow: '06 / CONNECT',
      titleStart: 'Ideas do not end ',
      titleAccent: 'here.',
      lead: 'Some reflections begin in an essay; others start with a question, a conversation, or an everyday observation. You can also follow these inquiries across video and social platforms.',
      cta: 'Keep exploring',
      channels: [
        {
          id: 'tiktok',
          name: 'TikTok',
          role: 'Reflections and short-form video',
          description: 'Concise audiovisual notes on perception, attention, and daily questions.',
          url: 'https://www.tiktok.com/@percepcionuniversal',
          ctaLabel: 'Open TikTok →',
          pendingLabel: 'Configurable link coming soon',
        },
        {
          id: 'instagram',
          name: 'Instagram',
          role: 'Ideas, imagery, and notes',
          description: 'Visual essays, quiet fragments, and reflections for thoughtful reading.',
          url: '',
          ctaLabel: 'Open Instagram →',
          pendingLabel: 'Configurable link coming soon',
        },
        {
          id: 'youtube',
          name: 'YouTube',
          role: 'Conversations and deep-dive explorations',
          description: 'Longer conversations on consciousness, mind, and lived human experience.',
          url: '',
          ctaLabel: 'Open YouTube →',
          pendingLabel: 'Configurable link coming soon',
        },
      ],
    },
    author: {
      eyebrow: '05 / ABOUT THE PROJECT',
      titleStart: 'Behind every question lies a ',
      titleAccent: 'search.',
      subtitle: 'I am Erick, creator of Percepción Universal',
      role: 'Author & editorial creator · Percepción Universal',
      paragraphs: [
        'This project grows out of a question running through much of my work: understanding how we experience reality, what conditions us, and what becomes visible when we learn to observe.',
        'I enjoy connecting ideas from psychology, philosophy, science, and spirituality—exploring where they meet while respecting how they differ.',
        'I do not aim to hand down absolute truths or prepackaged answers. Percepción Universal is the space where those inquiries take form.',
      ],
      ctaProfile: 'Learn more about Erick',
      ctaAuthor: 'Amazon Author Profile →',
      ctaSite: 'ericknavarrete.com →',
      isotipoAlt: 'Official Percepción Universal emblem alongside Erick Navarrete intro',
    },
    start: {
      eyebrow: 'Continue',
      titleStart: 'Begin with a ',
      titleAccent: 'different question.',
      copyStart: 'Browse the essay library at your own pace, or explore ',
      copyBook: 'La clave de la vibración',
      copyEnd: ' in the works section.',
      ctaPrimary: 'Go to Explore',
      ctaSecondary: 'View Works',
    },
    community: {
      eyebrow: '07 / PERCEPTION LETTERS',
      titleStart: 'A pause to ',
      titleAccent: 'think.',
      copy: 'New essays, reflections, and questions to explore perception, consciousness, and being alive. Without noise or unnecessary emails—only ideas worth a little more attention.',
      placeholder: 'you@email.com',
      emailAria: 'Email address to receive letters',
      consentPrefix: 'I accept the ',
      consentLink: 'Privacy Policy',
      consentSuffix: ' to receive editorial updates once the newsletter provider is connected.',
      cta: 'Receive the letters',
      submitting: 'Sending...',
      errorInvalid: 'Please enter a valid email address.',
      errorConsent: 'Please accept the privacy and consent checkbox first.',
      notConfiguredNotice:
        'This form is structured for an email marketing provider that is not yet connected. To avoid simulating a fake subscription, nothing is falsely enrolled—you may write directly to contacto@percepcionuniversal.com.',
      successPrefix: 'Thank you!',
      successSuffix: 'your request has been recorded.',
      errorSubmit:
        'Could not process the submission right now. Please try again later or email contacto@percepcionuniversal.com.',
      secondaryLink: 'Or help shape the upcoming reader community →',
    },
    drawer: {
      readerAria: 'Editorial reader',
      close: 'Close ✕',
      interestedTitle: 'Continue exploring',
      readBookCta: 'View "La clave de la vibración" →',
      nextEssay: 'Next essay',
    },
    footer: {
      logoAria: 'Back to top of Percepción Universal',
      tagline:
        'An exploration of consciousness, perception, and existence. Independent editorial project by Erick Navarrete.',
      exploreTitle: 'Sections',
      exploreHome: 'Home',
      exploreBlog: 'Explore',
      exploreExperiments: 'Experiments',
      exploreBook: 'Works',
      exploreAboutErick: 'About Erick',
      exploreEditorial: 'The Project',
      exploreCommunity: 'Letters / Community',
      connectTitle: 'Connect',
      connectTiktok: 'TikTok (@percepcionuniversal)',
      connectInstagram: 'Instagram (configurable)',
      connectYoutube: 'YouTube (configurable)',
      connectAmazon: 'Amazon Author',
      connectWaitlist: 'Perception Letters',
      legalTitle: 'Legal & Contact',
      legalPrivacy: 'Privacy Policy',
      legalNotice: 'Legal Notice',
      legalCookies: 'Cookie Policy',
      legalSitemap: 'Sitemap',
      rights: 'All rights reserved.',
      backToTop: 'Back to top',
      backToTopAria: 'Scroll back to top',
      copyrightLine: 'Percepción Universal · Erick Navarrete',
      designerPrefix: 'Contact:',
      designerName: 'contacto@percepcionuniversal.com',
    },
    pages: {
      experiments: {
        metaTitle: 'Experiments — Perception, Attention & Memory | Percepción Universal',
        metaDescription:
          'Interactive experiments on optical illusions, selective attention, constructive memory, and visual perception.',
        breadcrumb: 'Experiments',
        eyebrow: 'Editorial Lab · Experiments',
        titleStart: 'Experiment to ',
        titleAccent: 'understand.',
        lead: 'Small interactive experiences designed to let us observe how our mind works and question how we interpret the world.',
        categoriesLabel: 'Experiment categories',
        categories: [
          {
            id: 'ilusiones-opticas',
            label: 'Optical illusions',
            experimentKey: 'optical',
            summary: 'See how surrounding context bends perceived tone, length, and size.',
          },
          {
            id: 'percepcion-visual',
            label: 'Visual perception',
            experimentKey: 'optical',
            summary: 'Vision compares relative cues rather than measuring raw physical values.',
          },
          {
            id: 'atencion-selectiva',
            label: 'Selective attention',
            experimentKey: 'attention',
            summary: 'Notice how semantic distractors compete with deliberate visual focus.',
          },
          {
            id: 'memoria',
            label: 'Memory',
            experimentKey: 'memory',
            summary: 'Experience how constructive memory infers related words that never appeared.',
          },
          {
            id: 'interpretacion-estimulos',
            label: 'Stimulus interpretation',
            experimentKey: 'attention',
            summary: 'When signals compete, automatic habits outrun deliberate reading.',
          },
        ],
        attentionTest: {
          eyebrow: 'Experiment 02 · Selective attention & interference',
          title: 'Counting under semantic distraction',
          lead: 'Count how many times the exact word "SEE" appears in the sequence below while ignoring closely related vision words.',
          startBtn: 'Start sequence',
          resetBtn: 'Reset test',
          instruction: 'Scan left to right and select the exact count for "SEE":',
          question: 'How many times does the exact word "SEE" appear?',
          scoreLabel: 'Observation',
          resultRight: 'Sharp attention: you separated the exact target from semantic distractors.',
          resultMissed: 'Semantic interference pulled focus during the scan.',
          explanation:
            'The exact word "SEE" appears 3 times. Related words like "SEEN", "SEED", "LOOK", and "EYES" trigger overlapping visual and semantic associations.',
          targetWord: 'SEE',
          items: [
            { word: 'LOOK', countTarget: false },
            { word: 'SEE', countTarget: true },
            { word: 'SEEN', countTarget: false },
            { word: 'LIGHT', countTarget: false },
            { word: 'SEED', countTarget: false },
            { word: 'SEE', countTarget: true },
            { word: 'EYES', countTarget: false },
            { word: 'WATCH', countTarget: false },
            { word: 'SEEM', countTarget: false },
            { word: 'SEE', countTarget: true },
            { word: 'GAZE', countTarget: false },
            { word: 'CLEAR', countTarget: false },
          ],
        },
        memoryTest: {
          eyebrow: 'Experiment 03 · Constructive memory',
          title: 'Did you remember it—or infer it?',
          lead: 'Read these 8 sleep-related words carefully for a few seconds, then test which ones actually appeared.',
          phaseStudyTitle: 'Phase 1 · Observe the list',
          phaseStudyHint: 'Take a few seconds to read all eight words without writing them down.',
          readyBtn: 'Proceed to recall →',
          phaseRecallTitle: 'Phase 2 · Select only the words you saw',
          phaseRecallHint: 'Check only the items that appeared verbatim on the previous step.',
          checkBtn: 'Check my memory →',
          replayBtn: 'Try again',
          studyWords: [
            'Bed',
            'Pillow',
            'Night',
            'Rest',
            'Sheets',
            'Silence',
            'Darkness',
            'Eyelids',
          ],
          testWords: [
            { word: 'Pillow', wasInList: true },
            { word: 'Sleep', wasInList: false, isLure: true },
            { word: 'Night', wasInList: true },
            { word: 'Mountain', wasInList: false },
            { word: 'Darkness', wasInList: true },
            { word: 'Dream', wasInList: false, isLure: true },
            { word: 'Sheets', wasInList: true },
            { word: 'Clock', wasInList: false },
          ],
          resultTitle: 'Recall result',
          lureCaught:
            'Associative memory filled in closely related lure words ("Sleep" or "Dream") that were never shown.',
          lureAvoided:
            'You spotted the thematic lures ("Sleep" and "Dream"), which most minds infer automatically.',
          explanation:
            'Inspired by the Deese-Roediger-McDermott paradigm in cognitive psychology: human memory reconstructs meaning rather than replaying untouched files.',
        },
        nextStepsEyebrow: 'Keep exploring',
        nextStepsTitle: 'Connect experience with reading',
        ctaBlog: 'Explore essays in the library →',
        ctaEditorial: 'Read the project manifesto',
      },
      aboutErick: {
        metaTitle: 'About Erick Navarrete — Author & Creator | Percepción Universal',
        metaDescription:
          'Meet Erick Navarrete, creator of Percepción Universal: origin, investigated themes, four perspectives, guiding principles, and manifesto.',
        eyebrow: 'About Erick / About the Project',
        titleStart: 'An inquiry that becomes ',
        titleAccent: 'words.',
        role: 'Creator of Percepción Universal · Author of La clave de la vibración',
        subtitle:
          'I am Erick Navarrete. I write and research how we experience reality, what shapes our lens, and how to ask clearer questions.',
        introParagraphs: [
          'Percepción Universal was not created to lecture anyone on how to live or offer sealed answers. It grew from a steady personal question: why so much of daily life runs on autopilot, and what shifts when we learn to observe how we interpret.',
          'My voice here is that of a writer who investigates, compares ideas, and shares open reflections with clarity rather than authority.',
        ],
        portraitAlt: 'Percepción Universal emblem — space reserved for Erick Navarrete portrait',
        portraitNote: 'Reserved space for Erick Navarrete editorial portrait',
        trajectoryEyebrow: 'Origin & motivation',
        trajectoryTitle: 'How this editorial inquiry began',
        trajectory: [
          {
            period: 'Question',
            heading: 'Noticing the invisible filter',
            body: 'It started by watching a recurring human scene: facing the same facts, two people walk away living opposite emotional realities. Understanding that perceptual mechanism became the core thread.',
          },
          {
            period: 'Bridge',
            heading: 'Connecting disciplines without blurring boundaries',
            body: 'I began reading across cognitive psychology, philosophy, science communication, and contemplative traditions—making sure empirical claims stay distinct from existential reflection.',
          },
          {
            period: 'Home',
            heading: 'From books and video notes to a lasting library',
            body: 'Following the publication of La clave de la vibración and short-form video explorations, Percepción Universal brings essays, experiments, and works into one lasting digital home.',
          },
        ],
        themesEyebrow: 'Research focus',
        themesTitle: 'Three ongoing axes of inquiry',
        themes: [
          {
            num: '01',
            title: 'Perception & interpretation',
            desc: 'Cognitive biases, inherited beliefs, constructive memory, and the gap between facts and subjective stories.',
          },
          {
            num: '02',
            title: 'Consciousness & attention',
            desc: 'How selective focus shapes lived experience, metacognitive observation of thought, and presence.',
          },
          {
            num: '03',
            title: 'Existence & meaning',
            desc: 'Identity, personal narrative, philosophical inquiry, and non-dogmatic practical spirituality.',
          },
        ],
        perspectivesEyebrow: 'Perspectives connected',
        perspectivesTitle: 'Four distinct lenses, free of pseudoscience',
        perspectivesLead:
          'Connecting fields means respecting what each discipline can honestly claim. We keep four perspectives clearly differentiated:',
        perspectives: [
          {
            label: '01 · Science',
            desc: 'Knowledge grounded in research and verifiable evidence, never using scientific terms to disguise personal beliefs as fact.',
          },
          {
            label: '02 · Psychology',
            desc: 'Mental, emotional, attentional, and behavioral processes shaping how we interpret and respond.',
          },
          {
            label: '03 · Philosophy',
            desc: 'Questions, arguments, and frameworks examining reality, identity, and the limits of certainty.',
          },
          {
            label: '04 · Spirituality',
            desc: 'Lived perspectives on consciousness, stillness, and meaning—kept free of dogma or commercial slogans.',
          },
        ],
        principlesEyebrow: 'Guiding principles',
        principlesTitle: 'What guides the editorial work',
        principles: [
          'Depth without unnecessary complexity: clear, natural, evocative language.',
          'Critical thinking without cold academic distance.',
          'Spirituality without clichés or magical promises.',
          'Honest curiosity: asking sharper questions instead of claiming all answers.',
        ],
        manifestoEyebrow: 'Editorial manifesto',
        manifestoTitle: 'An invitation to observe',
        manifestoParagraphs: [
          'Not everything we believe is necessarily true. Not everything we perceive represents the whole of what exists. And not every answer we inherited deserves to go unquestioned.',
          'We are observers of a world we try to understand, yet we are also part of what we observe.',
          'Our mind interprets, our history conditions us, and our consciousness allows us to pause and watch the process.',
          'Perhaps understanding reality is not only about looking outward, but also learning to observe from where we are looking.',
          'At Percepción Universal we explore those questions.',
          'With curiosity, critical thinking, and spiritual openness—connecting knowledge, questioning beliefs, and opening fresh perspectives.',
          'Not to impose one way of seeing the world, but to widen the possibilities of understanding it.',
          'Because changing how we look can change how we experience existence.',
        ],
        philosophyQuote:
          'Changing how we look can change how we experience existence.',
        ctaBlog: 'Explore the essay library →',
        socialEyebrow: 'Ecosystem · Social channels',
        socialTitleStart: 'Questions continue across ',
        socialTitleAccent: 'multiple formats.',
        socialCopy:
          'Social channels help readers discover the project; this website is where ideas slow down and gain depth.',
        socialCta: `Follow ${SITE_DATA.tiktokHandle} on TikTok →`,
        linkEditorial: 'Read The Project →',
        linkBook: 'View Works →',
        linkCommunity: 'Perception Letters →',
      },
      editorial: {
        metaTitle: 'The Project — Percepción Universal | Manifesto & Areas',
        metaDescription:
          'Explore the identity of Percepción Universal, the manifesto "An invitation to observe", and our three core exploration areas.',
        eyebrow: 'The Project / Editorial Identity',
        titleStart: 'An exploration of consciousness, perception, and ',
        titleAccent: 'existence.',
        subtitle:
          'An independent editorial project built to investigate, question, connect disciplines, and widen perspectives on human experience.',
        manifestoEyebrow: 'Editorial manifesto',
        manifestoTitle: 'An invitation to observe',
        manifestoParagraphs: [
          'Not everything we believe is necessarily true. Not everything we perceive represents the whole of what exists. And not every answer we inherited deserves to go unquestioned.',
          'We are observers of a world we try to understand, yet we are also part of what we observe.',
          'Our mind interprets, our history conditions us, and our consciousness allows us to pause and watch the process.',
          'Perhaps understanding reality is not only about looking outward, but also learning to observe from where we are looking.',
          'At Percepción Universal we explore those questions.',
          'With curiosity, critical thinking, and spiritual openness—connecting knowledge, questioning beliefs, and opening fresh perspectives.',
          'Not to impose one way of seeing the world, but to widen the possibilities of understanding it.',
          'Because changing how we look can change how we experience existence.',
        ],
        manifestoQuote:
          'We do not see the world as it is. We experience it through who we are.',
        pillarsEyebrow: 'Exploration areas',
        pillarsTitle: 'Three paths. One shared inquiry.',
        pillars: [
          {
            num: '01',
            title: 'Perception',
            lead: 'The reality we interpret.',
            body: 'How our senses, thoughts, experiences, and beliefs shape how we see the world. Topics: psychology, perception, beliefs, reality, and cognitive biases.',
          },
          {
            num: '02',
            title: 'Consciousness',
            lead: 'The universe we experience.',
            body: 'The mind, attention, and our capacity to observe lived experience. Topics: mind, attention, presence, observer, and introspection.',
          },
          {
            num: '03',
            title: 'Existence',
            lead: 'The meaning of being alive.',
            body: 'Questions across philosophy, spirituality, identity, meaning, and our relationship with the universe.',
          },
        ],
        perspectivesEyebrow: 'Editorial standard',
        perspectivesTitle: 'Four differentiated perspectives',
        perspectivesNote:
          'Spiritual reflections are never presented as scientific facts, and pseudoscientific claims are never used for false authority.',
        perspectives: [
          { name: 'Science', desc: 'Knowledge supported by research and evidence.' },
          { name: 'Psychology', desc: 'Mental, emotional, and behavioral processes.' },
          { name: 'Philosophy', desc: 'Questions, arguments, and interpretations of existence.' },
          { name: 'Spirituality', desc: 'Lived perspectives on consciousness and meaning.' },
        ],
        nextStepsEyebrow: 'Keep exploring',
        nextStepsTitle: 'Other doors inside the project',
        linkAuthorTitle: 'About Erick Navarrete',
        linkAuthorDesc: 'Author introduction, origin of the search, and writing principles.',
        linkBookTitle: 'Works',
        linkBookDesc: 'Long-form books where deeper inquiries have room to unfold.',
        linkCommunityTitle: 'Perception Letters',
        linkCommunityDesc: 'Thoughtful newsletter and upcoming reader community.',
      },
      bookLanding: {
        metaTitle: 'Works — La clave de la vibración | Erick Navarrete · Percepción Universal',
        metaDescription:
          'Ideas also take shape in books. Discover Erick Navarrete’s published work and configurable book catalog.',
        breadcrumb: 'Works',
        eyebrow: 'Works · Books & Publications',
        pageTitleStart: 'Ideas also take shape in ',
        pageTitleAccent: 'books.',
        pageLead:
          'Some questions need more space to unfold. Works gathers books and extended reflections that invite deeper inquiry into experience, identity, and understanding.',
        titleStart: 'La clave de la ',
        titleAccent: 'vibración',
        subtitle: 'Consciousness, energy, and conscious creation of reality',
        authorLabel: 'Author: Erick Navarrete',
        lead: 'A book examining how recurring thoughts, internal emotional states, and daily habits shape how we perceive and respond to everyday life.',
        ctaBuy: 'View on Amazon →',
        ctaAuthor: 'About Erick Navarrete',
        synopsisEyebrow: 'About this work',
        synopsisTitle: 'Beyond quick slogans',
        synopsisParagraphs: [
          'Popular spiritual commentary often repeats words like "vibration" and "energy" without examining how they relate to everyday mental habits or how we interpret daily events.',
          'This book focuses on observing internal states honestly and exploring coherence between thought, emotion, and daily choices.',
          'Rather than offering instant promises, it invites calm observation and grounded personal responsibility.',
        ],
        synopsisQuote:
          'No fast formulas or absolute claims—only observation, clarity, and everyday coherence.',
        forWhoEyebrow: 'Reading focus',
        forWhoTitle: 'Who this book speaks to',
        forWhoItems: [
          'Readers interested in observing internal states and mental habits honestly.',
          'People tired of motivational clichés who prefer grounded, reflective writing.',
          'Anyone wanting to connect reflection on consciousness with practical daily decisions.',
        ],
        insideEyebrow: 'Core themes',
        insideTitle: 'Themes explored in the book',
        insideItems: [
          {
            num: '01',
            title: 'Internal states & perception',
            desc: 'How emotional and mental states shift the way everyday situations appear.',
          },
          {
            num: '02',
            title: 'Thoughts, emotions & habits',
            desc: 'The concrete link between daily mental patterns and sustained actions.',
          },
          {
            num: '03',
            title: 'Coherence in action',
            desc: 'Noticing gaps between thinking, feeling, and doing without self-deception.',
          },
          {
            num: '04',
            title: 'Attention & responsibility',
            desc: 'Spotting autopilot early enough to respond with clearer judgment.',
          },
        ],
        upcomingEyebrow: 'Growing catalog',
        upcomingTitle: 'Future works and editorial notebooks',
        upcomingCopy:
          'Percepción Universal is a living editorial project. Future books will appear here once real publications exist, without invented titles or placeholder links.',
        closingTitle: 'Access the published book',
        closingCopy: 'Available via Amazon through the configurable external link.',
        closingCta: 'Open on Amazon →',
      },
      communityPage: {
        metaTitle: 'Perception Letters & Community — Percepción Universal',
        metaDescription:
          'Help shape the upcoming reader community and sign up for Perception Letters.',
        eyebrow: 'Community in progress',
        titleStart: 'Thinking together, without ',
        titleAccent: 'noise.',
        lead: 'Before opening a reader space, we want to hear which topics and formats feel genuinely worthwhile to you.',
        stepLabel: 'Step',
        ofLabel: 'of',
        prev: '← Back',
        next: 'Next →',
        submit: 'Submit & join →',
        submitting: 'Sending...',
        step1: {
          eyebrow: 'Interests',
          title: 'What would you enjoy exploring in this space?',
          hint: 'Select one or more options.',
          options: [
            'Shared essay reading and thoughtful discussion',
            'Open questions on perception and mind',
            'Observation and attention experiments',
            'Early drafts of long-form essays',
            'Conversations on books and philosophy',
          ],
          errorRequired: 'Please select at least one option to continue.',
        },
        step2: {
          eyebrow: 'Format',
          title: 'Which format fits your rhythm best?',
          hint: 'Choose one option.',
          options: [
            'Email letters',
            'Written forum / calm reading circle',
            'Occasional live conversations',
            'No preference',
          ],
          errorRequired: 'Please choose a format to continue.',
        },
        step3: {
          eyebrow: 'Your question',
          title: 'Is there a question on perception, consciousness, or existence you would love to explore?',
          hint: 'This step is completely optional.',
          placeholder: 'Share a question, concept, or theme for upcoming essays...',
          optionalTag: 'Optional',
        },
        step4: {
          eyebrow: 'Contact',
          title: 'Where should we reach you when it opens?',
          nameLabel: 'Name',
          namePlaceholder: 'Your name',
          emailLabel: 'Email address',
          emailPlaceholder: 'you@email.com',
          consentPrefix: 'I have read and accept the ',
          consentLink: 'Privacy Policy',
          consentSuffix:
            ' and consent to Percepción Universal contacting me regarding the upcoming community.',
          errorName: 'Please enter your name.',
          errorEmail: 'Please enter a valid email address.',
          errorConsent: 'Please accept the Privacy Policy to continue.',
        },
        success: {
          eyebrow: 'Request received',
          title: 'Thank you for sharing your perspective.',
          message: 'We have recorded your preferences and will notify you when the space opens.',
          backHome: 'Back to home',
          goBlog: 'Go to Explore →',
        },
        errorSubmit:
          'Could not submit right now. Please check your connection or email contacto@percepcionuniversal.com.',
      },
    },
    posts: EN_POSTS,
    legalDocs: {
      privacidad: {
        id: 'privacidad',
        eyebrow: 'Legal Document',
        title: 'Privacy Policy',
        updatedAt: 'Last updated: 2026',
        sections: [
          {
            heading: '1. Data Controller',
            paragraphs: [
              'Under GDPR (EU) 2016/679, personal data collected via percepcionuniversal.com is handled under the responsibility of:',
            ],
            list: [
              'Owner: Erick Navarrete / [FULL LEGAL DETAILS]',
              'Contact email: contacto@percepcionuniversal.com',
            ],
          },
          {
            heading: '2. Purpose & Consent',
            paragraphs: [
              'Email addresses provided voluntarily are used strictly to deliver editorial letters once an email provider is connected or to reply to direct inquiries.',
              'When no external email provider is configured, the newsletter form clearly informs users and does not simulate fake enrollments.',
            ],
          },
          {
            heading: '3. Rights',
            paragraphs: [
              'You may request access, rectification, or deletion at any time by writing to contacto@percepcionuniversal.com.',
            ],
          },
        ],
      },
      'aviso-legal': {
        id: 'aviso-legal',
        eyebrow: 'Legal Document',
        title: 'Legal Notice',
        updatedAt: 'Last updated: 2026',
        sections: [
          {
            heading: '1. Identification',
            paragraphs: [
              'This editorial website belongs to Percepción Universal · Erick Navarrete (contacto@percepcionuniversal.com).',
            ],
          },
          {
            heading: '2. Editorial Nature',
            paragraphs: [
              'Essays, experiments, and reflections published here are strictly educational, philosophical, and reflective—never medical, psychological, legal, or financial advice.',
              'Items marked as demonstration content illustrate the library architecture rather than peer-reviewed scientific articles.',
            ],
          },
        ],
      },
      cookies: {
        id: 'cookies',
        eyebrow: 'Legal Document',
        title: 'Cookie Policy',
        updatedAt: 'Last updated: 2026',
        sections: [
          {
            heading: '1. Current Cookie Usage',
            paragraphs: [
              'In its current edition, percepcionuniversal.com uses no advertising cookies or third-party behavioral tracking.',
            ],
          },
          {
            heading: '2. Technical Local Preferences',
            paragraphs: [
              'Only minimal browser localStorage keys are used to remember theme mode (pu_theme) and interface language (pu_lang).',
            ],
          },
        ],
      },
      sitemap: {
        id: 'sitemap',
        eyebrow: 'Site Index',
        title: 'Editorial Sitemap',
        updatedAt: 'percepcionuniversal.com',
        sections: [
          {
            heading: 'Main Pages',
            paragraphs: ['Complete navigation architecture of Percepción Universal:'],
            list: [
              'Home (/)',
              'Explore — Editorial Library (/blog/)',
              'Experiments (/experimentos/)',
              'Works (/libros/la-clave-de-la-vibracion/)',
              'About Erick (/sobre-erick/)',
              'The Project (/sobre-percepcion/)',
              'Letters & Community (/comunidad/)',
              'Privacy Policy (/politica-de-privacidad/)',
              'Legal Notice (/aviso-legal/)',
              'Cookie Policy (/politica-de-cookies/)',
            ],
          },
          {
            heading: 'Demonstration Essays',
            paragraphs: ['Each essay lives at its dedicated URL under /blog/:'],
            list: EN_POSTS.map(
              (post) => `${post.category} · ${post.readTime} — ${post.title} (/blog/${post.canonicalSlug}/)`
            ),
          },
        ],
      },
    },
  },
};
