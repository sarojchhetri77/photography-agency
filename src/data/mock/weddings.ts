import type { MediaAsset } from "@/types/media";
import type { Wedding, WeddingChapter } from "@/types/wedding";
import { asset, gallery } from "./media";

/**
 * MOCK DATA: fictional couples and placeholder imagery. Real stories should
 * only be published with the couple's permission.
 */

function chapters(images: MediaAsset[], items: Array<[title: string, text: string, indexes: number[]]>): WeddingChapter[] {
  return items.map(([title, text, indexes]) => ({
    title,
    text,
    imageIds: indexes.map((i) => images[i]!.id),
  }));
}

const amaraTeo = gallery("wed_amara_teo", "gold", [
  ["Amara's dress hanging in a shuttered window, morning light through the slats", "tall", "linen"],
  ["Her mother fastening the last button at the back of the dress", "portrait", "linen"],
  ["Teo and his brothers walking up through the olive terraces", "landscape"],
  ["Guests gathering under the old cork oak before the ceremony", "wide"],
  ["Amara on her father's arm at the top of the aisle", "portrait"],
  ["The exchange of rings, close, hands trembling slightly", "square", "blush"],
  ["First kiss with petals thrown from both sides of the aisle", "landscape"],
  ["Portrait of the couple in the walled garden, golden hour", "portrait"],
  ["Walking away through the olive grove, veil lifted by the wind", "cinema"],
  ["Long table under festoon lights as the sun goes down", "wide", "ember"],
  ["Teo's grandmother dancing barefoot", "portrait", "ember"],
  ["Sparklers at the end of the night", "landscape", "noir"],
]);

const leilaJonah = gallery("wed_leila_jonah", "sea", [
  ["Boat arriving at the villa jetty in the morning haze", "cinema"],
  ["Leila's veil being pinned, reflection in an old mirror", "portrait", "linen"],
  ["Jonah reading his vows alone on the terrace", "portrait"],
  ["Ceremony on the lakeside lawn, mountains behind", "wide"],
  ["Leila laughing during the vows", "portrait", "blush"],
  ["Confetti over the steps down to the water", "landscape", "linen"],
  ["Couple on the jetty at dusk, still water around them", "cinema", "dusk"],
  ["Close portrait, foreheads touching", "portrait", "dusk"],
  ["Dinner on the terrace, candles and lake light", "wide", "ember"],
  ["Speeches: Jonah's sister mid-story", "landscape", "ember"],
  ["Dance floor under a pergola of wisteria", "portrait", "noir"],
  ["Night swim after midnight", "landscape", "noir"],
]);

const priyaSam = gallery("wed_priya_sam", "ember", [
  ["Mehndi patterns drying on Priya's hands", "square", "blush"],
  ["Haldi ceremony, turmeric and laughter", "landscape", "gold"],
  ["Sam arriving for the baraat surrounded by dancing family", "wide"],
  ["Priya's sisters holding the phoolon ki chadar canopy", "portrait", "blush"],
  ["The mandap at dusk, marigolds and brass lamps", "tall"],
  ["The pheras around the sacred fire", "landscape"],
  ["Priya's grandmother blessing the couple", "portrait"],
  ["Portrait on the palace rooftop above the lake", "cinema", "dusk"],
  ["Sindoor, close detail", "portrait", "blush"],
  ["Sangeet performance by the cousins", "landscape", "noir"],
  ["Lanterns released over the water", "wide", "noir"],
  ["The couple, finally alone, sharing a plate of sweets", "portrait"],
]);

const claireMateo = gallery("wed_claire_mateo", "gold", [
  ["Lavender rows at first light", "cinema", "dusk"],
  ["Claire's shoes on a sunlit stone step", "portrait", "linen"],
  ["Mateo adjusting his cufflinks by an open shutter", "portrait"],
  ["Civil ceremony in the courtyard under plane trees", "wide", "sage"],
  ["Their dog carrying the rings", "landscape"],
  ["Claire's father wiping his eyes during the readings", "portrait"],
  ["Couple portrait among the cypresses", "tall", "sage"],
  ["Long lunch under the plane trees", "wide"],
  ["Mateo's speech, glass raised", "landscape"],
  ["Golden hour in the vines", "landscape"],
  ["Pétanque game with the guests in the evening", "portrait", "ember"],
  ["Last dance under string lights", "portrait", "noir"],
]);

const noorElias = gallery("wed_noor_elias", "ember", [
  ["Riad courtyard, zellige tiles and a fountain in morning light", "portrait", "sage"],
  ["Henna night: Noor's hands, intricate patterns", "square", "blush"],
  ["Elias waiting by a carved cedar door", "tall"],
  ["Ceremony under a canopy of lanterns", "wide"],
  ["Rose petals scattered across the courtyard", "landscape", "blush"],
  ["Noor lifted in the amariya chair", "portrait"],
  ["Rooftop portrait over the medina at sunset", "cinema", "dusk"],
  ["Musicians playing gnawa late into the night", "landscape", "noir"],
  ["Mint tea poured from height", "portrait"],
  ["Couple under a lantern in a narrow alley", "portrait", "noir"],
  ["Guests dancing in the courtyard", "wide", "noir"],
  ["Dawn over the Atlas mountains, the morning after", "cinema", "dusk"],
]);

const hannahKofi = gallery("wed_hannah_kofi", "sea", [
  ["Mist over the glen at dawn", "cinema"],
  ["Hannah's mother braiding her hair", "portrait", "linen"],
  ["Kofi in kente cloth with his groomsmen", "portrait", "ember"],
  ["Ceremony in a stone chapel with candles lit", "wide", "noir"],
  ["Rain on the chapel windows, guests smiling anyway", "landscape"],
  ["Walking out under a canopy of umbrellas", "landscape"],
  ["Couple on the hillside, wind and heather", "tall", "sage"],
  ["Whisky toast by the fire in the great hall", "landscape", "ember"],
  ["Ceilidh dancing, motion blur and laughter", "wide", "ember"],
  ["Kofi's aunties dancing to highlife", "portrait", "ember"],
  ["Portrait by the loch at blue hour", "portrait", "sea"],
  ["Lanterns along the drive at night", "landscape", "noir"],
]);

export const mockWeddings: Wedding[] = [
  {
    id: "wed_amara_teo",
    slug: "amara-and-teo",
    partnerOne: "Amara",
    partnerTwo: "Teo",
    location: "Sintra, Portugal",
    venue: "Quinta das Oliveiras",
    date: "2026-06-13",
    summary: "A walled-garden wedding in the hills, where the whole village seemed to arrive for the dancing.",
    description: [
      "Amara and Teo met at a friend's wedding in this same valley, so the quinta was never in question. They wanted the day to feel like a long lunch that happened to have vows in the middle.",
      "The light was soft until about six, then the hills turned gold and stayed that way for an hour.",
    ],
    chapters: chapters(amaraTeo, [
      ["Morning", "Quiet rooms, open shutters, a dress waiting by the window.", [0, 1, 2]],
      ["The ceremony", "Under the cork oak, with a hundred guests and one very nervous groom.", [3, 4, 5, 6]],
      ["Golden hour", "Twenty minutes in the garden and the grove before dinner.", [7, 8]],
      ["Into the night", "A long table, too many speeches, and a grandmother who out-danced everyone.", [9, 10, 11]],
    ]),
    coverImage: asset("wed_amara_teo_cover", "Amara and Teo walking through an olive grove at golden hour, veil lifted by the wind", "gold", "wide"),
    gallery: amaraTeo,
    film: {
      id: "film_amara_teo",
      title: "Amara & Teo, Sintra",
      description: "Eight minutes from the morning to the last sparkler.",
      duration: "8:14",
      poster: asset("film_amara_teo_poster", "Film still: the couple silhouetted against a gold sky", "gold", "wide"),
    },
    quote: "It felt like a long lunch that happened to have vows in the middle.",
    featured: true,
    status: "published",
    updatedAt: "2026-07-10T09:00:00Z",
  },
  {
    id: "wed_leila_jonah",
    slug: "leila-and-jonah",
    partnerOne: "Leila",
    partnerTwo: "Jonah",
    location: "Lake Como, Italy",
    venue: "Villa Ombra",
    date: "2026-05-30",
    summary: "Boats, wisteria and a night swim. Two days at a lakeside villa with sixty guests.",
    description: [
      "Leila and Jonah brought their families together from three countries for a weekend by the water. Most guests arrived by boat, and the heat haze sat on the lake all morning.",
    ],
    chapters: chapters(leilaJonah, [
      ["Arrival", "The jetty, the haze, and a veil pinned in front of a mirror older than the villa's owners.", [0, 1, 2]],
      ["Vows by the water", "A lawn ceremony with the mountains as witnesses.", [3, 4, 5]],
      ["Blue hour", "Still water and a few quiet minutes on the jetty.", [6, 7]],
      ["Dinner and dancing", "Wisteria, speeches and, after midnight, the lake.", [8, 9, 10, 11]],
    ]),
    coverImage: asset("wed_leila_jonah_cover", "Leila and Jonah on a jetty at dusk with the lake perfectly still", "dusk", "wide"),
    gallery: leilaJonah,
    film: {
      id: "film_leila_jonah",
      title: "Leila & Jonah, Lake Como",
      description: "A short film about a weekend on the water.",
      duration: "6:02",
      poster: asset("film_leila_jonah_poster", "Film still: a wooden boat crossing the lake at dawn", "sea", "wide"),
    },
    quote: "We still can't believe how much of the weekend you caught without us noticing you.",
    featured: true,
    status: "published",
    updatedAt: "2026-06-20T09:00:00Z",
  },
  {
    id: "wed_priya_sam",
    slug: "priya-and-sam",
    partnerOne: "Priya",
    partnerTwo: "Sam",
    location: "Udaipur, India",
    venue: "A lakeside palace hotel",
    date: "2026-02-07",
    summary: "Three days, four ceremonies and four hundred guests by the lake.",
    description: [
      "Priya and Sam's wedding moved from haldi to mehndi, sangeet and the pheras over three days. Our job was to keep up with the colour without losing the quiet moments between.",
    ],
    chapters: chapters(priyaSam, [
      ["Haldi & mehndi", "Turmeric, henna and a lot of laughter.", [0, 1]],
      ["The baraat", "Sam arrived the traditional way, slowly and loudly.", [2, 3]],
      ["The pheras", "Seven circles around the fire as the light went.", [4, 5, 6, 8]],
      ["Celebration", "Rooftops, sangeet and lanterns over the water.", [7, 9, 10, 11]],
    ]),
    coverImage: asset("wed_priya_sam_cover", "Priya and Sam on a palace rooftop above the lake at sunset", "ember", "wide"),
    gallery: priyaSam,
    film: {
      id: "film_priya_sam",
      title: "Priya & Sam, Udaipur",
      description: "Three days of ceremony and celebration in twelve minutes.",
      duration: "12:40",
      poster: asset("film_priya_sam_poster", "Film still: marigold garlands and brass lamps at dusk", "ember", "wide"),
    },
    quote: "You moved through four hundred guests like you were one of the family.",
    featured: true,
    status: "published",
    updatedAt: "2026-03-15T09:00:00Z",
  },
  {
    id: "wed_claire_mateo",
    slug: "claire-and-mateo",
    partnerOne: "Claire",
    partnerTwo: "Mateo",
    location: "Provence, France",
    venue: "Mas des Cyprès",
    date: "2025-07-05",
    summary: "A courtyard ceremony, a very good dog and lunch that lasted until dusk.",
    description: [
      "A small civil ceremony under plane trees, then the kind of lunch Provence is famous for. Claire and Mateo asked for no posed group shots, so we didn't take any.",
    ],
    chapters: chapters(claireMateo, [
      ["First light", "Lavender, stone steps and an open shutter.", [0, 1, 2]],
      ["The courtyard", "A ceremony under the plane trees, rings delivered by the dog.", [3, 4, 5]],
      ["Long lunch", "Cypresses, speeches and a table that never quite emptied.", [6, 7, 8]],
      ["Evening", "Golden vines, pétanque and string lights.", [9, 10, 11]],
    ]),
    coverImage: asset("wed_claire_mateo_cover", "Claire and Mateo among cypress trees in warm evening light", "gold", "wide"),
    gallery: claireMateo,
    featured: true,
    status: "published",
    updatedAt: "2025-08-10T09:00:00Z",
  },
  {
    id: "wed_noor_elias",
    slug: "noor-and-elias",
    partnerOne: "Noor",
    partnerTwo: "Elias",
    location: "Marrakech, Morocco",
    venue: "A riad in the medina",
    date: "2025-10-18",
    summary: "Henna, lanterns and gnawa until dawn in a riad courtyard.",
    description: [
      "Noor and Elias filled a riad with family from Casablanca and Beirut for two nights of celebration. The courtyard light changed every hour, and so did the music.",
    ],
    chapters: chapters(noorElias, [
      ["Henna night", "Tiles, fountains and intricate hands.", [0, 1]],
      ["Ceremony", "Lanterns, petals and a carved cedar door.", [2, 3, 4, 5]],
      ["Above the medina", "Sunset on the rooftop, then into the alleys.", [6, 9]],
      ["Until dawn", "Gnawa, mint tea and the Atlas at first light.", [7, 8, 10, 11]],
    ]),
    coverImage: asset("wed_noor_elias_cover", "Noor and Elias under a lantern in a narrow medina alley", "ember", "wide"),
    gallery: noorElias,
    featured: false,
    status: "published",
    updatedAt: "2025-11-20T09:00:00Z",
  },
  {
    id: "wed_hannah_kofi",
    slug: "hannah-and-kofi",
    partnerOne: "Hannah",
    partnerTwo: "Kofi",
    location: "Scottish Highlands",
    venue: "Glen Aird House",
    date: "2025-09-20",
    summary: "Rain, kente, a ceilidh and highlife. Two families, one glen.",
    description: [
      "It rained for most of the day and nobody minded. Hannah and Kofi's families met properly for the first time at this wedding, and by the ceilidh you couldn't tell them apart.",
    ],
    chapters: chapters(hannahKofi, [
      ["Morning mist", "Braids, kente and fog in the glen.", [0, 1, 2]],
      ["The chapel", "Candlelight, rain on the windows and umbrellas on the way out.", [3, 4, 5]],
      ["The hillside", "Ten windswept minutes in the heather.", [6, 10]],
      ["The great hall", "Whisky, a ceilidh and the aunties' highlife set.", [7, 8, 9, 11]],
    ]),
    coverImage: asset("wed_hannah_kofi_cover", "Hannah and Kofi on a windswept hillside of heather, mist in the valley", "sea", "wide"),
    gallery: hannahKofi,
    film: {
      id: "film_hannah_kofi",
      title: "Hannah & Kofi, the Highlands",
      description: "Rain, ceilidh and highlife in seven minutes.",
      duration: "7:26",
      poster: asset("film_hannah_kofi_poster", "Film still: candles in a stone chapel window streaked with rain", "noir", "wide"),
    },
    quote: "The rain photographs are our favourites. We never thought we'd say that.",
    featured: false,
    status: "published",
    updatedAt: "2025-10-30T09:00:00Z",
  },
];

/** Pre-wedding sessions shown on the wedding homepage. */
export const mockPreWeddingImages: MediaAsset[] = gallery("prewed", "gold", [
  ["Couple sharing a coat on a windy clifftop", "portrait", "sea"],
  ["Laughing on a vintage scooter in a cobbled street", "landscape", "ember"],
  ["Silhouettes against a sunset over the sea", "cinema", "dusk"],
  ["Reading together in a bookshop window", "portrait", "linen"],
  ["Barefoot on a beach at low tide", "landscape", "sea"],
]);
