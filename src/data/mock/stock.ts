/**
 * TEMPORARY STOCK PHOTOGRAPHY (Unsplash, https://unsplash.com/license).
 *
 * Saki Creatives has not supplied its own photographs yet, so the mock assets
 * borrow free Unsplash photos matched loosely to each project's subject. They
 * are NOT client work: every one is flagged `stock: true`, and the UI marks
 * them "Temporary stock". Replace them before launch:
 *   - set `src` on assets to your own files under /public/images, or
 *   - turn stock off with NEXT_PUBLIC_STOCK_PHOTOS=off (labelled placeholders return).
 * Team slots never show a stranger's face posing as staff: they get faceless
 * "role" images (hands on a camera, a call sheet, an edit suite) instead.
 */

const POOLS = {
  wedding: [
    "1519741497674-611481863552",
    "1465495976277-4387d4b0b4c6",
    "1606800052052-a08af7148866",
    "1583939003579-730e3918a45a",
    "1537633552985-df8429e8048b",
    "1520854221256-17451cc331bf",
    "1525258946800-98cfd641d0de",
    "1591604466107-ec97de577aff",
    "1460978812857-470ed1c77af0",
    "1469371670807-013ccf25f16a",
    "1519225421980-715cb0215aed",
    "1532712938310-34cb3982ef74",
    "1546032996-6dfacbacbf3f",
    "1550005809-91ad75fb315f",
    "1529636798458-92182e662485",
    "1544078751-58fee2d8a03b",
    "1507504031003-b417219a0fde",
    "1515934751635-c81c6bc9a2d8",
    "1594552072238-b8a33785b261",
    "1522673607200-164d1b6ce486",
  ],
  editorial: [
    "1496747611176-843222e1e57c",
    "1485968579580-b6d095142e6e",
    "1539109136881-3be0616acf4b",
    "1554412933-514a83d2f3c8",
    "1487222477894-8943e31ef7b2",
    "1524504388940-b1c1722653e1",
    "1483985988355-763728e1935b",
    "1478146896981-b80fe463b330",
    "1488426862026-3ee34a7d66df",
  ],
  portrait: [
    "1438761681033-6461ffad8d80",
    "1500648767791-00dcc994a43e",
    "1534528741775-53994a69daeb",
    "1506794778202-cad84cf45f1d",
    "1531123897727-8f129e1688ce",
    "1544005313-94ddf0286df2",
    "1552058544-f2b08422138a",
    "1494790108377-be9c29b29330",
    "1507003211169-0a1dd7228f2d",
    "1472099645785-5658abf4ff4e",
  ],
  craft: [
    "1493106641515-6b5631de4bb9",
    "1610701596007-11502861dcfa",
    "1578749556568-bc2c40e68b61",
    "1565193566173-7a0ee3dbe261",
  ],
  office: [
    "1600880292203-757bb62b4baf",
    "1556761175-5973dc0f32e7",
    "1543269865-cbf427effbad",
    "1472099645785-5658abf4ff4e",
    "1497366216548-37526070297c",
  ],
  apparel: [
    "1490481651871-ab68de25d43d",
    "1445205170230-053b83016050",
    "1441986300917-64674bd600d8",
  ],
  coffee: [
    "1495474472287-4d71bcdd2085",
    "1447933601403-0c6688de566e",
    "1509042239860-f550ce710b93",
    "1511920170033-f8396924c348",
    "1504674900247-0877df9cc836",
    "1540189549336-e6e99c3679fe",
  ],
  product: [
    "1523275335684-37898b6baf30",
    "1452587925148-ce544e77e70d",
    "1516035069371-29a1b244cc32",
    "1502920917128-1aa500764cbd",
    "1610701596007-11502861dcfa",
    "1565193566173-7a0ee3dbe261",
  ],
  events: [
    "1414235077428-338989a2e8c0",
    "1517248135467-4c7edcad34c4",
    "1519167758481-83f550bb49b3",
    "1464366400600-7168b8af9bc3",
    "1511795409834-ef04bbd61622",
    "1528605248644-14dd04022da1",
    "1519225421980-715cb0215aed",
    "1492684223066-81342ee5ff30",
  ],
  interiors: [
    "1513278974582-3e1b4a4fa21e",
    "1600585154340-be6161a56a0c",
    "1586023492125-27b2c045efd7",
    "1618221195710-dd6b41faaea6",
    "1600210492486-724fe5c67fb0",
    "1493809842364-78817add7ffb",
    "1502672260266-1c1ef2d93688",
    "1556228453-efd6c1ff04f6",
    "1616486338812-3dadae4b4ace",
    "1604014237800-1c9102c219da",
    "1600566753190-17f0baa2a6c3",
    "1497366216548-37526070297c",
    "1600607687939-ce8a6c25118c",
  ],
  landscape: [
    "1506905925346-21bda4d32df4",
    "1470071459604-3b5ec3a7fe05",
    "1501785888041-af3ef285b470",
    "1441974231531-c6227db76b6e",
    "1507525428034-b723cf961d3e",
    "1469474968028-56623f02e42e",
    "1492691527719-9d1e07e534b4",
    "1519125323398-675f0ddb6308",
    "1532712938310-34cb3982ef74",
  ],
} as const satisfies Record<string, readonly string[]>;

type Pool = keyof typeof POOLS;

/** Asset id prefix → [primary pool, fallback pools…] (first match wins). */
const ROUTES: Array<[prefix: string, pools: Pool[]]> = [
  ["proj_salt_silk", ["editorial", "apparel", "landscape"]],
  ["proj_quiet_hours", ["editorial", "portrait", "apparel"]],
  ["proj_makers", ["craft", "portrait", "product"]],
  ["proj_second_light", ["office", "portrait", "interiors"]],
  ["proj_ardent", ["apparel", "editorial", "product"]],
  ["proj_field_notes", ["coffee", "product", "craft"]],
  ["proj_conservatory", ["events", "interiors"]],
  ["proj_supper", ["events", "interiors"]],
  ["proj_casa_alba", ["interiors", "landscape"]],
  ["proj_chapel", ["interiors", "landscape"]],
  ["cat_editorial", ["editorial"]],
  ["svc_editorial", ["editorial"]],
  ["cat_portraiture", ["portrait"]],
  ["svc_portraiture", ["portrait"]],
  ["cat_brands", ["product"]],
  ["svc_brands", ["product", "apparel"]],
  ["cat_events", ["events"]],
  ["svc_events", ["events"]],
  ["cat_interiors", ["interiors"]],
  ["svc_interiors", ["interiors"]],
  ["cat_weddings", ["wedding"]],
  ["wed_", ["wedding", "landscape"]],
  ["film_", ["wedding", "landscape"]],
  ["prewed", ["landscape", "wedding"]],
  ["ig", ["editorial", "wedding", "interiors", "coffee", "portrait", "events", "landscape"]],
];

/** Hand-picked, faceless images for specific slots (checked before the pools). */
const FIXED: Record<string, string> = {
  team_lead: "1520390138845-fd2d229dd553", // hands holding a camera with a long lens
  team_second: "1554048612-b6a482bc67e5", // camera held up against the sun
  team_producer: "1484480974693-6ca0a78fb36b", // handwritten checklist
  team_post: "1574717024653-61fd2cf4d44d", // editing timeline on a monitor
};

const ENABLED = process.env.NEXT_PUBLIC_STOCK_PHOTOS !== "off";

/**
 * Decorative prop for the home page's "Through the lens" opening: a Canon
 * photographed lens-on against a plain backdrop. `lens` is the centre of the
 * front glass (fractions of the image), `glass` its radius (fraction of width),
 * measured on the 3:2 frame this returns. Temporary like the rest.
 */
export function stockCameraProp() {
  if (!ENABLED) return undefined;
  return {
    src: url("1500634245200-e5245c7574ef", 2400, 1600),
    lens: { x: 0.504, y: 0.553 }, // circle fit to the rim against the tabletop
    glass: 0.075,
  };
}

function hash(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Deterministic: the same asset id always gets the same photo. Images in one
 * gallery walk the pool in order, so they don't repeat until it runs out.
 */
export function stockPhoto(id: string, width: number, height: number): string | undefined {
  if (!ENABLED) return undefined;
  const fixed = FIXED[id];
  if (fixed) return url(fixed, width, height);
  const route = ROUTES.find(([prefix]) => id.startsWith(prefix));
  if (!route) return undefined;

  const [primaryPool, ...fallbackPools] = route[1];
  const primary: readonly string[] = POOLS[primaryPool];
  // "<base>_<nn>" is a gallery slot; "<base>_cover|poster|img" takes slot 0,
  // so a cover never repeats inside its own gallery.
  const gallery = /^(.*)_(\d+)$/.exec(id);
  const cover = /^(.*)_(cover|poster|img)$/.exec(id);
  const base = gallery?.[1] ?? cover?.[1] ?? id;
  const index = gallery ? Number(gallery[2]) : 0;
  // Rotate the primary pool per base so siblings differ, then fall back to
  // related pools only once the primary one is used up.
  const shift = hash(base) % primary.length;
  const ordered = [
    ...new Set([
      ...primary.slice(shift),
      ...primary.slice(0, shift),
      ...fallbackPools.flatMap((pool) => POOLS[pool]),
    ]),
  ];
  const photo = ordered[index % ordered.length];

  return url(photo, width, height);
}

function url(photo: string, width: number, height: number) {
  const scale = Math.min(1, 2400 / Math.max(width, height));
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  return `https://images.unsplash.com/photo-${photo}?auto=format&fit=crop&crop=entropy&w=${w}&h=${h}&q=80`;
}
