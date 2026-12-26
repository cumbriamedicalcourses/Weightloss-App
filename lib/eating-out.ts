import type { Meal } from "./types";

/**
 * The eating out and takeaway guide (members only, /journal/eating-out).
 *
 * Every figure is worked out from McCance and Widdowson's Composition of Foods
 * Integrated Dataset (CoFID 2021), the UK's official food tables, for the
 * portion weight shown. Each row keeps the CoFID food code and its values per
 * 100 g, so anyone can check a number against lib/data/cofid-foods.json or the
 * published spreadsheet. Takeaway and restaurant samples are used wherever
 * CoFID has them; where it only has a home-made or shop-bought version, the
 * dish carries a note saying so. Portion weights are ours and are shown on
 * every dish, because takeaway portions vary. The working is in
 * docs/eating-out-calories.md.
 */

export type Cuisine = "indian" | "chinese" | "chippy" | "pub" | "fast";

export const CUISINES: { id: Cuisine; label: string; short: string }[] = [
  { id: "indian", label: "Indian curry house", short: "Indian" },
  { id: "chinese", label: "Chinese takeaway", short: "Chinese" },
  { id: "chippy", label: "Fish and chips", short: "Fish and chips" },
  { id: "pub", label: "Pub meals", short: "Pub" },
  { id: "fast", label: "Pizza, burgers and kebabs", short: "Pizza and kebabs" },
];

export interface Dish {
  id: string;
  cuisine: Cuisine;
  name: string;
  /** CoFID 2021 food code. */
  code: string;
  grams: number;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Said when the CoFID figure is not a takeaway sample, e.g. "Home-made recipe". */
  note?: string;
}

// id, cuisine, name, CoFID code, grams, portion, [kcal, protein g, carbs g, fat g] per 100 g, note.
// The comment after each row is the food's name in CoFID.
type Per100 = [number, number, number, number];
type Row = [string, Cuisine, string, string, number, string, Per100, string | undefined];
const ROWS: Row[] = [
  // indian
  ["chicken-curry", "indian", "Chicken curry, takeaway", "19-322", 350, "350 g", [145, 11.7, 2.5, 9.8], undefined],  // Curry, chicken, average, takeaway
  ["prawn-bhuna", "indian", "Prawn bhuna, takeaway", "16-365", 350, "350 g", [120, 8.6, 1.8, 8.7], undefined],  // Curry, Prawn bhuna, takeaway
  ["prawn-madras", "indian", "Prawn madras, takeaway", "16-366", 350, "350 g", [115, 7.8, 2.5, 8.3], undefined],  // Curry, Prawn madras, takeaway
  ["chicken-tandoori", "indian", "Tandoori chicken", "19-540", 200, "200 g, no sauce", [214, 27.4, 2.0, 10.8], "Shop-bought figure"],  // Curry, chicken tandoori, retail, reheated
  ["chicken-biryani", "indian", "Chicken biryani, takeaway", "19-454", 400, "400 g plate", [163, 8.5, 16.6, 7.4], undefined],  // Biryani, chicken, takeaway
  ["chickpea-dhal", "indian", "Chickpea dhal", "15-641", 300, "300 g", [152, 7.9, 17.8, 6.1], "Home-made recipe"],  // Curry, chick pea dhal, homemade
  ["saag", "indian", "Saag (spiced spinach)", "15-629", 200, "200 g side", [111, 3.3, 5.0, 8.8], "Home-made recipe"],  // Saag, homemade
  ["pilau-rice", "indian", "Pilau rice", "11-968", 250, "250 g", [134, 2.5, 24.3, 3.7], "Home-made recipe"],  // Rice, pilau, plain, homemade
  ["boiled-rice-in", "indian", "Boiled basmati rice", "11-858", 250, "250 g", [117, 2.8, 26.5, 0.7], undefined],  // Rice, white, basmati, boiled in unsalted water
  ["naan", "indian", "Naan bread", "11-973", 160, "1 naan, about 160 g", [285, 7.8, 50.2, 7.3], undefined],  // Bread, naan, retail
  ["peshwari-naan", "indian", "Peshwari naan, takeaway", "11-910", 160, "1 naan, about 160 g", [251, 7.6, 39.8, 7.9], undefined],  // Bread, naan, peshwari naan, takeaway and retail
  ["chapati", "indian", "Chapati, no fat added", "11-459", 55, "1 chapati, about 55 g", [202, 7.3, 43.7, 1.0], undefined],  // Chapatis, made without fat
  ["poppadoms", "indian", "Poppadoms, takeaway", "11-998", 26, "2 poppadoms, about 26 g", [501, 11.5, 28.3, 38.8], undefined],  // Papadums, takeaway
  ["onion-bhaji", "indian", "Onion bhajis, takeaway", "15-620", 120, "2 bhajis, about 120 g", [293, 8.4, 16.5, 22.0], "Listed as vegetable pakora/bhajia"],  // Pakora, vegetable, takeaway and restaurant
  ["meat-samosa", "indian", "Meat samosas, takeaway", "19-326", 140, "2 samosas, about 140 g", [272, 11.4, 18.9, 17.3], undefined],  // Meat samosas, takeaway
  ["mango-chutney", "indian", "Mango chutney", "17-343", 30, "2 tablespoons, 30 g", [189, 0.7, 48.3, 0.1], undefined],  // Chutney, mango, sweet
  ["raita", "indian", "Raita", "17-832", 100, "100 g pot", [57, 4.4, 5.8, 2.4], "Home-made recipe"],  // Raita, homemade
  ["salad-in", "indian", "Side salad", "15-648", 80, "80 g", [13, 1.0, 1.6, 0.4], undefined],  // Salad, green
  // chinese
  ["sweet-sour-chicken", "chinese", "Sweet and sour chicken, takeaway", "19-324", 350, "350 g", [194, 7.6, 19.7, 10.0], undefined],  // Sweet and sour chicken, takeaway
  ["sweet-sour-pork", "chinese", "Sweet and sour pork, battered, takeaway", "19-304", 350, "350 g", [240, 7.8, 22.4, 13.9], undefined],  // Sweet and sour pork, battered, takeaway
  ["chicken-chow-mein", "chinese", "Chicken chow mein, takeaway", "19-321", 350, "350 g", [147, 8.5, 12.7, 7.2], undefined],  // Chow mein, chicken, takeaway
  ["beef-black-bean", "chinese", "Beef in black bean sauce, takeaway", "19-460", 350, "350 g", [103, 10.5, 2.7, 5.6], undefined],  // Stir-fry beef with green peppers and blackbean sauce, takeaway
  ["szechuan-prawns", "chinese", "Szechuan prawns with vegetables, takeaway", "16-335", 350, "350 g", [83, 7.8, 2.5, 4.7], undefined],  // Szechuan prawns with vegetables, takeaway
  ["chicken-satay", "chinese", "Chicken satay, takeaway", "19-323", 150, "150 g, about 4 skewers", [191, 21.7, 3.0, 10.3], undefined],  // Chicken satay, takeaway
  ["crispy-duck", "chinese", "Crispy duck", "18-490", 100, "100 g meat and skin", [331, 27.9, 0.3, 24.2], undefined],  // Duck, crispy, chinese style, meat and skin
  ["duck-pancakes", "chinese", "Pancakes for crispy duck", "11-922", 40, "4 pancakes, about 40 g", [305, 7.8, 53.3, 7.9], undefined],  // Pancakes (served with crispy duck), pancakes only, takeaway
  ["egg-fried-rice", "chinese", "Egg fried rice, takeaway", "11-444", 250, "250 g", [186, 4.3, 33.3, 4.9], undefined],  // Rice, egg fried, takeaway
  ["boiled-rice-cn", "chinese", "Boiled rice", "11-858", 250, "250 g", [117, 2.8, 26.5, 0.7], undefined],  // Rice, white, basmati, boiled in unsalted water
  ["stir-fried-veg", "chinese", "Stir-fried vegetables, takeaway", "15-364", 200, "200 g", [52, 1.8, 2.1, 4.1], undefined],  // Vegetables, stir-fried, takeaway
  ["spring-rolls", "chinese", "Spring rolls, takeaway", "19-327", 120, "2 rolls, about 120 g", [242, 6.5, 18.2, 16.4], undefined],  // Spring rolls, meat, takeaway
  ["prawn-toast", "chinese", "Sesame prawn toast, takeaway", "16-367", 100, "4 pieces, about 100 g", [382, 12.9, 16.7, 29.8], undefined],  // Sesame prawn toast, takeaway
  ["prawn-crackers", "chinese", "Prawn crackers, takeaway", "11-1023", 30, "A handful, 30 g", [570, 0.3, 58.2, 39.0], undefined],  // Prawn crackers, takeaway
  // chippy
  ["cod-batter", "chippy", "Cod in batter, takeaway", "16-368", 200, "200 g fillet", [240, 16.8, 10.7, 14.7], undefined],  // Cod, in batter, fried, takeaway
  ["haddock-batter", "chippy", "Haddock in batter", "16-055", 200, "200 g fillet", [232, 17.1, 10.0, 14.0], undefined],  // Haddock, in batter, fried in sunflower oil
  ["scampi", "chippy", "Scampi in breadcrumbs, fried", "16-443", 150, "150 g", [243, 10.6, 22.2, 13.0], undefined],  // Scampi, coated in breadcrumbs, fried in sunflower oil
  ["saveloy", "chippy", "Saveloy, takeaway", "19-319", 65, "1 saveloy, about 65 g", [296, 13.8, 10.8, 22.3], undefined],  // Saveloy, unbattered, takeaway
  ["chips-regular", "chippy", "Chip shop chips, regular", "13-485", 300, "300 g", [214, 3.5, 33.2, 8.4], undefined],  // Potato chips, fried in commercial oil, from takeaway fish and chip shops
  ["chips-small", "chippy", "Chip shop chips, small", "13-485", 150, "150 g", [214, 3.5, 33.2, 8.4], undefined],  // Potato chips, fried in commercial oil, from takeaway fish and chip shops
  ["mushy-peas", "chippy", "Mushy peas", "13-563", 150, "150 g pot", [81, 5.8, 13.8, 0.7], undefined],  // Peas, mushy, canned, re-heated
  ["garden-peas", "chippy", "Garden peas", "13-536", 80, "80 g", [70, 5.5, 11.2, 0.7], undefined],  // Peas, frozen, boiled in unsalted water
  ["tartare", "chippy", "Tartare sauce", "17-722", 20, "1 sachet or spoonful, 20 g", [299, 1.3, 17.9, 24.6], undefined],  // Tartare sauce
  ["bread-butter", "chippy", "Slice of white bread", "11-980", 40, "1 slice, 40 g, no butter", [219, 7.9, 46.1, 1.6], undefined],  // Bread, white, sliced
  // pub
  ["burger-bun", "pub", "Beef burger in a bun", "19-554", 200, "200 g", [291, 21.0, 10.3, 18.6], "Home-made recipe"],  // Burger, beef, with bun, fried in rapeseed oil, homemade
  ["pub-chips", "pub", "Thick-cut chips", "13-027", 200, "200 g", [234, 3.6, 34.0, 10.2], undefined],  // Potato chips, thick cut, frozen, fried in corn oil
  ["coleslaw", "pub", "Coleslaw", "15-635", 50, "50 g pot", [173, 0.8, 6.0, 16.3], undefined],  // Coleslaw, not low calorie, retail
  ["sirloin", "pub", "Sirloin steak", "18-075", 170, "170 g cooked, about an 8 oz steak", [215, 29.6, 0.0, 10.7], undefined],  // Beef, sirloin steak, from steakhouse, lean and fat
  ["gammon", "pub", "Gammon steak, grilled", "19-505", 200, "200 g", [199, 27.5, 0.0, 9.9], undefined],  // Ham, gammon rashers, grilled
  ["fried-egg", "pub", "Fried egg", "12-944", 60, "1 egg", [200, 14.7, 0, 15.7], undefined],  // Eggs, chicken, whole, fried in sunflower oil
  ["lasagne", "pub", "Beef lasagne", "19-481", 400, "400 g", [180, 9.6, 15.2, 9.6], "Home-made recipe"],  // Lasagne, homemade
  ["garlic-bread", "pub", "Garlic bread", "11-937", 60, "2 slices, about 60 g", [348, 7.0, 45.1, 16.7], undefined],  // Bread, garlic and herb, retail
  ["steak-pie", "pub", "Steak and kidney pie", "19-629", 250, "250 g", [305, 14.6, 22.2, 18.1], "Home-made recipe"],  // Pie, steak and kidney, double crust, homemade
  ["roast-beef", "pub", "Roast beef, lean", "18-088", 120, "120 g, about 3 slices", [175, 32.2, 0.0, 5.1], undefined],  // Beef, topside, roasted medium-rare, lean
  ["roast-chicken", "pub", "Roast chicken, white meat, no skin", "18-330", 120, "120 g", [153, 30.2, 0.0, 3.6], undefined],  // Chicken, light meat, roasted
  ["roast-potatoes", "pub", "Roast potatoes", "13-534", 200, "200 g, about 4 pieces", [161, 2.6, 26.4, 5.7], undefined],  // Potatoes, old, roasted in rapeseed oil
  ["yorkshire", "pub", "Yorkshire pudding", "11-960", 50, "1 large, about 50 g", [197, 6.7, 25.6, 8.3], undefined],  // Yorkshire pudding, made with semi-skimmed milk, homemade
  ["gravy", "pub", "Gravy", "17-725", 100, "100 ml", [30, 0.3, 4.7, 1.2], undefined],  // Gravy instant granules, made up with water
  ["carrots", "pub", "Carrots", "13-497", 80, "80 g", [29, 0.5, 6.0, 0.5], undefined],  // Carrots, old, boiled in unsalted water
  ["broccoli", "pub", "Broccoli", "13-503", 80, "80 g", [28, 3.3, 2.8, 0.5], undefined],  // Broccoli, green, boiled in unsalted water
  ["new-potatoes", "pub", "New potatoes, boiled", "13-495", 200, "200 g", [68, 1.8, 14.9, 0.1], undefined],  // Potatoes, new and salad, boiled in unsalted water, flesh and skin
  ["jacket", "pub", "Jacket potato, no filling", "13-491", 250, "250 g", [97, 2.5, 22.6, 0.2], undefined],  // Potatoes, old, baked, flesh and skin
  ["chicken-breast", "pub", "Grilled chicken breast, no skin", "18-323", 150, "150 g", [148, 32.0, 0.0, 2.2], undefined],  // Chicken, breast, grilled without skin, meat only
  ["salad-pub", "pub", "Side salad", "15-648", 80, "80 g", [13, 1.0, 1.6, 0.4], undefined],  // Salad, green
  ["crumble", "pub", "Fruit crumble", "11-1020", 150, "150 g", [219, 2.4, 36.0, 8.3], undefined],  // Crumble, fruit, retail
  ["custard", "pub", "Custard", "12-519", 100, "100 g", [95, 4.0, 16.4, 2.0], undefined],  // Custard, made up with semi-skimmed milk
  ["ice-cream", "pub", "Vanilla ice cream", "12-508", 60, "1 scoop, 60 g", [169, 3.2, 22.0, 8.2], undefined],  // Ice cream, dairy, vanilla, soft scoop
  ["fruit-salad", "pub", "Fruit salad", "14-333", 150, "150 g", [59, 0.7, 14.3, 0.3], undefined],  // Fruit salad, homemade
  // fast
  ["pizza-meat", "fast", "Meat pizza, takeaway", "11-1015", 300, "3 slices of a large pizza, about 300 g", [255, 13.2, 29.1, 10.3], undefined],  // Pizza, meat topped, retail and takeaway
  ["pizza-veg", "fast", "Vegetarian pizza, takeaway", "11-1014", 300, "3 slices of a large pizza, about 300 g", [216, 10.8, 29.6, 6.9], undefined],  // Pizza, vegetarian, retail and takeaway
  ["doner", "fast", "Doner kebab in pitta with salad", "19-526", 350, "350 g", [248, 14.1, 12.5, 16.0], undefined],  // Doner kebab in pitta bread with salad
  ["shish", "fast", "Shish kebab in pitta with salad", "19-525", 350, "350 g", [149, 13.6, 15.4, 4.1], undefined],  // Shish kebab in pitta bread with salad
  ["cheeseburger", "fast", "Cheeseburger, takeaway", "19-545", 120, "1 burger, about 120 g", [254, 13.6, 28.3, 10.4], undefined],  // Burger, cheeseburger, takeaway
  ["chicken-burger", "fast", "Chicken burger, takeaway", "19-315", 180, "1 burger, about 180 g", [235, 12.5, 23.4, 10.8], undefined],  // Burger, chicken, takeaway
  ["fries", "fast", "Thin fries, fast food", "13-486", 110, "Medium portion, about 110 g", [290, 3.5, 39.7, 14.2], undefined],  // Potato chips, fine cut, from fast food outlets
  ["milkshake", "fast", "Thick milkshake, takeaway", "12-327", 400, "About 400 ml", [88, 3.7, 15.3, 1.8], undefined],  // Milkshake, thick, takeaway
  ["chips-fast", "fast", "Chip shop chips", "13-485", 200, "200 g", [214, 3.5, 33.2, 8.4], undefined],  // Potato chips, fried in commercial oil, from takeaway fish and chip shops
  ["salad-fast", "fast", "Side salad", "15-648", 80, "80 g", [13, 1.0, 1.6, 0.4], undefined],  // Salad, green
  // pub
  ["garden-peas-pub", "pub", "Garden peas", "13-536", 80, "80 g", [70, 5.5, 11.2, 0.7], undefined],  // Peas, frozen, boiled in unsalted water
];

const scale = (per100: number, grams: number) => Math.round((per100 * grams) / 100);

export const DISHES: Dish[] = ROWS.map(([id, cuisine, name, code, grams, portion, [kcal, p, c, f], note]) => ({
  id,
  cuisine,
  name,
  code,
  grams,
  portion,
  calories: scale(kcal, grams),
  protein: scale(p, grams),
  carbs: scale(c, grams),
  fat: scale(f, grams),
  note,
}));

const BY_ID = new Map(DISHES.map((d) => [d.id, d]));
export function dish(id: string): Dish {
  const d = BY_ID.get(id);
  if (!d) throw new Error(`Unknown dish ${id}`);
  return d;
}

export interface Guide {
  /** A usual order and a lighter one, so the saving is easy to see. */
  usual: string[];
  lighter: string[];
  /** What changed between the two orders, in a few words. */
  swap: string;
  tips: string[];
}

export const GUIDES: Record<Cuisine, Guide> = {
  indian: {
    usual: ["chicken-curry", "pilau-rice", "naan", "poppadoms", "mango-chutney"],
    lighter: ["chicken-curry", "boiled-rice-in", "chapati", "salad-in", "raita"],
    swap: "Same curry. Boiled rice instead of pilau, a chapati instead of a naan, and salad and raita instead of poppadoms and chutney.",
    tips: [
      "Keep the curry you love and change the sides. Rice, bread and starters often add more than the curry itself.",
      "A whole naan has almost as many calories as the chicken curry. Share one, or have a chapati.",
      "Tandoori and tikka dishes are grilled and come without a sauce, so they are high in protein.",
      "If oil has pooled on top of the curry, spoon it off before serving.",
      "Fill half the plate with salad, saag or another vegetable dish.",
      "Starters such as bhajis and samosas are fried. Share one portion between two or three of you.",
    ],
  },
  chinese: {
    usual: ["sweet-sour-chicken", "egg-fried-rice", "prawn-crackers"],
    lighter: ["beef-black-bean", "boiled-rice-cn", "stir-fried-veg"],
    swap: "A stir fry instead of a battered dish, boiled rice instead of egg fried rice, and stir-fried vegetables instead of prawn crackers.",
    tips: [
      "Stir-fried and steamed dishes are usually lighter than battered ones such as sweet and sour.",
      "Boiled rice instead of egg fried rice saves about 170 calories on a 250 g portion.",
      "Prawn crackers, spring rolls and prawn toast are fried. Share them, or choose one.",
      "Order a side of stir-fried vegetables and fill half your plate with it.",
      "Serve yourself a portion and put the rest in the fridge for tomorrow's lunch.",
    ],
  },
  chippy: {
    usual: ["cod-batter", "chips-regular", "tartare"],
    lighter: ["cod-batter", "chips-small", "mushy-peas"],
    swap: "Same fish. A small portion of chips instead of a regular one, and mushy peas instead of tartare sauce.",
    tips: [
      "The chips often have more calories than the fish. Ask for a small portion, or share one.",
      "Chunky chip-shop chips soak up less fat than thin fries: 214 against 290 calories per 100 g.",
      "The batter holds much of the fat. Cod baked without batter is about 100 calories per 100 g, against 240 in batter.",
      "Add mushy or garden peas. They add protein and fibre and help fill you up.",
      "Some chip shops offer grilled fish. It is worth asking.",
    ],
  },
  pub: {
    usual: ["burger-bun", "pub-chips", "coleslaw"],
    lighter: ["sirloin", "new-potatoes", "garden-peas-pub", "salad-pub"],
    swap: "A steak instead of a burger, new potatoes instead of chips, and peas and salad instead of coleslaw.",
    tips: [
      "Ask to swap chips for new potatoes, a jacket potato, salad or vegetables. Many pubs will.",
      "Grilled meat and fish are lighter than pies, lasagne and anything in batter or breadcrumbs.",
      "Ask for sauces and dressings on the side, and go easy on the butter.",
      "For a roast, have lean meat, more vegetables and fewer roast potatoes.",
      "Choose a starter or a dessert, not both, or share one. Fruit salad or a single scoop of ice cream are lighter puddings.",
      "Drinks count. A pint of lager is about 135 calories. Log drinks with the drinks button so the units are counted too.",
    ],
  },
  fast: {
    usual: ["doner", "chips-fast"],
    lighter: ["shish", "salad-fast"],
    swap: "A shish kebab instead of a doner, and extra salad instead of chips.",
    tips: [
      "A shish kebab is grilled pieces of meat. A doner is minced meat with more fat, so the shish is the lighter choice.",
      "Ask for extra salad and less sauce in a kebab.",
      "With pizza, decide on the number of slices before you start, and have a salad with it.",
      "Vegetable toppings are lighter than extra meat and cheese.",
      "A thick milkshake can have more calories than a cheeseburger. Water is free.",
    ],
  },
};

export function total(ids: string[], key: "calories" | "protein" = "calories") {
  return ids.reduce((s, id) => s + dish(id)[key], 0);
}

/** The meal a dish probably belongs to at this time of day. */
export function mealNow(hour = new Date().getHours()): Meal {
  if (hour < 11) return "breakfast";
  if (hour < 16) return "lunch";
  return "dinner";
}
