import { readFile } from "node:fs/promises";
import { join } from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";

/** US Letter in points. */
const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN = 36;

const hex = (value: string): RGB => {
  const n = Number.parseInt(value.slice(1), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

const C = {
  paper2: hex("#f0e6d4"),
  ink: hex("#1c1915"),
  inkSoft: hex("#5c5348"),
  pine: hex("#2c5f63"),
  rust: hex("#c4683f"),
  gold: hex("#d4a84b"),
  rule: hex("#e0d3bc"),
  white: rgb(1, 1, 1),
};

/** Seven dinners, few ingredients each, matches the $47 Walmart cart. */
const RECIPES = [
  {
    day: "Mon",
    title: "Sheet-pan chicken thighs and rice",
    ingredients: "4 lb chicken thighs · 1 onion · 2 cups rice · 1 bag frozen veg",
    move: "Season and bake all 4 lb at 400 F for 40 min over sliced onion. Cook double rice. Eat half the chicken; pull the rest for Tuesday.",
  },
  {
    day: "Tue",
    title: "Skillet chicken quesadillas",
    ingredients: "Monday chicken · 8 tortillas · shredded cheddar · salsa",
    move: "Fill tortillas with chicken and cheese. Toast 2-3 min per side in a dry skillet. Slice and serve with salsa.",
  },
  {
    day: "Wed",
    title: "One-pot spaghetti and meat sauce",
    ingredients: "1 lb ground beef · 1 onion · 1 lb spaghetti · pasta sauce · 1 bag frozen veg",
    move: "Brown the whole pound of beef with diced onion. Pack half for Thursday. Stir sauce into the other half. Drop frozen veg in the pasta water for the last 2 minutes.",
  },
  {
    day: "Thu",
    title: "Beef and black bean taco bowls",
    ingredients: "Saved Wednesday beef · 1 can black beans · rice · cheddar · salsa",
    move: "Warm beef and drained beans 5 min. Spoon over rice (make extra for Sunday). Top with cheese and salsa.",
  },
  {
    day: "Fri",
    title: "Skillet potatoes, eggs, and toast",
    ingredients: "Half the potato bag · 1 onion · 8-10 eggs · bread",
    move: "Dice and pan-fry potatoes with onion until crisp (about 15 min). Scramble eggs in the same pan. Toast the bread.",
  },
  {
    day: "Sat",
    title: "Build-your-own baked potato bar",
    ingredients: "Rest of the potatoes · 1 can black beans · cheddar · 1 bag frozen veg",
    move: "Bake potatoes at 400 F for 50 min (or microwave about 8 min each). Set out warm beans, cheese, and steamed veg. Everybody builds their own.",
  },
  {
    day: "Sun",
    title: "Clean-out fried rice",
    ingredients: "Leftover Thursday rice · 4-6 eggs · 1 onion · last bag frozen veg (+ leftover chicken)",
    move: "Saute onion and veg in oil. Push aside, scramble eggs, toss in cold rice, fry 5 min until hot.",
  },
] as const;

type Fonts = { display: PDFFont; stamp: PDFFont; body: PDFFont; bodyBold: PDFFont };

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(next, size) > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawLines(
  page: PDFPage,
  lines: string[],
  opts: { x: number; y: number; font: PDFFont; size: number; color: RGB; leading: number },
): number {
  lines.forEach((line, i) => {
    page.drawText(line, {
      x: opts.x,
      y: opts.y - i * opts.leading,
      font: opts.font,
      size: opts.size,
      color: opts.color,
    });
  });
  return opts.y - lines.length * opts.leading;
}

function tracked(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  font: PDFFont,
  size: number,
  color: RGB,
  spacing = 0.9,
) {
  let cursor = x;
  for (const char of text) {
    page.drawText(char, { x: cursor, y, font, size, color });
    cursor += font.widthOfTextAtSize(char, size) + spacing;
  }
  return cursor - x;
}

async function loadFonts(doc: PDFDocument): Promise<Fonts> {
  const dir = join(process.cwd(), "src/assets/og");
  const [fraunces, oswald] = await Promise.all([
    readFile(join(dir, "Fraunces-Bold.ttf")),
    readFile(join(dir, "Oswald-Bold.ttf")),
  ]);
  doc.registerFontkit(fontkit);
  return {
    display: await doc.embedFont(fraunces, { subset: true }),
    stamp: await doc.embedFont(oswald, { subset: true }),
    body: await doc.embedFont(StandardFonts.Helvetica),
    bodyBold: await doc.embedFont(StandardFonts.HelveticaBold),
  };
}

export const WEEK_DINNER_RECIPES_TITLE = "7 Simple Family Dinners (from the $47 cart)";

export async function buildWeekDinnerRecipesPdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(WEEK_DINNER_RECIPES_TITLE);
  doc.setAuthor("Broke Dads Club");
  doc.setSubject("Seven family dinners with a few ingredients each, matched to the $47 grocery cart.");
  doc.setCreator("brokedadsclub.com");
  doc.setKeywords(["family dinners", "budget recipes", "meal plan", "printable"]);

  const fonts = await loadFonts(doc);
  const page = doc.addPage([PAGE_W, PAGE_H]);
  const width = PAGE_W - MARGIN * 2;

  page.drawRectangle({ x: 0, y: PAGE_H - 8, width: PAGE_W, height: 8, color: C.pine });
  page.drawRectangle({ x: 0, y: PAGE_H - 11, width: PAGE_W, height: 3, color: C.gold });

  let y = PAGE_H - MARGIN - 6;
  tracked(page, "BROKE DADS CLUB  ·  FREE PRINTABLE", MARGIN, y, fonts.stamp, 8.5, C.rust, 1.2);
  const stamp = "FRIDGE SHEET · FEW INGREDIENTS";
  const stampW = stamp.length * 1.2 + fonts.stamp.widthOfTextAtSize(stamp, 8.5);
  tracked(page, stamp, PAGE_W - MARGIN - stampW, y, fonts.stamp, 8.5, C.inkSoft, 1.2);

  y -= 24;
  y = drawLines(page, wrap(WEEK_DINNER_RECIPES_TITLE, fonts.display, 20, width), {
    x: MARGIN,
    y,
    font: fonts.display,
    size: 20,
    color: C.ink,
    leading: 23,
  });
  y = drawLines(
    page,
    wrap(
      "Pairs with the $47 grocery cart. Salt, pepper, and oil assumed. Feeds about 3-4. Cook the whole pack Monday and Wednesday so Tuesday and Thursday are leftovers with a new name.",
      fonts.body,
      9,
      width,
    ),
    { x: MARGIN, y: y - 4, font: fonts.body, size: 9, color: C.inkSoft, leading: 12 },
  );
  page.drawLine({
    start: { x: MARGIN, y: y - 6 },
    end: { x: PAGE_W - MARGIN, y: y - 6 },
    thickness: 0.8,
    color: C.rule,
  });
  y -= 16;

  for (const recipe of RECIPES) {
    page.drawRectangle({ x: MARGIN, y: y - 4, width, height: 16, color: C.paper2 });
    tracked(page, recipe.day.toUpperCase(), MARGIN + 6, y, fonts.stamp, 9, C.pine);
    page.drawText(recipe.title, {
      x: MARGIN + 42,
      y,
      font: fonts.bodyBold,
      size: 10,
      color: C.ink,
    });
    y -= 18;
    page.drawText("Ingredients:", {
      x: MARGIN + 6,
      y,
      font: fonts.bodyBold,
      size: 8.5,
      color: C.rust,
    });
    const labelW = fonts.bodyBold.widthOfTextAtSize("Ingredients:", 8.5) + 4;
    y = drawLines(page, wrap(recipe.ingredients, fonts.body, 8.5, width - 12 - labelW), {
      x: MARGIN + 6 + labelW,
      y,
      font: fonts.body,
      size: 8.5,
      color: C.ink,
      leading: 11,
    });
    y -= 2;
    y = drawLines(page, wrap(recipe.move, fonts.body, 8.5, width - 12), {
      x: MARGIN + 6,
      y,
      font: fonts.body,
      size: 8.5,
      color: C.inkSoft,
      leading: 11,
    });
    y -= 10;
  }

  y -= 2;
  page.drawRectangle({
    x: MARGIN,
    y: y - 28,
    width,
    height: 34,
    borderColor: C.pine,
    borderWidth: 1,
    color: C.white,
  });
  tracked(page, "THE RULE", MARGIN + 8, y - 8, fonts.stamp, 8.5, C.pine);
  drawLines(
    page,
    wrap(
      "Nothing in the cart gets bought for one night. Full cart and prices: brokedadsclub.com/guides/the-47-dollar-grocery-week",
      fonts.body,
      8,
      width - 16,
    ),
    { x: MARGIN + 8, y: y - 20, font: fonts.body, size: 8, color: C.ink, leading: 10 },
  );

  const footerY = MARGIN - 6;
  page.drawLine({
    start: { x: MARGIN, y: footerY + 14 },
    end: { x: PAGE_W - MARGIN, y: footerY + 14 },
    thickness: 0.8,
    color: C.rule,
  });
  tracked(page, "BROKEDADSCLUB.COM", MARGIN, footerY, fonts.stamp, 8.5, C.pine);
  const tagline = "Broke doesn't mean broken.";
  page.drawText(tagline, {
    x: PAGE_W - MARGIN - fonts.body.widthOfTextAtSize(tagline, 7.5),
    y: footerY,
    font: fonts.body,
    size: 7.5,
    color: C.inkSoft,
  });

  if (y - 34 < MARGIN + 20) {
    throw new Error(`Week dinner recipes PDF overflows the page.`);
  }

  return doc.save();
}
