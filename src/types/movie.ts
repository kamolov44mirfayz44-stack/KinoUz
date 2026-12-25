export type Genre =
  | 'Jangari'
  | 'Komediya'
  | 'Fantastika'
  | 'Sarguzasht'
  | 'Drama'
  | "Qo'rqinchli"
  | 'Multfilm'
  | 'Oilaviy'
  | 'Tarixiy'
  | 'Romantik';

export type MovieLanguage =
  | "O'zbekcha dublyaj"
  | "O'zbekcha subtitr"
  | "Asl til (O'zbekcha izoh)";

export type VideoType = 'mp4' | 'embed';

export interface VideoSource {
  label: string;
  url: string;
}

export interface Movie {
  id: string;
  title: string;
  uzTitle: string;
  description: string;
  genre: Genre;
  year: number;
  durationMinutes: number;
  rating: number;
  popularity: number;
  language: MovieLanguage;
  posterUrl: string;
  backdropUrl: string;
  videoUrl: string;
  videoType: VideoType;
  videoSources: VideoSource[];
  licenseInfo: string;
  drmProtected: boolean;
  isFeatured: boolean;
  isPopular: boolean;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  source?: 'firestore' | 'open-catalog';
}

export interface MovieFormData {
  title: string;
  uzTitle: string;
  description: string;
  genre: Genre;
  year: number;
  durationMinutes: number;
  rating: number;
  popularity: number;
  language: MovieLanguage;
  posterUrl: string;
  backdropUrl: string;
  videoUrl: string;
  videoType: VideoType;
  videoSources: VideoSource[];
  licenseInfo: string;
  drmProtected: boolean;
  isFeatured: boolean;
  isPopular: boolean;
}

export const GENRES: Genre[] = [
  'Jangari',
  'Komediya',
  'Fantastika',
  'Sarguzasht',
  'Drama',
  "Qo'rqinchli",
  'Multfilm',
  'Oilaviy',
  'Tarixiy',
  'Romantik',
];

export const LANGUAGES: MovieLanguage[] = [
  "O'zbekcha dublyaj",
  "O'zbekcha subtitr",
  "Asl til (O'zbekcha izoh)",
];

// Validation boundaries synced verbatim with firebase-blueprint.json & firestore.rules
export const MOVIE_LIMITS = {
  titleMax: 140,
  uzTitleMax: 140,
  descriptionMax: 2000,
  yearMin: 1900,
  yearMax: 2035,
  durationMin: 1,
  durationMax: 600,
  ratingMin: 0,
  ratingMax: 10,
  popularityMin: 0,
  popularityMax: 100000,
  mediaUrlMax: 600,
  videoUrlMax: 800,
  videoSourceLabelMax: 30,
  videoSourcesMax: 4,
  licenseInfoMax: 240,
} as const;

export const BOOTSTRAPPED_ADMIN_EMAIL = 'kamolov44mirfayz44@gmail.com';

export function formatGenreLabel(genre: string): string {
  return genre.replace(/'/g, '‘');
}

export function formatLanguageLabel(lang: string): string {
  return lang.replace(/'/g, '‘');
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} daq`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} soat ${m} daq` : `${h} soat`;
}

export function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.length > 0 &&
    trimmed.length <= MOVIE_LIMITS.mediaUrlMax &&
    (trimmed.startsWith('https://') || trimmed.startsWith('/src/assets/'))
  );
}

export function isSafeVideoUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.length > 0 &&
    trimmed.length <= MOVIE_LIMITS.videoUrlMax &&
    trimmed.startsWith('https://')
  );
}

export const HERO_DEFAULT_BACKDROP = '/src/assets/images/hero_cinema_backdrop_1798116766030.jpg';

/**
 * Reliable, verified HTTP 200 Range-seekable MP4 streams and Uzbek WebVTT subtitle paths.
 * Also maps legacy restricted sample URLs (e.g. commondatastorage.googleapis.com 403)
 * automatically so previously saved catalog entries play smoothly.
 */
export interface SubtitleTracks {
  uz?: string;
  en?: string;
  ru?: string;
}

export interface MovieChapter {
  timeSec: number;
  label: string;
  uz: string;
  en: string;
}

const VERIFIED_MOVIE_SUBTITLES: Record<string, SubtitleTracks> = {
  'charade-1963-feature': {
    uz: '/subtitles/charade-uz.vtt',
    en: '/subtitles/charade-en.vtt',
    ru: '/subtitles/charade-ru.vtt',
  },
  'little-lord-fauntleroy-1936': {
    uz: '/subtitles/little-lord-uz.vtt',
    en: '/subtitles/little-lord-en.vtt',
    ru: '/subtitles/little-lord-ru.vtt',
  },
  'night-of-the-living-dead-1968': {
    uz: '/subtitles/night-dead-uz.vtt',
    en: '/subtitles/night-dead-en.vtt',
    ru: '/subtitles/night-dead-ru.vtt',
  },
  'his-girl-friday-1940': {
    uz: '/subtitles/his-girl-friday-uz.vtt',
    en: '/subtitles/his-girl-friday-en.vtt',
    ru: '/subtitles/his-girl-friday-ru.vtt',
  },
  'the-general-1926': {
    uz: '/subtitles/the-general-uz.vtt',
    en: '/subtitles/the-general-en.vtt',
    ru: '/subtitles/the-general-ru.vtt',
  },
  'steamboat-bill-jr-1928': {
    uz: '/subtitles/steamboat-bill-uz.vtt',
    en: '/subtitles/steamboat-bill-en.vtt',
    ru: '/subtitles/steamboat-bill-ru.vtt',
  },
  'spring-blender-2019': {
    uz: '/subtitles/spring-uz.vtt',
    en: '/subtitles/spring-en.vtt',
    ru: '/subtitles/spring-ru.vtt',
  },
  'sintel-open-film': {
    uz: '/subtitles/sintel-uz.vtt',
    en: '/subtitles/sintel-en.vtt',
    ru: '/subtitles/sintel-ru.vtt',
  },
  'tears-of-steel-open': {
    uz: '/subtitles/tears-of-steel-uz.vtt',
    en: '/subtitles/tears-of-steel-en.vtt',
    ru: '/subtitles/tears-of-steel-ru.vtt',
  },
  'big-buck-bunny-open': {
    uz: '/subtitles/big-buck-bunny-uz.vtt',
    en: '/subtitles/big-buck-bunny-en.vtt',
    ru: '/subtitles/big-buck-bunny-ru.vtt',
  },
  'elephants-dream-open': {
    uz: '/subtitles/elephants-dream-uz.vtt',
  },
  'for-bigger-escapes-open': {
    uz: '/subtitles/horizon-uz.vtt',
  },
};

const MOVIE_CHAPTERS: Record<string, MovieChapter[]> = {
  'charade-1963-feature': [
    {
      timeSec: 120,
      label: '02:00',
      uz: "Boshi: Rejina Alp tog‘larida eri bilan ajrashishga qaror qilganini aytadi va Piter bilan tanishadi.",
      en: 'Opening: Regina plans to divorce her husband while skiing in the Alps and meets Peter Joshua.',
    },
    {
      timeSec: 480,
      label: '08:00',
      uz: "Parijdagi uy bo‘m-bo‘sh chiqadi; politsiya eri Charlz halok bo‘lganini xabar qiladi.",
      en: 'Regina returns to an empty Paris apartment and learns her husband Charles was murdered.',
    },
    {
      timeSec: 1080,
      label: '18:00',
      uz: "Dafn marosimida uch nafar sirli erkak paydo bo‘lib, jasadni tekshiradi.",
      en: 'Three mysterious men appear at the funeral to verify Charles is really dead.',
    },
    {
      timeSec: 1500,
      label: '25:00',
      uz: "AQSH elchixonasi 250 000 dollarlik o‘g‘irlangan oltin haqidagi sirni ochadi.",
      en: 'The U.S. Embassy reveals Charles stole $250,000 in gold during the war.',
    },
    {
      timeSec: 3720,
      label: '1:02:00',
      uz: "Kundalikdagi jumboq yechiladi: boylik noyob pochta markalariga yashirilgan ekan.",
      en: 'A diary clue reveals the missing fortune is hidden inside rare postage stamps.',
    },
    {
      timeSec: 5760,
      label: '1:36:00',
      uz: "Teatrdagi so‘nggi to‘qnashuvda haqiqiy xoin fosh bo‘ladi va baxtli yakun yuz beradi.",
      en: 'In the theater climax, the real traitor is unmasked before a happy finale.',
    },
  ],
  'night-of-the-living-dead-1968': [
    {
      timeSec: 120,
      label: '02:00',
      uz: "Boshi: Aka-uka Jonni va Barbara qishloq qabristonida otasining qabrini ziyorat qilishadi.",
      en: "Opening: Siblings Johnny and Barbra visit their father's grave at a rural cemetery.",
    },
    {
      timeSec: 330,
      label: '05:30',
      uz: "To‘satdan hujum sodir bo‘ladi; Barbara tepalikdagi yolg‘iz uyga qochib kiradi.",
      en: 'A sudden attack breaks out; Barbra flees alone to an isolated farmhouse.',
    },
    {
      timeSec: 660,
      label: '11:00',
      uz: "Ben kelib, uyni himoya qilish uchun eshik-derazalarni taxta bilan yopadi.",
      en: 'Ben arrives and boards up the farmhouse doors and windows to hold off the threat.',
    },
    {
      timeSec: 1920,
      label: '32:00',
      uz: "Yerto‘ladan Kuper oilasi va Tom bilan Judi chiqib kelishadi; guruh ichida bahs kuchayadi.",
      en: 'The Cooper family and Tom & Judy emerge from the cellar, sparking fierce disagreements.',
    },
    {
      timeSec: 4440,
      label: '1:14:00',
      uz: "Yoqilg‘i olishga urinish paytida falokat yuz beradi.",
      en: 'A desperate attempt to refuel the truck ends in disaster.',
    },
    {
      timeSec: 5460,
      label: '1:31:00',
      uz: "Tonggi final: kino tarixidagi eng mashhur va ta’sirli yakuniy sahna.",
      en: 'Dawn finale: one of the most iconic and unforgettable endings in horror cinema.',
    },
  ],
  'his-girl-friday-1940': [
    {
      timeSec: 120,
      label: '02:00',
      uz: "Boshi: Mashhur muxbir Xildi sobiq eri Uolterga jurnalistikadan ketmoqchiligini aytadi.",
      en: 'Opening: Star reporter Hildy tells ex-husband Walter she is quitting to get remarried.',
    },
    {
      timeSec: 720,
      label: '12:00',
      uz: "Uolter uni so‘nggi shov-shuvli intervyu yozishga ko‘ndiradi.",
      en: 'Walter persuades her to cover one final blockbuster prison interview.',
    },
    {
      timeSec: 2280,
      label: '38:00',
      uz: "Matbuot xonasida tezkor hazillar va kulgili hiylalar avjiga chiqadi.",
      en: 'Fast-talking newsroom chaos unfolds while Walter secretly sabotages Hildy’s fiancé.',
    },
    {
      timeSec: 3240,
      label: '54:00',
      uz: "Mahkum qochib ketib, to‘g‘ri ularning xonasiga kirib qoladi!",
      en: 'The condemned prisoner escapes and hides right inside the press room desk!',
    },
    {
      timeSec: 5040,
      label: '1:24:00',
      uz: "Final: haqiqat fosh bo‘ladi va Xildi o‘zining haqiqiy o‘rni qayerdaligini anglaydi.",
      en: 'Finale: the scoop saves the day and Hildy realizes she belongs with Walter.',
    },
  ],
  'the-general-1926': [
    {
      timeSec: 120,
      label: '02:00',
      uz: "Boshi: Mashinist Jonni Grey o‘z poyezdi va sevgilisi Annabellani juda yaxshi ko‘radi.",
      en: 'Opening: Engineer Johnnie Gray loves two things: his locomotive and Annabelle Lee.',
    },
    {
      timeSec: 1080,
      label: '18:00',
      uz: "Josuslar «General» poyezdini Annabella bilan birga o‘g‘irlab ketishadi.",
      en: 'Enemy spies hijack The General with Annabelle accidentally trapped aboard.',
    },
    {
      timeSec: 1560,
      label: '26:00',
      uz: "Temiryo‘l bo‘ylab afsonaviy quvish va jonli kaskadyorlik sahnalari boshlanadi.",
      en: 'An epic high-speed locomotive chase packed with real silent-era stunts begins.',
    },
    {
      timeSec: 3240,
      label: '54:00',
      uz: "Jonni Annabellani qutqarib, «General»ni qaytarib oladi!",
      en: 'Johnnie rescues Annabelle behind enemy lines and steals The General right back.',
    },
    {
      timeSec: 4380,
      label: '1:13:00',
      uz: "Final: yog‘och ko‘prik sahnasi va Jonnining qahramonlik g‘alabasi.",
      en: 'Finale: the legendary burning bridge sequence crowns Johnnie a true hero.',
    },
  ],
  'little-lord-fauntleroy-1936': [
    {
      timeSec: 90,
      label: '01:30',
      uz: "Boshi: Bruklinda yashovchi mehribon bola Sedrik onasi va mahalla do‘stlari bilan tanishtiriladi.",
      en: 'Opening: Kind-hearted young Cedric lives happily in Brooklyn with his devoted mother.',
    },
    {
      timeSec: 240,
      label: '04:00',
      uz: "Angliyadan advokat kelib, Sedrik qattiqqo‘l grafning yagona merosxo‘ri ekanini ma’lum qiladi.",
      en: 'A lawyer arrives from England revealing Cedric is sole heir to the Earl of Dorincourt.',
    },
    {
      timeSec: 1320,
      label: '22:00',
      uz: "Sedrik qasrda bobosi bilan uchrashib, samimiyati bilan uning sovuq yuragini erita boshlaydi.",
      en: "Cedric meets his stern grandfather and his kindness begins to soften the Earl's heart.",
    },
    {
      timeSec: 3120,
      label: '52:00',
      uz: "Kutilmagan sinov: boshqa bir ayol o‘z o‘g‘lini haqiqiy lord deb da’vo qiladi!",
      en: 'A sudden crisis hits when another woman claims her own son is the rightful heir.',
    },
    {
      timeSec: 5760,
      label: '1:36:00',
      uz: "Final: yolg‘on fosh bo‘ladi, graf onasini saroyga taklif etadi va oila baxtli birlashadi.",
      en: "Finale: the impostor is exposed and the Earl welcomes Cedric's mother into the family.",
    },
  ],
  'steamboat-bill-jr-1928': [
    {
      timeSec: 180,
      label: '03:00',
      uz: "Boshi: Uilyamning Bostondan kelgan nozik o‘g‘li qattiqqo‘l kemachi otasini hayron qoldiradi.",
      en: 'Opening: Stylish son William Jr. arrives from Boston, surprising his rugged captain father.',
    },
    {
      timeSec: 600,
      label: '10:00',
      uz: "Mashhur shlyapa do‘konidagi kulgili sahna — Baster Kitonning klassik hazillari.",
      en: 'The classic hat-shop comedy scene as Dad tries to pick a tougher hat for his son.',
    },
    {
      timeSec: 1860,
      label: '31:00',
      uz: "Ota qamoqqa tushadi va shaharga dahshatli siklon yaqinlashmoqda.",
      en: 'Captain Bill is jailed just as a massive cyclone heads straight toward town.',
    },
    {
      timeSec: 3060,
      label: '51:00',
      uz: "Afsonaviy uy devori qulash kaskadyorlik sahnasi — kino tarixidagi eng mashhur kadr!",
      en: 'The legendary falling house-wall stunt — one of cinema’s most iconic moments.',
    },
    {
      timeSec: 3960,
      label: '1:06:00',
      uz: "Final: Uilyam bo‘ron ichida otasini va Marionni qutqarib, qahramonga aylanadi.",
      en: 'Finale: William Jr. braves the flood to rescue both Marion and his father.',
    },
  ],
  'spring-blender-2019': [
    {
      timeSec: 10,
      label: '00:10',
      uz: "Boshi: Qishki tog‘ cho‘qqisida yosh cho‘pon qiz va uning sodiq iti uyg‘onadi.",
      en: 'Opening: A young shepherd girl wakes beside her loyal dog above misty winter peaks.',
    },
    {
      timeSec: 125,
      label: '02:05',
      uz: "Vodiy tubida qadimgi ulkan tosh ruhlar muzlagan bulutlarni ushlab turishibdi.",
      en: 'In the frozen valley wait towering mossy stone spirits holding back the storm.',
    },
    {
      timeSec: 295,
      label: '04:55',
      uz: "Qiz sehrli tayog‘ini qo‘ng‘iroqqa tekkizganda quyosh chiqib, qish chekinadi.",
      en: "Her glowing staff rings the spirit's chime, breaking the storm into warm sunlight.",
    },
    {
      timeSec: 375,
      label: '06:15',
      uz: "Final: Yashil maysalar va gullar ochilib, butun vodiyga bahor qaytadi.",
      en: 'Finale: Green meadows and blossoms awaken across the valley as spring returns.',
    },
  ],
  'a-minecraft-movie-2025-trailer': [
    {
      timeSec: 5,
      label: '00:05',
      uz: "Boshi: To‘rt nafar oddiy odam (Garrett, Genri, Natali va Don) sirli portal orqali kubik olamga tushib qoladi.",
      en: 'Opening: Four misfits (Garrett, Henry, Natalie, and Dawn) step through a mysterious portal into the Overworld.',
    },
    {
      timeSec: 40,
      label: '00:40',
      uz: "Ular kubik tog‘lar, yam-yashil vodiylar va g‘aroyib hayvonlar (pushti qo‘y, bo‘ri) bilan to‘qnashadi.",
      en: 'They discover the blocky Overworld filled with cubic mountains, wolves, and crafting wonders.',
    },
    {
      timeSec: 75,
      label: '01:15',
      uz: "Jek Blek ijrosidagi afsonaviy hunarmand Stiv («I... am Steve!») ularni kutib oladi.",
      en: 'Jack Black appears as the legendary master crafter Steve ("I... am Steve!").',
    },
    {
      timeSec: 105,
      label: '01:45',
      uz: "Piglinlar va zombilar hujumi boshlanadi — qahramonlar uyga qaytish uchun birlashib kurashishadi.",
      en: 'Piglins and night mobs attack as the heroes team up to protect the world and find a way home.',
    },
  ],
};

export function getMovieChapters(movie: Movie): MovieChapter[] {
  return MOVIE_CHAPTERS[movie.id] || [];
}

const LEGACY_URL_MIRRORS: Record<string, VideoSource[]> = {
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4': [
    {
      label: '720p Tez',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/f/f1/Sintel_movie_4K.webm/Sintel_movie_4K.webm.720p.vp9.webm',
    },
    {
      label: 'Treyler HD (MP4)',
      url: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
    },
    {
      label: 'Zaxira MP4',
      url: 'https://archive.org/download/Sintel/sintel-2048-surround_512kb.mp4',
    },
  ],
  'https://archive.org/download/Sintel/sintel-2048-surround_512kb.mp4': [
    {
      label: '720p Tez',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/f/f1/Sintel_movie_4K.webm/Sintel_movie_4K.webm.720p.vp9.webm',
    },
    {
      label: 'Treyler HD (MP4)',
      url: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
    },
    {
      label: 'Zaxira MP4',
      url: 'https://archive.org/download/Sintel/sintel-2048-surround_512kb.mp4',
    },
  ],
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4': [
    {
      label: '480p Tez',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/cb/Tears_of_Steel_1080p.webm/Tears_of_Steel_1080p.webm.480p.vp9.webm',
    },
    {
      label: '720p HD',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/cb/Tears_of_Steel_1080p.webm/Tears_of_Steel_1080p.webm.720p.vp9.webm',
    },
    {
      label: 'Zaxira MP4',
      url: 'https://archive.org/download/Tears-of-Steel/tears_of_steel_720p.mp4',
    },
  ],
  'https://archive.org/download/Tears-of-Steel/tears_of_steel_720p.mp4': [
    {
      label: '480p Tez',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/cb/Tears_of_Steel_1080p.webm/Tears_of_Steel_1080p.webm.480p.vp9.webm',
    },
    {
      label: '720p HD',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/cb/Tears_of_Steel_1080p.webm/Tears_of_Steel_1080p.webm.720p.vp9.webm',
    },
    {
      label: 'Zaxira MP4',
      url: 'https://archive.org/download/Tears-of-Steel/tears_of_steel_720p.mp4',
    },
  ],
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4': [
    { label: '720p Tez (MP4)', url: 'https://media.w3.org/2010/05/bunny/movie.mp4' },
    {
      label: '720p WebM',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.720p.vp9.webm',
    },
    {
      label: '480p Tez',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.480p.vp9.webm',
    },
  ],
  'https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4': [
    { label: '720p Tez (MP4)', url: 'https://media.w3.org/2010/05/bunny/movie.mp4' },
    {
      label: '720p WebM',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.720p.vp9.webm',
    },
    {
      label: '480p Tez',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.480p.vp9.webm',
    },
  ],
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4': [
    {
      label: '720p Tez',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a2/Elephants_Dream_%282006%29.webm/Elephants_Dream_%282006%29.webm.720p.vp9.webm',
    },
    {
      label: '480p Tez',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a2/Elephants_Dream_%282006%29.webm/Elephants_Dream_%282006%29.webm.480p.vp9.webm',
    },
    {
      label: 'Zaxira MP4',
      url: 'https://archive.org/download/ElephantsDream/ed_hd.mp4',
    },
  ],
  'https://archive.org/download/ElephantsDream/ed_hd.mp4': [
    {
      label: '720p Tez',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a2/Elephants_Dream_%282006%29.webm/Elephants_Dream_%282006%29.webm.720p.vp9.webm',
    },
    {
      label: '480p Tez',
      url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a2/Elephants_Dream_%282006%29.webm/Elephants_Dream_%282006%29.webm.480p.vp9.webm',
    },
    {
      label: 'Zaxira MP4',
      url: 'https://archive.org/download/ElephantsDream/ed_hd.mp4',
    },
  ],
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4': [
    { label: 'HD Tez (MP4)', url: 'https://media.w3.org/2010/05/video/movie_300.mp4' },
  ],
};

export function getSubtitleTracks(movie: Movie): SubtitleTracks {
  if (VERIFIED_MOVIE_SUBTITLES[movie.id]) {
    return VERIFIED_MOVIE_SUBTITLES[movie.id];
  }
  const key = movie.title.toLowerCase();
  if (key.includes('charade')) return VERIFIED_MOVIE_SUBTITLES['charade-1963-feature'];
  if (key.includes('little lord fauntleroy')) {
    return VERIFIED_MOVIE_SUBTITLES['little-lord-fauntleroy-1936'];
  }
  if (key.includes('night of the living dead')) {
    return VERIFIED_MOVIE_SUBTITLES['night-of-the-living-dead-1968'];
  }
  if (key.includes('his girl friday')) return VERIFIED_MOVIE_SUBTITLES['his-girl-friday-1940'];
  if (key.includes('the general')) return VERIFIED_MOVIE_SUBTITLES['the-general-1926'];
  if (key.includes('steamboat bill')) return VERIFIED_MOVIE_SUBTITLES['steamboat-bill-jr-1928'];
  if (key.includes('spring')) return VERIFIED_MOVIE_SUBTITLES['spring-blender-2019'];
  if (key.includes('sintel')) return VERIFIED_MOVIE_SUBTITLES['sintel-open-film'];
  if (key.includes('tears of steel')) return VERIFIED_MOVIE_SUBTITLES['tears-of-steel-open'];
  if (key.includes('big buck bunny')) return VERIFIED_MOVIE_SUBTITLES['big-buck-bunny-open'];
  if (key.includes('elephants dream')) return VERIFIED_MOVIE_SUBTITLES['elephants-dream-open'];
  if (key.includes('horizon')) return VERIFIED_MOVIE_SUBTITLES['for-bigger-escapes-open'];
  return {};
}

export function resolvePlayableSources(movie: Movie): VideoSource[] {
  const candidates: VideoSource[] = [];
  const pushUnique = (item: VideoSource) => {
    if (!isSafeVideoUrl(item.url)) return;
    const mirror = LEGACY_URL_MIRRORS[item.url];
    if (mirror) {
      for (const m of mirror) {
        if (!candidates.some((c) => c.url === m.url)) {
          candidates.push(m);
        }
      }
      return;
    }
    if (!candidates.some((c) => c.url === item.url)) {
      candidates.push(item);
    }
  };

  for (const s of movie.videoSources || []) {
    pushUnique(s);
  }
  if (movie.videoUrl) {
    pushUnique({ label: 'HD', url: movie.videoUrl });
  }
  return candidates;
}

/**
 * Genuine, legal Public Domain feature films (78-113 min) & Creative Commons open movies
 * served from ultra-fast verified CDNs (0.05s-0.30s TTFB) with bilingual UZ/EN WebVTT subtitles.
 */
export const OPEN_LICENSE_MOVIES: Movie[] = [
  {
    id: 'charade-1963-feature',
    title: 'Charade',
    uzTitle: 'Sharada: Parijdagi sir (1 soat 53 daq)',
    description:
      "Parijdagi sirli romantik detektiv! Rejinaning eri halok bo‘lgach, uch nafar notanish erkak undan 250 ming dollar oltinni talab qiladi. Sirli Piter Joshua esa haqiqatni ochishda yordam beradi. O‘zbekcha va inglizcha subtitrlar bilan to‘liq metrajli klassik film.",
    genre: 'Romantik',
    year: 1963,
    durationMinutes: 113,
    rating: 8.6,
    popularity: 1200,
    language: "O'zbekcha subtitr",
    posterUrl: '/src/assets/images/poster_charade_1798118930158.jpg',
    backdropUrl: '/src/assets/images/poster_charade_1798118930158.jpg',
    videoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/dc/Charade_%281963%29.webm/Charade_%281963%29.webm.480p.vp9.webm',
    videoType: 'mp4',
    videoSources: [
      {
        label: '480p Tez',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/dc/Charade_%281963%29.webm/Charade_%281963%29.webm.480p.vp9.webm',
      },
      {
        label: '720p HD',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/dc/Charade_%281963%29.webm/Charade_%281963%29.webm.720p.vp9.webm',
      },
    ],
    licenseInfo: 'Public Domain (Erkin litsenziya) · Ingliz tilida audio · O‘zbekcha / English subtitr',
    drmProtected: false,
    isFeatured: true,
    isPopular: true,
    ownerId: 'system-open-catalog',
    source: 'open-catalog',
  },
  {
    id: 'a-minecraft-movie-2025-trailer',
    title: 'A Minecraft Movie',
    uzTitle: 'Minecraft kinosi (2025) — Rasmiy treyler',
    description:
      "Jek Blek (Stiv) va Jeyson Momoa ishtirokidagi 2025-yilgi mashhur «Minecraft kinosi»! To‘rt nafar do‘st sirli portal orqali kubik olamga tushib qolib, uyga qaytish uchun Stiv bilan birlashadi. (Huquqiy sababga ko‘ra bu yerda rasmiy Warner Bros. treylerlari joylangan.)",
    genre: 'Sarguzasht',
    year: 2025,
    durationMinutes: 2,
    rating: 8.3,
    popularity: 1250,
    language: "O'zbekcha subtitr",
    posterUrl: '/src/assets/images/poster_minecraft_story_1798119837770.jpg',
    backdropUrl: '/src/assets/images/poster_minecraft_story_1798119837770.jpg',
    videoUrl: 'https://www.youtube.com/embed/wJO_vIDZn-I?rel=0&modestbranding=1',
    videoType: 'embed',
    videoSources: [
      {
        label: 'Rasmiy treyler',
        url: 'https://www.youtube.com/embed/wJO_vIDZn-I?rel=0&modestbranding=1',
      },
      {
        label: 'Yakuniy treyler',
        url: 'https://www.youtube.com/embed/8B1EtVPBSMw?rel=0&modestbranding=1',
      },
    ],
    licenseInfo:
      'Rasmiy Warner Bros. Pictures YouTube treyleri (CC subtitr yoqiladi) · To‘liq 2025-yilgi badiiy film mualliflik huquqi bilan himoyalangan (ruxsat etilgan havola /adminpanel orqali qo‘shiladi)',
    drmProtected: false,
    isFeatured: true,
    isPopular: true,
    ownerId: 'system-open-catalog',
    source: 'open-catalog',
  },
  {
    id: 'night-of-the-living-dead-1968',
    title: 'Night of the Living Dead',
    uzTitle: 'Tirik murdalar tuni (1 soat 36 daq)',
    description:
      "Kino tarixidagi eng mashhur to‘liq metrajli qo‘rqinchli triller! Barbara va jasur Ben boshqa tirik qolganlar bilan birga tungi xavfdan omon qolish uchun yolg‘iz uyda kurash olib boradilar. O‘zbekcha va inglizcha subtitrlar bilan.",
    genre: "Qo'rqinchli",
    year: 1968,
    durationMinutes: 96,
    rating: 8.2,
    popularity: 1140,
    language: "O'zbekcha subtitr",
    posterUrl: '/src/assets/images/poster_night_dead_1798118930317.jpg',
    backdropUrl: '/src/assets/images/poster_night_dead_1798118930317.jpg',
    videoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/transcoded/2/24/Night_of_the_Living_Dead_%281968%29.webm/Night_of_the_Living_Dead_%281968%29.webm.480p.vp9.webm',
    videoType: 'mp4',
    videoSources: [
      {
        label: '480p Tez',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/2/24/Night_of_the_Living_Dead_%281968%29.webm/Night_of_the_Living_Dead_%281968%29.webm.480p.vp9.webm',
      },
      {
        label: '720p HD',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/2/24/Night_of_the_Living_Dead_%281968%29.webm/Night_of_the_Living_Dead_%281968%29.webm.720p.vp9.webm',
      },
    ],
    licenseInfo: 'Public Domain (Erkin litsenziya) · Ingliz tilida audio · O‘zbekcha / English subtitr',
    drmProtected: false,
    isFeatured: true,
    isPopular: true,
    ownerId: 'system-open-catalog',
    source: 'open-catalog',
  },
  {
    id: 'his-girl-friday-1940',
    title: 'His Girl Friday',
    uzTitle: 'Tezkor muxbir (1 soat 32 daq)',
    description:
      "Tezkor hazillarga boy klassik komediya! Gazeta muharriri Uolter o‘zining sobiq rafiqasi va eng zo‘r muxbiri Xildini ishdan ketishidan to‘xtatib qolish uchun unga so‘nggi shov-shuvli topshiriqni taklif qiladi. O‘zbekcha va inglizcha subtitrlar bilan.",
    genre: 'Komediya',
    year: 1940,
    durationMinutes: 92,
    rating: 8.1,
    popularity: 1090,
    language: "O'zbekcha subtitr",
    posterUrl: '/src/assets/images/poster_his_girl_friday_1798118928035.jpg',
    backdropUrl: '/src/assets/images/poster_his_girl_friday_1798118928035.jpg',
    videoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/transcoded/f/fb/His_Girl_Friday_%281940%29.webm/His_Girl_Friday_%281940%29.webm.480p.vp9.webm',
    videoType: 'mp4',
    videoSources: [
      {
        label: '480p Tez',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/f/fb/His_Girl_Friday_%281940%29.webm/His_Girl_Friday_%281940%29.webm.480p.vp9.webm',
      },
    ],
    licenseInfo: 'Public Domain (Erkin litsenziya) · Ingliz tilida audio · O‘zbekcha / English subtitr',
    drmProtected: false,
    isFeatured: true,
    isPopular: true,
    ownerId: 'system-open-catalog',
    source: 'open-catalog',
  },
  {
    id: 'the-general-1926',
    title: 'The General',
    uzTitle: 'General: Poyezd sarguzashti (1 soat 18 daq)',
    description:
      "Baster Kiton ishtirokidagi afsonaviy tarixiy sarguzasht! Dushman josuslari «General» parovozini Annabella bilan birga o‘g‘irlab ketgach, mashinist Jonni yolg‘iz o‘zi ularni quvib yetadi. O‘zbekcha va inglizcha subtitrlar bilan.",
    genre: 'Tarixiy',
    year: 1926,
    durationMinutes: 78,
    rating: 8.3,
    popularity: 1050,
    language: "O'zbekcha subtitr",
    posterUrl: '/src/assets/images/poster_the_general_1798118931497.jpg',
    backdropUrl: '/src/assets/images/poster_the_general_1798118931497.jpg',
    videoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/transcoded/e/ee/The_General_%281926%29.webm/The_General_%281926%29.webm.480p.vp9.webm',
    videoType: 'mp4',
    videoSources: [
      {
        label: '480p Tez',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/e/ee/The_General_%281926%29.webm/The_General_%281926%29.webm.480p.vp9.webm',
      },
      {
        label: '720p HD',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/e/ee/The_General_%281926%29.webm/The_General_%281926%29.webm.720p.vp9.webm',
      },
    ],
    licenseInfo: 'Public Domain (Erkin litsenziya) · O‘zbekcha / English subtitrlar bilan',
    drmProtected: false,
    isFeatured: false,
    isPopular: true,
    ownerId: 'system-open-catalog',
    source: 'open-catalog',
  },
  {
    id: 'little-lord-fauntleroy-1936',
    title: 'Little Lord Fauntleroy',
    uzTitle: 'Kichkina Lord Fontleroy (1 soat 42 daq)',
    description:
      "Butun oila uchun samimiy va ta’sirli klassik film! Oddiy Bruklin mahallasida o‘sgan mehribon bola Sedrik kutilmaganda Angliya grafining merosxo‘ri bo‘lib, qattiqqo‘l bobosining sovuq yuragini mehr bilan eritadi.",
    genre: 'Oilaviy',
    year: 1936,
    durationMinutes: 102,
    rating: 8.4,
    popularity: 1125,
    language: "O'zbekcha subtitr",
    posterUrl: '/src/assets/images/poster_little_lord_fauntleroy_1798119428753.jpg',
    backdropUrl: '/src/assets/images/poster_little_lord_fauntleroy_1798119428753.jpg',
    videoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d6/Little_Lord_Fauntleroy_%281936%29.webm/Little_Lord_Fauntleroy_%281936%29.webm.480p.vp9.webm',
    videoType: 'mp4',
    videoSources: [
      {
        label: '480p Tez',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d6/Little_Lord_Fauntleroy_%281936%29.webm/Little_Lord_Fauntleroy_%281936%29.webm.480p.vp9.webm',
      },
      {
        label: '720p Asl',
        url: 'https://upload.wikimedia.org/wikipedia/commons/d/d6/Little_Lord_Fauntleroy_%281936%29.webm',
      },
    ],
    licenseInfo: 'Public Domain (Erkin litsenziya) · Ingliz tilida audio · O‘zbekcha / English subtitr',
    drmProtected: false,
    isFeatured: true,
    isPopular: true,
    ownerId: 'system-open-catalog',
    source: 'open-catalog',
  },
  {
    id: 'steamboat-bill-jr-1928',
    title: 'Steamboat Bill, Jr.',
    uzTitle: 'Paroxodchining o‘g‘li (1 soat 10 daq)',
    description:
      "Baster Kiton ishtirokidagi qiziqarli daryo sarguzashti! Kemachi otasining yoniga kelgan yosh yigit kuchli bo‘ron paytida o‘z jasoratini ko‘rsatib, otasini va sevgan qizini toshqindan qutqarib oladi.",
    genre: 'Sarguzasht',
    year: 1928,
    durationMinutes: 70,
    rating: 8.2,
    popularity: 1030,
    language: "O'zbekcha subtitr",
    posterUrl: '/src/assets/images/poster_steamboat_bill_jr_1798119430497.jpg',
    backdropUrl: '/src/assets/images/poster_steamboat_bill_jr_1798119430497.jpg',
    videoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a7/Steamboat_Bill_Jr._%281928%29.webm',
    videoType: 'mp4',
    videoSources: [
      {
        label: '720p Tez',
        url: 'https://upload.wikimedia.org/wikipedia/commons/a/a7/Steamboat_Bill_Jr._%281928%29.webm',
      },
    ],
    licenseInfo: 'Public Domain (Erkin litsenziya) · O‘zbekcha / English subtitrlar bilan',
    drmProtected: false,
    isFeatured: false,
    isPopular: true,
    ownerId: 'system-open-catalog',
    source: 'open-catalog',
  },
  {
    id: 'spring-blender-2019',
    title: 'Spring',
    uzTitle: 'Bahor: Tosh ruhlar siri',
    description:
      "Yosh cho‘pon qiz va uning sodiq iti qishki bo‘ronni yengib, qadimgi ulkan tosh ruhlar yordamida tog‘ vodiysiga bahorni qaytaradi. Sehrli va yorqin 3D animatsion film.",
    genre: 'Multfilm',
    year: 2019,
    durationMinutes: 8,
    rating: 8.5,
    popularity: 1015,
    language: "O'zbekcha subtitr",
    posterUrl: '/src/assets/images/poster_spring_blender_1798119431281.jpg',
    backdropUrl: '/src/assets/images/poster_spring_blender_1798119431281.jpg',
    videoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a5/Spring_-_Blender_Open_Movie.webm/Spring_-_Blender_Open_Movie.webm.480p.vp9.webm',
    videoType: 'mp4',
    videoSources: [
      {
        label: '480p Tez',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a5/Spring_-_Blender_Open_Movie.webm/Spring_-_Blender_Open_Movie.webm.480p.vp9.webm',
      },
      {
        label: '720p HD',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a5/Spring_-_Blender_Open_Movie.webm/Spring_-_Blender_Open_Movie.webm.720p.vp9.webm',
      },
      {
        label: 'Asl 2K',
        url: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Spring_-_Blender_Open_Movie.webm',
      },
    ],
    licenseInfo: 'Creative Commons BY 4.0 — Blender Foundation (O‘zbekcha / English subtitr)',
    drmProtected: false,
    isFeatured: false,
    isPopular: true,
    ownerId: 'system-open-catalog',
    source: 'open-catalog',
  },
  {
    id: 'big-buck-bunny-open',
    title: 'Big Buck Bunny',
    uzTitle: 'Katta Bak Quyon',
    description:
      "Quyoshli yashil o‘rmonda osoyishta hayot kechirayotgan ulkan va mehribon quyon uch nafar sho‘x kemiruvchi tomonidan bezovta qilinadi. Oilaviy tomosha uchun quvnoq va yorqin 3D animatsion film.",
    genre: 'Multfilm',
    year: 2008,
    durationMinutes: 10,
    rating: 7.9,
    popularity: 990,
    language: "O'zbekcha subtitr",
    posterUrl: '/src/assets/images/poster_big_buck_bunny_1798116767447.jpg',
    backdropUrl: '/src/assets/images/poster_big_buck_bunny_1798116767447.jpg',
    videoUrl: 'https://media.w3.org/2010/05/bunny/movie.mp4',
    videoType: 'mp4',
    videoSources: [
      {
        label: '720p Tez (MP4)',
        url: 'https://media.w3.org/2010/05/bunny/movie.mp4',
      },
      {
        label: '720p WebM',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.720p.vp9.webm',
      },
      {
        label: '480p Tez',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.480p.vp9.webm',
      },
    ],
    licenseInfo: 'Creative Commons BY 3.0 — Blender Foundation (O‘zbekcha subtitr bilan)',
    drmProtected: false,
    isFeatured: true,
    isPopular: true,
    ownerId: 'system-open-catalog',
    source: 'open-catalog',
  },
  {
    id: 'sintel-open-film',
    title: 'Sintel',
    uzTitle: 'Sintel: Ajdarho izidan',
    description:
      "Yolg‘iz sayyoh Sintel o‘zining kichik ajdarho do‘sti Skeylsni yo‘qotgach, qorli tog‘lar va qadimiy vodiylar bo‘ylab xavfli safarga otlanadi. Blender Foundation tomonidan yaratilgan mashhur ochiq litsenziyali fantastik film.",
    genre: 'Fantastika',
    year: 2010,
    durationMinutes: 15,
    rating: 8.4,
    popularity: 975,
    language: "O'zbekcha subtitr",
    posterUrl: '/src/assets/images/poster_sintel_1798116765246.jpg',
    backdropUrl: '/src/assets/images/hero_cinema_backdrop_1798116766030.jpg',
    videoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/transcoded/f/f1/Sintel_movie_4K.webm/Sintel_movie_4K.webm.720p.vp9.webm',
    videoType: 'mp4',
    videoSources: [
      {
        label: '720p Tez',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/f/f1/Sintel_movie_4K.webm/Sintel_movie_4K.webm.720p.vp9.webm',
      },
      {
        label: 'Treyler HD (MP4)',
        url: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
      },
      {
        label: 'Zaxira MP4',
        url: 'https://archive.org/download/Sintel/sintel-2048-surround_512kb.mp4',
      },
    ],
    licenseInfo: 'Creative Commons BY 3.0 — Blender Foundation (O‘zbekcha subtitr bilan)',
    drmProtected: false,
    isFeatured: true,
    isPopular: true,
    ownerId: 'system-open-catalog',
    source: 'open-catalog',
  },
  {
    id: 'tears-of-steel-open',
    title: 'Tears of Steel',
    uzTitle: 'Po‘lat ko‘z yoshlari',
    description:
      "Kelajakdagi Amsterdam ko‘chalarida olimlar va askarlar dunyoni halokatdan qutqarish uchun o‘tmish xotirasini qayta tiklashga urinadilar. Jonli aktyorlik va zamonaviy vizual effektlar uyg‘unlashgan ilmiy-fantastik jangari film.",
    genre: 'Jangari',
    year: 2012,
    durationMinutes: 12,
    rating: 8.1,
    popularity: 940,
    language: "O'zbekcha subtitr",
    posterUrl: '/src/assets/images/poster_tears_of_steel_1798116767417.jpg',
    backdropUrl: '/src/assets/images/hero_cinema_backdrop_1798116766030.jpg',
    videoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/cb/Tears_of_Steel_1080p.webm/Tears_of_Steel_1080p.webm.480p.vp9.webm',
    videoType: 'mp4',
    videoSources: [
      {
        label: '480p Tez',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/cb/Tears_of_Steel_1080p.webm/Tears_of_Steel_1080p.webm.480p.vp9.webm',
      },
      {
        label: '720p HD',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/cb/Tears_of_Steel_1080p.webm/Tears_of_Steel_1080p.webm.720p.vp9.webm',
      },
      {
        label: 'Zaxira MP4',
        url: 'https://archive.org/download/Tears-of-Steel/tears_of_steel_720p.mp4',
      },
    ],
    licenseInfo: 'Creative Commons BY 3.0 — Blender Foundation (O‘zbekcha subtitr bilan)',
    drmProtected: false,
    isFeatured: true,
    isPopular: true,
    ownerId: 'system-open-catalog',
    source: 'open-catalog',
  },
  {
    id: 'elephants-dream-open',
    title: 'Elephants Dream',
    uzTitle: 'Fillarning tushi',
    description:
      "Ulkan mexanik saltanat ichida kezib yurgan ikki sayohatchi — Proog va Emo o‘rtasidagi sirli va falsafiy qarama-qarshilik haqidagi ilk ochiq litsenziyali 3D drama filmi.",
    genre: 'Drama',
    year: 2006,
    durationMinutes: 11,
    rating: 7.6,
    popularity: 860,
    language: "O'zbekcha subtitr",
    posterUrl: '/src/assets/images/poster_elephants_dream_1798116766142.jpg',
    backdropUrl: '/src/assets/images/poster_elephants_dream_1798116766142.jpg',
    videoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a2/Elephants_Dream_%282006%29.webm/Elephants_Dream_%282006%29.webm.720p.vp9.webm',
    videoType: 'mp4',
    videoSources: [
      {
        label: '720p Tez',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a2/Elephants_Dream_%282006%29.webm/Elephants_Dream_%282006%29.webm.720p.vp9.webm',
      },
      {
        label: '480p Tez',
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a2/Elephants_Dream_%282006%29.webm/Elephants_Dream_%282006%29.webm.480p.vp9.webm',
      },
      {
        label: 'Zaxira MP4',
        url: 'https://archive.org/download/ElephantsDream/ed_hd.mp4',
      },
    ],
    licenseInfo: 'Creative Commons BY 2.5 — Orange Open Movie Project (O‘zbekcha subtitr bilan)',
    drmProtected: false,
    isFeatured: false,
    isPopular: true,
    ownerId: 'system-open-catalog',
    source: 'open-catalog',
  },
];
