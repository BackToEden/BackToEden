/**
 * Natural Food Provision Guide - content.
 *
 * Shared by the web app and the Expo app. Every prose string here is English
 * source text and is shown through t(), so it is translated by the dictionaries
 * in shared/i18n/strings (scripts/i18n-missing.mjs lists what is still missing).
 *
 * Content rules agreed with the client:
 *  - natural and minimally processed foods first; no commercial products
 *    promoted as "natural" alternatives;
 *  - South African availability and household budgets;
 *  - evidence-informed nutrition, worded as "contributes to normal ..." -
 *    never that a food cures or prevents a disease;
 *  - teach how to choose, do not dictate what to eat.
 *
 * The nutrition text has NOT yet been reviewed by a registered dietitian. The
 * guide says so on screen until that review is done (REVIEW_STATUS below).
 */

export type ProvisionCategoryId = 'animal' | 'grains' | 'earth' | 'plant-protein';

export interface ProvisionCategory {
  id: ProvisionCategoryId;
  letter: string;
  title: string;
  blurb: string;
}

export interface ProvisionFood {
  id: string;
  category: ProvisionCategoryId;
  name: string;
  /** Other names people know it by (shown under the name, not translated). */
  aka?: string;
  /** Path under the web app's public folder. Missing = drawn placeholder. */
  image?: string;
  /** Knowledge: what nutrients the food provides. */
  nutrients: string[];
  /** Understanding: how those nutrients contribute to normal body functions. */
  whyItMatters: string;
  /** Wisdom: preparing it with affordable, familiar ingredients. */
  practicalUse: string;
  /** Wisdom: preparation, portion or safety considerations. */
  foodWisdom: string;
  /** Understanding: what processing does to this food (whole vs refined, fresh vs tinned). */
  processing?: string;
  /** Safe internal cooking temperature, e.g. "75 °C". */
  cookTo?: string;
}

export interface ProvisionSwap {
  id: string;
  instead: string;
  choose: string;
  why: string;
}

export interface ProvisionMeal {
  id: string;
  name: string;
  time: string;
  /** Each group is satisfied by any one of its food ids. */
  needs: string[][];
  /** Foods that make it better but are not required. */
  extras: string[];
  /** Everyday kitchen basics the meal also uses. */
  basics: string;
  steps: string[];
}

export const REVIEW_STATUS = {
  reviewed: false,
  note:
    'This guide gives general information for healthy adults. It is not medical advice, and the nutrition content is still awaiting review by a registered dietitian. If you have a medical condition, are pregnant or are feeding a baby, ask a health worker before changing what you eat.',
};

export const PROVISION_INTRO = {
  title: 'Natural Food Provision Guide',
  tagline: 'Discover the nourishment in natural foods.',
  purpose:
    'Learn to identify, understand and use affordable, naturally available South African foods, and make informed grocery choices within your household budget.',
  principle:
    'Choose natural foods in their original or minimally processed forms, rather than refined and modified products with unnecessary additives.',
  signature: 'Know what you eat before you eat it.',
  signatureBody:
    'We are not here to dictate your food choices, to condemn what you eat or to promise particular health outcomes. We are here to share knowledge and understanding, so that you can make informed decisions for yourself and your family. Something being permissible does not automatically mean it is beneficial.',
  freedom: 'We are not taking away your freedom to choose. We are giving you the knowledge to choose wisely.',
};

/** KNOWLEDGE -> UNDERSTANDING -> WISDOM, the Back To Eden learning framework. */
export const FRAMEWORK = [
  {
    id: 'knowledge',
    title: 'Knowledge',
    short: 'Know what you are eating.',
    body: 'Learn about natural foods and the nutrients they provide.',
  },
  {
    id: 'understanding',
    title: 'Understanding',
    short: 'Understand what is in your food.',
    body: 'Understand how those nutrients contribute to nourishment, and what has been added or taken away in processing.',
  },
  {
    id: 'wisdom',
    title: 'Wisdom',
    short: 'Choose with discernment.',
    body: 'Apply what you know when you select, prepare and combine foods for your household.',
  },
];

/**
 * The biblical foundation, shown once in the guide's "Our foundation" panel
 * rather than on every screen. The verses are quoted from the King James
 * Version (public domain) and are deliberately not machine-translated: a
 * language edition should use that language's own published Bible text.
 */
export const FOUNDATION = {
  title: 'Our foundation',
  intro:
    'The Back To Eden philosophy is informed by Scripture: God\'s provision through the plants of the earth and through living creatures, and the call to discernment rather than rules.',
  verses: [
    {
      ref: 'Genesis 1:29',
      theme: 'Provision through the plants of the earth',
      kjv: 'And God said, Behold, I have given you every herb bearing seed, which is upon the face of all the earth, and every tree, in the which is the fruit of a tree yielding seed; to you it shall be for meat.',
    },
    {
      ref: 'Genesis 9:3',
      theme: 'Provision through living creatures',
      kjv: 'Every moving thing that liveth shall be meat for you; even as the green herb have I given you all things.',
    },
    {
      ref: '1 Corinthians 10:23',
      theme: 'Permissible is not always beneficial',
      kjv: 'All things are lawful for me, but all things are not expedient: all things are lawful for me, but all things edify not.',
    },
  ],
};

export const PROVISION_CATEGORIES: ProvisionCategory[] = [
  {
    id: 'animal',
    letter: 'A',
    title: 'Natural Animal Foods',
    blurb: 'Fresh meat, game, organ meats, eggs, fish and edible insects - often the most affordable sources of iron, zinc and vitamin B12.',
  },
  {
    id: 'grains',
    letter: 'B',
    title: 'Wholegrains and Natural Staples',
    blurb: 'Grains with the bran and germ kept, where most of the fibre, minerals and B vitamins are.',
  },
  {
    id: 'earth',
    letter: 'C',
    title: 'Indigenous and Earth-Grown Foods',
    blurb: 'Leafy greens (garden and wild), roots, indigenous fruits and seasonal produce - colour, fibre and vitamins at market prices or for free.',
  },
  {
    id: 'plant-protein',
    letter: 'D',
    title: 'Natural Plant Proteins, Nuts and Seeds',
    blurb: 'Dried beans, peas, lentils, peanuts and seeds - protein and fibre that keep for months.',
  },
];

export const PROVISION_FOODS: ProvisionFood[] = [
  // --- A. Natural animal foods -------------------------------------------
  {
    id: 'chicken-livers',
    category: 'animal',
    name: 'Chicken livers',
    image: '/images/provision/chicken-livers.jpg',
    nutrients: ['Vitamin A', 'Iron', 'Folate', 'Vitamin B12', 'Protein'],
    whyItMatters:
      'Iron helps carry oxygen in the blood. Vitamin B12 and folate help the body make normal red blood cells, and vitamin A supports normal vision and immune function.',
    practicalUse:
      'Fry an onion, add the livers and cook for 5 to 7 minutes, then add a grated tomato and a pinch of curry or chilli. Serve with mabele porridge or brown rice.',
    foodWisdom:
      'Chicken liver contains nutrients such as iron, vitamin B12 and vitamin A. However, liver is particularly high in preformed vitamin A. Pregnant women should avoid liver and liver products because excessive preformed vitamin A can harm the developing baby. For others, health guidance suggests eating liver no more than once a week; the suggested portion of about 100 g is awaiting confirmation by a registered dietitian.',
    cookTo: "75 \u00b0C",
  },
  {
    id: 'chicken-gizzards',
    category: 'animal',
    name: 'Chicken gizzards',
    image: '/images/provision/chicken-gizzards.jpg',
    nutrients: ['Protein', 'Iron', 'Zinc', 'Vitamin B12'],
    whyItMatters:
      'Protein builds and repairs muscle. Zinc contributes to normal immune function and wound healing, and iron to normal oxygen transport.',
    practicalUse:
      'Simmer in salted water for about an hour (or 20 minutes in a pressure cooker) until tender, then stew with onion, tomato and green pepper.',
    foodWisdom:
      'Remove the tough yellow inner lining and any grit before cooking. Gizzards are a hard-working muscle, so slow, gentle cooking makes them tender.',
    cookTo: "75 \u00b0C",
  },
  {
    id: 'chicken-hearts',
    category: 'animal',
    name: 'Chicken hearts',
    image: '/images/provision/chicken-hearts.jpg',
    nutrients: ['Protein', 'Iron', 'Zinc', 'B vitamins'],
    whyItMatters:
      'B vitamins help the body release energy from food, and iron and zinc support normal blood and immune function.',
    practicalUse:
      'Thread on skewers for the braai, or fry quickly with garlic and onion and finish with a squeeze of lemon.',
    foodWisdom:
      'Trim the fat and tubes at the top. Cook through, but do not overcook or they become rubbery.',
    cookTo: "75 \u00b0C",
  },
  {
    id: 'chicken-feet',
    category: 'animal',
    name: 'Chicken feet',
    aka: 'Walkie-talkies, runaways, maotwana',
    image: '/images/provision/chicken-feet.jpg',
    nutrients: ['Collagen protein', 'Some calcium and phosphorus in the broth'],
    whyItMatters:
      'The skin and tendons are rich in collagen, which turns into gelatine when simmered. The broth makes a nourishing, low-cost base for soups and stews.',
    practicalUse:
      'Simmer for 1 to 2 hours with onion, carrot and a bay leaf for broth, or stew in a curry gravy and serve with pap or rice.',
    foodWisdom:
      'Scald in boiling water, peel off the outer skin and cut off the nails before cooking. Simmering is a better choice than deep-frying, which adds a lot of fat. Collagen is not a complete protein, so eat them alongside beans, eggs or meat.',
    cookTo: "75 \u00b0C",
  },
  {
    id: 'fresh-chicken',
    category: 'animal',
    name: 'Fresh chicken',
    image: '/images/provision/fresh-chicken.jpg',
    nutrients: ['Protein', 'Niacin (vitamin B3)', 'Vitamin B6', 'Selenium'],
    whyItMatters:
      'Protein builds and repairs muscle. Niacin and vitamin B6 help release energy from food, and selenium contributes to normal immune function.',
    practicalUse:
      'A whole chicken usually costs less per kilogram than portions. Cut it up yourself, stew or roast the pieces, and boil the bones for stock.',
    foodWisdom:
      'Read the label: some frozen portions are injected with brine (salt water). Choose fresh, un-brined chicken when you can. Do not rinse raw chicken; wash hands and boards after handling, and cook until the juices run clear.',
    processing:
      "Fresh chicken is unprocessed. Some frozen portions are injected with brine (salt water), adding salt and water weight you pay for; the label must say so. Polony, viennas and chicken nuggets are extensively processed, with added starch, salt, preservatives and colourants.",
    cookTo: "75 \u00b0C",
  },
  {
    id: 'beef-liver',
    category: 'animal',
    name: 'Beef or ox liver',
    image: '/images/provision/beef-liver.jpg',
    nutrients: ['Vitamin A', 'Vitamin B12', 'Iron', 'Copper', 'Folate'],
    whyItMatters:
      'Few foods provide as much vitamin B12 and iron. They support normal red blood cell formation and oxygen transport, and copper helps the body use iron.',
    practicalUse:
      'Slice thinly and fry quickly in a hot pan with plenty of onions. Serve with sweet potato or cabbage.',
    foodWisdom:
      'Pregnant women should avoid liver and liver products because of their high preformed vitamin A (retinol) content. For others, eat liver no more than once a week; the suggested portion of about 100 g is awaiting confirmation by a registered dietitian. Cook to at least 71 °C in the centre; beyond that, overcooking only makes it tough.',
    cookTo: "71 \u00b0C",
  },
  {
    id: 'beef-kidney',
    category: 'animal',
    name: 'Beef kidney',
    image: '/images/provision/beef-kidney.jpg',
    nutrients: ['Protein', 'Vitamin B12', 'Iron', 'Selenium'],
    whyItMatters:
      'Vitamin B12 contributes to normal nerve function and red blood cell formation; selenium supports normal immune function.',
    practicalUse:
      'Cut into small pieces, soak in salted water for 30 minutes, then stew slowly with onion, tomato and seasonal vegetables.',
    foodWisdom:
      'Cut out the white core and tubes before soaking. Organ meats are high in purines, so people who have been told to limit purines (for example because of gout) should eat them only occasionally.',
    cookTo: "71 \u00b0C",
  },
  {
    id: 'mogodu',
    category: 'animal',
    name: 'Mogodu (tripe)',
    aka: 'Ulusu, tripe',
    image: '/images/provision/mogodu.jpg',
    nutrients: ['Protein', 'Vitamin B12', 'Zinc', 'Selenium'],
    whyItMatters:
      'A low-cost source of protein and vitamin B12. When well cleaned and trimmed it is fairly low in fat.',
    practicalUse:
      'Simmer for 2 to 3 hours with onion, salt and a bay leaf until soft. Serve with mabele porridge or pap and morogo.',
    foodWisdom:
      'Buy cleaned tripe from a butcher you trust, wash it well and cook it long and slowly. Cool and refrigerate leftovers within two hours.',
    cookTo: "75 \u00b0C",
  },
  {
    id: 'eggs',
    category: 'animal',
    name: 'Eggs',
    image: '/images/food_fresh_eggs.jpg',
    nutrients: ['Complete protein', 'Vitamin B12', 'Vitamin D', 'Choline', 'Selenium'],
    whyItMatters:
      'Egg protein contains every amino acid the body needs. Vitamin D contributes to normal bones, and choline to normal liver function.',
    practicalUse:
      'Boil a batch for quick meals, scramble with morogo or spinach, or crack into a simmering tomato and onion sauce.',
    foodWisdom:
      'Store eggs somewhere cool and throw away cracked or dirty ones. Cook until the yolk is firm for babies, pregnant women and older people.',
    cookTo: "71 \u00b0C",
  },
  {
    id: 'fresh-fish',
    category: 'animal',
    name: 'Fresh fish',
    aka: 'Hake, snoek, maasbanker, sardines',
    image: '/images/provision/fresh-fish.jpg',
    nutrients: ['Protein', 'Omega-3 fats (in oily fish)', 'Vitamin D', 'Iodine', 'Selenium'],
    whyItMatters:
      'The omega-3 fat DHA, found in oily fish such as sardines, snoek and mackerel, contributes to normal brain function and vision. Iodine supports normal thyroid function.',
    practicalUse:
      'Whole fish usually costs less than fillets. Bake or grill with tomato, onion and lemon, and use the head and bones for soup.',
    foodWisdom:
      'Fresh fish has clear eyes, red gills, firm flesh and a clean sea smell. Cook it within a day or freeze it. The SASSI list shows which fish are sustainable to buy.',
    processing:
      "Tinned fish such as pilchards is cooked in the tin, which softens the bones so you can eat them for calcium. Fish fingers and battered fish are coated and fried, adding flour, oil and salt. Smoked and salted fish keep longer but are much higher in salt.",
    cookTo: "63 \u00b0C",
  },

  {
    id: "fresh-beef",
    category: "animal",
    name: "Fresh beef",
    aka: "Stewing beef, chuck, shin, brisket, mince",
    image: "/images/provision/fresh-beef.jpg",
    nutrients: ["Protein", "Iron", "Zinc", "Vitamin B12"],
    whyItMatters:
      "Beef contains haem iron, the form the body absorbs most easily. Zinc contributes to normal immune function, and vitamin B12 to normal red blood cell formation.",
    practicalUse:
      "Stewing cuts such as chuck, shin and brisket cost less than steak and become tender when simmered slowly with onion, tomato and vegetables. A little mince stretches further with lentils or oats.",
    foodWisdom:
      "Choose fresh, unprocessed meat rather than sausages, polony or marinated packs. Trim visible fat, cook mince until no pink remains, and refrigerate leftovers within two hours.",
    cookTo: "63 \u00b0C (whole cuts) or 71 \u00b0C (mince)",
  },
  {
    id: "mutton",
    category: "animal",
    name: "Mutton and lamb",
    aka: "Skaapvleis, inyama yemvu",
    image: "/images/provision/mutton.jpg",
    nutrients: ["Protein", "Zinc", "Vitamin B12", "Iron"],
    whyItMatters:
      "Mutton and lamb provide complete protein along with zinc, iron and vitamin B12, which contribute to normal immune function and red blood cell formation.",
    practicalUse:
      "Mutton (from older sheep) is usually cheaper than lamb and suits long, slow cooking: stews, potjies and curries with cabbage, carrots and potatoes or sweet potatoes.",
    foodWisdom:
      "Mutton can be fatty: trim the fat, and after cooking let the stew cool briefly so you can spoon off the fat on top. Neck and knuckle pieces are affordable and full of flavour.",
    cookTo: "63 \u00b0C (whole cuts) or 71 \u00b0C (mince)",
  },
  {
    id: "goat-meat",
    category: "animal",
    name: "Goat meat",
    aka: "Inyama yembuzi, nama ya podi",
    image: "/images/provision/goat-meat.jpg",
    nutrients: ["Protein", "Iron", "Vitamin B12", "Zinc"],
    whyItMatters:
      "Goat meat is generally leaner than beef or mutton and still provides protein, iron and vitamin B12.",
    practicalUse:
      "Cut into pieces and slow-cook as a stew or curry with onion, tomato and spices; serve with mabele porridge or brown rice.",
    foodWisdom:
      "Because it is lean, goat meat becomes tough if cooked fast: simmer it gently until tender, or use a pressure cooker. Buy from a butcher or a slaughter you know was done hygienically.",
    cookTo: "63 \u00b0C (whole cuts) or 71 \u00b0C (mince)",
  },
  {
    id: "ox-heart",
    category: "animal",
    name: "Ox heart",
    image: "/images/provision/ox-heart.jpg",
    nutrients: ["Protein", "Iron", "Vitamin B12", "Riboflavin (vitamin B2)"],
    whyItMatters:
      "Heart is a lean muscle that provides protein, iron and B vitamins, including riboflavin, which helps the body release energy from food.",
    practicalUse:
      "Slice thinly and grill quickly on the braai, or cut into cubes and stew slowly with onion and tomato. It usually costs much less than steak.",
    foodWisdom:
      "Trim the fat, valves and tubes before cooking. Thin slices should be cooked quickly; cubes need long, slow cooking. Do not cook it in between, or it turns rubbery.",
    cookTo: "71 \u00b0C",
  },
  {
    id: "beef-bones",
    category: "animal",
    name: "Beef shin and marrow bones",
    aka: "Soup bones, beenmurg",
    image: "/images/provision/beef-bones.jpg",
    nutrients: ["Collagen protein (gelatine)", "Marrow fat", "Some minerals in the broth"],
    whyItMatters:
      "Simmering bones releases gelatine from the connective tissue, which makes a rich, filling broth for soups, stews and cooking grains and beans.",
    practicalUse:
      "Simmer bones with onion, carrot and a bay leaf for 3 to 6 hours (or about 1 hour in a pressure cooker). Use the broth instead of stock cubes in soups, stews and porridge.",
    foodWisdom:
      "Skim the foam in the first half hour. Cool the broth quickly, refrigerate it, and lift off the hardened fat. Broth adds flavour and some nourishment but is not a complete meal on its own.",
  },
  {
    id: "venison",
    category: "animal",
    name: "Venison (game meat)",
    aka: "Wildsvleis: springbok, kudu, impala, blesbok",
    image: "/images/provision/venison.jpg",
    nutrients: ["Protein", "Iron", "Vitamin B12", "Zinc"],
    whyItMatters:
      "Game such as springbok, kudu, impala and blesbok is very lean and provides protein, iron and vitamin B12.",
    practicalUse:
      "Use in stews and potjies, or as mince for meatballs and pasta sauce. In the winter hunting season it is often affordable in rural areas.",
    foodWisdom:
      "Very lean meat dries out easily: cook steaks quickly or stew slowly with some liquid. Buy only from sources where the meat was inspected. Biltong and dried wors are salted, processed forms; eat them in moderation.",
    cookTo: "63 \u00b0C (whole cuts) or 71 \u00b0C (mince)",
  },
  {
    id: "mopane-worms",
    category: "animal",
    name: "Mopane worms",
    aka: "Masonja, mashonzha, amacimbi",
    image: "/images/provision/mopane-worms.jpg",
    nutrients: ["Protein", "Iron", "Zinc", "Healthy fats"],
    whyItMatters:
      "Dried mopane worms are among the most protein-rich traditional foods in southern Africa, and provide iron and zinc as well.",
    practicalUse:
      "Soak dried worms in warm water for 30 minutes, boil for 20 minutes, then fry with onion, tomato and a little chilli. Serve with pap or mabele porridge.",
    foodWisdom:
      "Buy clean, well-dried worms from a trusted seller and pick out any grit. Store them dry and airtight. People allergic to shellfish may also react to edible insects.",
  },
  // --- B. Wholegrains and natural staples ----------------------------------
  {
    id: 'mabele',
    category: 'grains',
    name: '100% wholegrain mabele (sorghum)',
    aka: 'Amabele, mabele, maphila',
    image: '/images/provision/mabele.jpg',
    nutrients: ['Fibre', 'Plant protein', 'Iron', 'Magnesium', 'B vitamins'],
    whyItMatters:
      'Fibre contributes to normal digestion and keeps you full for longer. Magnesium contributes to normal muscle function and energy release.',
    practicalUse:
      'Cook as soft porridge for breakfast or stiff porridge with stews. For ting (fermented porridge), mix the meal with clean water in a clean container, cover it, and leave it at room temperature for 12 to 24 hours until pleasantly sour, then cook it thoroughly.',
    foodWisdom:
      'Sorghum grain contains no gluten, but mabele meal can be milled or packed alongside wheat, so people with coeliac disease should choose meal labelled gluten-free. When fermenting, throw the mixture away if it grows mould, turns slimy or smells off; always cook fermented porridge until it boils, and refrigerate leftovers.',
    processing:
      '100% whole-grain mabele is the whole kernel milled: bran, germ and endosperm. Refined sorghum meal has much of the bran and germ sifted out, so it is paler and has less fibre, B vitamins and minerals. Instant flavoured sorghum porridge is pre-cooked and dried, and often has sugar, maltodextrin, flavourants and salt added. Read the ingredients: the only one should be whole-grain sorghum.',
  },
  {
    id: 'oats',
    category: 'grains',
    name: 'Plain wholegrain oats',
    image: '/images/food_rolled_oats.jpg',
    nutrients: ['Fibre (beta-glucan)', 'Magnesium', 'Iron', 'Vitamin B1'],
    whyItMatters:
      'Oats contain beta-glucan, a soluble fibre. Eaten regularly (about 3 g of beta-glucan a day, from roughly 75 g of oats) it helps maintain normal blood cholesterol levels.',
    practicalUse:
      'Cook with water or milk and top with sliced banana or a pinch of cinnamon. Oats also stretch mince and make a good crumb coating.',
    foodWisdom:
      'Choose plain rolled oats with oats as the only ingredient. Flavoured instant sachets often contain added sugar and flavourants. Oats are naturally gluten-free but usually processed alongside wheat.',
    processing:
      "Rolled oats are whole oat kernels that have been steamed and flattened: the bran and germ stay, so they are still a whole grain. Quick oats are rolled thinner and cook faster, with much the same nutrients. Flavoured instant sachets add sugar, flavourants and often maltodextrin.",
  },
  {
    id: 'brown-rice',
    category: 'grains',
    name: 'Brown rice',
    image: '/images/food_brown_rice.jpg',
    nutrients: ['Fibre', 'Magnesium', 'Manganese', 'B vitamins'],
    whyItMatters:
      'Brown rice keeps the bran and germ that white rice loses in milling, and with them most of the fibre, magnesium and B vitamins.',
    practicalUse:
      'Rinse, then simmer one cup of rice in two and a half cups of water for about 40 minutes. Cook a big batch and use it over two or three days.',
    foodWisdom:
      'Cool cooked rice quickly and keep it in the fridge; do not leave it standing out for more than an hour or two. Store raw brown rice airtight - its natural oils mean it keeps for months, not years.',
    processing:
      "Brown rice has only the inedible husk removed. Milling white rice also strips off the bran and germ, removing most of the fibre and much of the magnesium and B vitamins. Parboiled rice is soaked and steamed before milling, which moves some B vitamins into the grain.",
  },
  {
    id: 'other-grains',
    category: 'grains',
    name: 'Other whole grains',
    aka: 'Crushed wheat, pearl millet (nyouti), pot barley',
    image: '/images/provision/other-grains.jpg',
    nutrients: ['Fibre', 'B vitamins', 'Magnesium', 'Iron'],
    whyItMatters:
      'Any grain eaten whole keeps the fibre, minerals and vitamins of its bran and germ.',
    practicalUse:
      'Cook crushed wheat like rice, add pot barley to soups and stews, and cook millet into porridge.',
    foodWisdom:
      'Look for the word "whole" in the first ingredient. "Brown" bread is not necessarily wholewheat - check that wholewheat flour comes first in the ingredients list.',
    processing:
      "Crushed wheat and pot barley are whole grains broken or lightly polished; pearl barley has more of the bran removed. White flour keeps only the endosperm. Brown bread is often white flour with some bran or colouring added back; wholewheat flour as the first ingredient is the sign of a whole-grain loaf.",
  },

  // --- C. Indigenous and earth-grown foods ----------------------------------
  {
    id: 'morogo',
    category: 'earth',
    name: 'Morogo and indigenous leafy vegetables',
    aka: 'Imifino, muroho, thepe, lerotho',
    image: '/images/provision/morogo.jpg',
    nutrients: ['Vitamin A (as beta-carotene)', 'Vitamin C', 'Folate', 'Iron', 'Calcium', 'Fibre'],
    whyItMatters:
      'Vitamin C helps the body absorb iron from plant foods, and morogo provides both. Folate contributes to normal blood formation.',
    practicalUse:
      'Wash, chop and cook for a few minutes with onion and tomato, or with ground peanuts in the traditional way. Serve with mabele or pap.',
    foodWisdom:
      'Only pick leaves you know are safe, away from roadsides and sprayed areas, and wash them well. Cook briefly to keep more of the vitamin C. Sun-dried morogo keeps for the winter months.',
  },
  {
    id: 'spinach',
    category: 'earth',
    name: 'Spinach',
    aka: 'Swiss chard',
    image: '/images/food_fresh_greens_1793344255215.jpg',
    nutrients: ['Vitamin K', 'Vitamin A (as beta-carotene)', 'Folate', 'Magnesium', 'Iron'],
    whyItMatters:
      'Vitamin K contributes to normal blood clotting and bones. Beta-carotene is turned into vitamin A, which supports normal vision.',
    practicalUse:
      'Stir-fry with onion and a little oil, or add chopped spinach to stews and beans for the last five minutes. It grows easily in a small garden.',
    foodWisdom:
      'People taking warfarin or other blood thinners should keep the amount of leafy greens they eat steady, and check with their doctor.',
  },
  {
    id: 'cabbage',
    category: 'earth',
    name: 'Cabbage',
    image: '/images/food_fresh_cabbage.jpg',
    nutrients: ['Vitamin C', 'Vitamin K', 'Fibre', 'Folate'],
    whyItMatters:
      'Vitamin C contributes to normal immune function and helps the body absorb iron. Fibre contributes to normal digestion.',
    practicalUse:
      'Shred and steam-fry with onion and grated carrot, or eat raw as a coleslaw with lemon juice.',
    foodWisdom:
      'Short cooking keeps more vitamin C and less smell. A whole head keeps for weeks; peel off the outer leaves as you use it.',
  },
  {
    id: 'pumpkin-butternut',
    category: 'earth',
    name: 'Pumpkin and butternut',
    image: '/images/food_butternut_squash.jpg',
    nutrients: ['Vitamin A (as beta-carotene)', 'Vitamin C', 'Potassium', 'Fibre'],
    whyItMatters:
      'The orange colour is beta-carotene, which the body turns into vitamin A for normal vision, skin and immune function.',
    practicalUse:
      'Boil and mash, or roast in chunks. Cinnamon gives sweetness without sugar. The leaves can be cooked like morogo and the seeds dried and toasted.',
    foodWisdom:
      'A whole pumpkin keeps for months in a cool, dry place. Ready-made fritter and soup mixes often add sugar, starch and flavourants.',
  },
  {
    id: 'sweet-potatoes',
    category: 'earth',
    name: 'Sweet potatoes',
    image: '/images/food_sweet_potatoes.jpg',
    nutrients: ['Vitamin A (as beta-carotene)', 'Fibre', 'Vitamin C', 'Potassium'],
    whyItMatters:
      'Orange-fleshed sweet potatoes are one of the richest sources of beta-carotene. Potassium contributes to normal blood pressure.',
    practicalUse:
      'Boil or bake in their skins and eat as they are, or mash with a little salt. They make a filling side for stews.',
    foodWisdom:
      'Eat the skin for extra fibre. Orange-fleshed varieties have far more beta-carotene than white ones. Store in a cool, dark place, not the fridge.',
  },
  {
    id: 'seasonal-veg',
    category: 'earth',
    name: 'Seasonal vegetables',
    aka: 'Tomatoes, carrots, green beans, beetroot, green mealies',
    image: '/images/food_fresh_carrots.jpg',
    nutrients: ['A wide range of vitamins and minerals', 'Fibre'],
    whyItMatters:
      'Different colours bring different nutrients, so a mix of vegetables gives the body a wider range than any single one.',
    practicalUse:
      'Build meals around what is cheapest this week. Add vegetables to stews, beans and soups, or roast a tray of mixed vegetables.',
    foodWisdom:
      'In-season produce is cheaper and fresher. Markets and hawkers are often cheapest late in the day. Plain frozen vegetables, without sauces, are a good minimally processed choice.',
  },
  {
    id: 'seasonal-fruit',
    category: 'earth',
    name: 'Seasonal fruits',
    aka: 'Naartjies, oranges, guavas, mangoes, bananas, marula',
    image: '/images/provision/seasonal-fruit.jpg',
    nutrients: ['Vitamin C', 'Fibre', 'Potassium'],
    whyItMatters:
      'Vitamin C contributes to normal immune function and helps the body absorb iron from plant foods eaten at the same meal.',
    practicalUse:
      'Eat whole fruit as a snack, slice it onto porridge, or add a squeeze of citrus to beans and greens.',
    foodWisdom:
      'Whole fruit is better than juice, which loses the fibre. Read the label: a "fruit drink" or "nectar" is mostly water and sugar, not 100% juice.',
    processing:
      "Whole fruit keeps its fibre. Juicing removes most of the fibre, and \"fruit drinks\" and \"nectars\" are mostly water and added sugar. Dried fruit concentrates the natural sugar into a small amount; unsweetened is best.",
  },
  {
    id: 'amadumbe',
    category: 'earth',
    name: 'Amadumbe',
    aka: 'Taro, madumbi',
    image: '/images/provision/amadumbe.jpg',
    nutrients: ['Carbohydrate for energy', 'Fibre', 'Potassium', 'Vitamin B6', 'Vitamin E'],
    whyItMatters:
      'A filling, slow-cooking starch that also provides fibre and potassium - a traditional alternative to potatoes and refined starches.',
    practicalUse:
      'Boil in their skins for 30 to 40 minutes, peel and serve like potatoes, or mash with a little salt and serve with greens.',
    foodWisdom:
      'Always cook amadumbe thoroughly: raw taro contains calcium oxalate crystals that irritate the mouth and throat. Wear gloves or oil your hands when peeling them raw.',
  },

  {
    id: "pumpkin-leaves",
    category: "earth",
    name: "Pumpkin leaves",
    aka: "Muroho wa phuri, ithanga, mphodi",
    image: "/images/provision/pumpkin-leaves.jpg",
    nutrients: ["Vitamin A (as beta-carotene)", "Vitamin C", "Folate", "Iron", "Calcium"],
    whyItMatters:
      "The young leaves of the pumpkin plant are a nourishing green in their own right, giving beta-carotene, vitamin C and folate.",
    practicalUse:
      "Pick young, tender leaves and tips. Peel the stringy skin off the stems, chop, and cook for a few minutes with onion and tomato, or with ground peanuts.",
    foodWisdom:
      "Use young leaves only; older ones are tough and hairy. Wash well. Cook them soon after picking, because they wilt quickly.",
  },
  {
    id: "blackjack",
    category: "earth",
    name: "Blackjack leaves",
    aka: "Moshit\u0161ana, umhlabangubo, knapsek\u00earel",
    image: "/images/provision/blackjack.jpg",
    nutrients: ["Vitamin A (as beta-carotene)", "Vitamin C", "Iron", "Fibre"],
    whyItMatters:
      "Blackjack is a common wild plant whose young leaves are a traditional morogo, providing vitamins and fibre for free.",
    practicalUse:
      "Pick the young top leaves before the plant flowers. Cook like spinach, alone or mixed with other greens, onion and tomato.",
    foodWisdom:
      "Only pick plants you are sure of, away from roadsides, dumping sites and sprayed fields. Wash thoroughly and cook before eating.",
  },
  {
    id: "delele",
    category: "earth",
    name: "Jew's mallow (delele)",
    aka: "Delele, guxe, ligusha",
    image: "/images/provision/delele.jpg",
    nutrients: ["Vitamin A (as beta-carotene)", "Vitamin C", "Folate", "Iron", "Calcium"],
    whyItMatters:
      "Delele leaves provide beta-carotene, vitamin C and folate. Their natural slipperiness makes a smooth, traditional relish.",
    practicalUse:
      "Chop the leaves finely and cook for 5 to 10 minutes with a little water, tomato and a pinch of bicarbonate of soda if you like it slippery. Serve with stiff porridge.",
    foodWisdom:
      "Use only the leaves and tender tips. Wash well. The slippery texture is normal and comes from the plant itself.",
  },
  {
    id: "moringa",
    category: "earth",
    name: "Moringa leaves",
    image: "/images/provision/moringa.jpg",
    nutrients: ["Vitamin A (as beta-carotene)", "Vitamin C", "Calcium", "Iron", "Protein"],
    whyItMatters:
      "Moringa leaves are unusually rich in beta-carotene, vitamin C and calcium for a leafy vegetable, and the tree grows well in warm, dry parts of the country.",
    practicalUse:
      "Strip fresh leaflets from the stems and add them to stews, soups, eggs or porridge in the last few minutes of cooking. Dried leaves can be crumbled into food.",
    foodWisdom:
      "Eat the leaves as a vegetable in normal amounts. Do not eat the roots or bark. Moringa powders and capsules are concentrated products; the guide recommends the leaves as food.",
  },
  {
    id: "purslane",
    category: "earth",
    name: "Purslane",
    aka: "Porselein, imbuya",
    image: "/images/provision/purslane.jpg",
    nutrients: ["Omega-3 fats (ALA)", "Vitamin C", "Magnesium", "Potassium"],
    whyItMatters:
      "Purslane is a common garden plant that is one of the few leafy greens providing omega-3 fats, as well as vitamin C and magnesium.",
    practicalUse:
      "Add the fleshy leaves and stems raw to salads, or cook briefly with onion, tomato and eggs.",
    foodWisdom:
      "Make sure it is purslane and not a look-alike such as spurge, whose stems ooze white milky sap. Wash well. Purslane contains oxalates, so eat it as part of a varied diet.",
  },
  {
    id: "nettle",
    category: "earth",
    name: "Stinging nettle",
    aka: "Imbati, brandnetel",
    image: "/images/provision/nettle.jpg",
    nutrients: ["Vitamin A (as beta-carotene)", "Vitamin C", "Calcium", "Iron"],
    whyItMatters:
      "Young nettle leaves are a nourishing wild green, providing beta-carotene, vitamin C, calcium and iron.",
    practicalUse:
      "Wearing gloves, pick the young tops, wash them, and simmer or blanch for a few minutes. Cooking removes the sting. Use like spinach in soups, stews and with eggs.",
    foodWisdom:
      "Always wear gloves when picking and cleaning raw nettles. Never eat them raw. Pick young plants before they flower, away from roadsides and sprayed areas.",
  },
  {
    id: "okra",
    category: "earth",
    name: "Okra",
    aka: "Delele (in some areas), bhindi",
    image: "/images/provision/okra.jpg",
    nutrients: ["Fibre", "Vitamin C", "Folate", "Vitamin K"],
    whyItMatters:
      "Okra provides fibre, including soluble fibre, as well as vitamin C and folate.",
    practicalUse:
      "Slice and cook with tomato and onion into a stew, or add to soups to thicken them naturally. Serve with mabele porridge or brown rice.",
    foodWisdom:
      "Choose small, firm, bright-green pods; large ones are woody. Cooking it quickly, or with tomato, keeps it less slimy.",
  },
  {
    id: "green-mealies",
    category: "earth",
    name: "Green mealies",
    aka: "Fresh maize on the cob, umbila",
    image: "/images/provision/green-mealies.jpg",
    nutrients: ["Carbohydrate for energy", "Fibre", "B vitamins", "Lutein"],
    whyItMatters:
      "Fresh maize on the cob is a whole grain eaten as a vegetable: it keeps the fibre and germ that refined maize meal loses.",
    practicalUse:
      "Boil or roast whole cobs in their season. Cut kernels off the cob and add them to stews, salads and fritters made with whole ingredients.",
    foodWisdom:
      "Eat them fresh, soon after buying, while they are sweet. A cob is a starchy food, so count it as part of the staple in a meal.",
    processing:
      "A fresh cob is the whole grain. Maize meal is graded by how much is sifted out: unsifted (whole) meal keeps the most bran and germ, then sifted, special and super, which is the most refined. Refined maize meal is fortified by law, which adds back some vitamins and minerals but not the fibre.",
  },
  {
    id: "beetroot",
    category: "earth",
    name: "Beetroot and beet leaves",
    image: "/images/provision/beetroot.jpg",
    nutrients: ["Folate", "Fibre", "Potassium", "Natural nitrates"],
    whyItMatters:
      "Beetroot provides folate and fibre; its leaves can be cooked like spinach and add vitamin A (as beta-carotene) and vitamin K.",
    practicalUse:
      "Boil or roast beetroot whole in its skin, then peel and slice. Grate it raw into salads. Cook the leaves and stems like spinach.",
    foodWisdom:
      "Do not cut beetroot before boiling, or the colour runs out. Pink or red urine after eating beetroot is harmless. Avoid sweetened, bottled beetroot salads with added sugar.",
  },
  {
    id: "marula",
    category: "earth",
    name: "Marula fruit",
    aka: "Morula, umganu, mufula",
    image: "/images/provision/marula.jpg",
    nutrients: ["Vitamin C", "Fibre", "Unsaturated fats (in the nuts)"],
    whyItMatters:
      "Marula fruit is very rich in vitamin C, which contributes to normal immune function. The small kernels inside the stone are nutritious nuts.",
    practicalUse:
      "Eat the ripe yellow fruit fresh in late summer, sucking the juicy flesh off the stone. Crack the dried stones to get at the kernels.",
    foodWisdom:
      "Eat ripe fruit soon after it falls; it ferments quickly. The stones are very hard: crack them carefully, ideally with a proper tool.",
  },
  {
    id: "baobab",
    category: "earth",
    name: "Baobab fruit",
    aka: "Muvhuyu, isimuku, kremetart",
    image: "/images/provision/baobab.jpg",
    nutrients: ["Vitamin C", "Fibre", "Calcium", "Potassium"],
    whyItMatters:
      "The dry, powdery pulp inside the baobab pod is very rich in vitamin C and soluble fibre.",
    practicalUse:
      "Crack the pod, remove the chalky pulp from around the seeds, and mix it into water, porridge or yoghurt.",
    foodWisdom:
      "Choose plain baobab pulp or powder with no added sugar. In Limpopo the pods can often be bought at roadside stalls in season.",
  },
  {
    id: "prickly-pear",
    category: "earth",
    name: "Prickly pear",
    aka: "Turksvy, itolofiya",
    image: "/images/provision/prickly-pear.jpg",
    nutrients: ["Vitamin C", "Fibre", "Magnesium"],
    whyItMatters:
      "Prickly pears are a common, affordable fruit in dry parts of the country, providing vitamin C, fibre and magnesium.",
    practicalUse:
      "Peel and eat the fruit fresh, chilled if possible. The seeds can be swallowed. Peeled fruit can also be blended and strained for a drink with no added sugar.",
    foodWisdom:
      "The tiny hair-like spines stick in the skin: hold the fruit with a fork or gloves, cut off both ends, slit the skin lengthwise and peel it off.",
  },
  {
    id: "guava",
    category: "earth",
    name: "Guava",
    aka: "Koejawel, ugwava",
    image: "/images/provision/guava.jpg",
    nutrients: ["Vitamin C", "Fibre", "Folate", "Potassium"],
    whyItMatters:
      "Guavas are one of the richest common sources of vitamin C: a single fruit provides more than a day's needs.",
    practicalUse:
      "Eat whole, skin and all, as a snack, or slice into porridge. Stew soft fruit gently with a pinch of cinnamon instead of buying tinned guavas in syrup.",
    foodWisdom:
      "Wash well before eating with the skin. Tinned guavas are usually packed in sugary syrup; fresh fruit is the better choice.",
  },
  {
    id: "avocado",
    category: "earth",
    name: "Avocado",
    aka: "Avokado, ipheya",
    image: "/images/provision/avocado.jpg",
    nutrients: ["Unsaturated fats", "Fibre", "Potassium", "Folate", "Vitamin E"],
    whyItMatters:
      "Avocados provide mostly unsaturated fats, along with fibre, potassium and folate.",
    practicalUse:
      "Eat on wholewheat bread instead of margarine, mash with tomato and onion, or slice into salads and onto beans.",
    foodWisdom:
      "Ripe avocados give slightly when pressed. Ripen hard ones at room temperature, then refrigerate. They are energy-rich, so a quarter to half is a typical portion.",
  },
  // --- D. Natural plant proteins, nuts and seeds ---------------------------
  {
    id: 'dried-beans',
    category: 'plant-protein',
    name: 'Dried beans',
    aka: 'Sugar beans, red speckled beans',
    image: '/images/food_dried_beans_1793344253472.jpg',
    nutrients: ['Plant protein', 'Fibre', 'Iron', 'Folate', 'Potassium'],
    whyItMatters:
      'Protein and fibre together keep you full for longer. Folate and iron contribute to normal blood formation.',
    practicalUse:
      'Soak overnight, cook a big batch and freeze portions. Stew with onion and tomato, or cook with samp or mabele.',
    foodWisdom:
      'Throw away the soaking water and boil the beans hard for at least 10 minutes: raw or undercooked beans contain a natural toxin that proper cooking destroys. Eat with tomato or citrus to absorb more iron.',
    processing:
      "Dried beans are minimally processed and the cheapest per serving. Tinned beans are cooked in the tin: still nutritious and convenient, but often salted and sometimes in a sugary sauce. Rinse tinned beans to remove some of the salt.",
  },
  {
    id: 'cowpeas',
    category: 'plant-protein',
    name: 'Cowpeas',
    aka: 'Black-eyed beans, dinawa, imbumba',
    image: '/images/provision/cowpeas.jpg',
    nutrients: ['Plant protein', 'Fibre', 'Folate', 'Iron', 'Magnesium'],
    whyItMatters:
      'An African crop that grows well in dry conditions, cowpeas give protein and folate at a low cost. The young leaves are eaten as morogo too.',
    practicalUse:
      'Soak for an hour or two (or not at all) and cook for about 45 minutes. Serve with mabele porridge and greens.',
    foodWisdom:
      'Pick out small stones before cooking, and cook until soft all the way through.',
  },
  {
    id: "jugo-beans",
    category: "plant-protein",
    name: "Jugo beans",
    aka: "Bambara groundnuts, ditloo-marapo, izindlubu, nduhu-mavhele",
    image: "/images/provision/jugo-beans.jpg",
    nutrients: ["Plant protein", "Fibre", "Iron", "Magnesium"],
    whyItMatters:
      "Jugo beans (Bambara groundnuts) are an indigenous African legume that grows in poor soil and dry conditions, giving protein, fibre and minerals.",
    practicalUse:
      "Soak overnight and boil for 1 to 2 hours until soft, then season with salt, or cook with samp or mabele. Fresh green jugo beans can be boiled in their shells.",
    foodWisdom:
      "Dried jugo beans are very hard and need a long soak and long cooking (or a pressure cooker). As with all dried legumes, cook them until completely soft.",
  },
  {
    id: 'lentils',
    category: 'plant-protein',
    name: 'Lentils',
    image: '/images/food_lentil_curry_1793344255201.jpg',
    nutrients: ['Plant protein', 'Fibre', 'Folate', 'Iron'],
    whyItMatters:
      'Lentils provide protein, fibre and folate and need no soaking, which saves time and electricity.',
    practicalUse:
      'Simmer for 20 to 25 minutes with onion, tomato and curry spices, or add a cup to mince to stretch it further.',
    foodWisdom:
      'Rinse and pick over before cooking. Eat with tomato, cabbage or citrus to help absorb the iron.',
  },
  {
    id: 'peanuts',
    category: 'plant-protein',
    name: 'Natural peanuts',
    aka: 'Grondbone, amantongomane, ditloo-marapo',
    image: '/images/provision/peanuts.jpg',
    nutrients: ['Protein', 'Unsaturated fats', 'Vitamin E', 'Niacin', 'Magnesium', 'Fibre'],
    whyItMatters:
      'Vitamin E helps protect cells from oxidative stress, and most of the fat in peanuts is unsaturated.',
    practicalUse:
      'Make your own peanut butter: roast raw peanuts in a dry pan or at 180 °C for 10 to 15 minutes, cool, then blend for 5 to 10 minutes until smooth. Nothing else is needed. Ground peanuts are also traditional with morogo.',
    foodWisdom:
      'Buy from a trusted seller, store cool and dry, and throw away any peanuts that are mouldy, shrivelled, discoloured or bitter - mould can produce harmful aflatoxins. Peanuts can cause severe allergic reactions. A handful (about 30 g) is a portion.',
    processing:
      "Natural peanut butter is just roasted, ground peanuts. Many commercial brands also add sugar, salt and hydrogenated or palm oil to stop the oil separating. If the oil rises to the top of a jar, that is a sign nothing was added; stir it back in.",
  },
  {
    id: 'sunflower-seeds',
    category: 'plant-protein',
    name: 'Sunflower seeds',
    image: '/images/provision/sunflower-seeds.jpg',
    nutrients: ['Vitamin E', 'Unsaturated fats', 'Magnesium', 'Selenium'],
    whyItMatters:
      'Sunflower seeds are one of the richest natural sources of vitamin E, which helps protect cells from oxidative stress.',
    practicalUse:
      'Toast in a dry pan for two minutes and sprinkle over porridge, salads or cooked greens.',
    foodWisdom:
      'Choose raw, unsalted seeds; salted and flavoured snack packs add a lot of salt. Keep them in an airtight jar so the oils do not go rancid. A small handful is a portion.',
  },
  {
    id: 'pumpkin-seeds',
    category: 'plant-protein',
    name: 'Pumpkin seeds',
    image: '/images/provision/pumpkin-seeds.jpg',
    nutrients: ['Magnesium', 'Zinc', 'Iron', 'Protein', 'Unsaturated fats'],
    whyItMatters:
      'Zinc contributes to normal immune function, and magnesium to normal muscle function and energy release.',
    practicalUse:
      'Save the seeds from your own pumpkin: rinse off the strings, dry them, and toast at 160 °C for 15 to 20 minutes.',
    foodWisdom:
      'They are free when you cook a pumpkin. Eat them plain or lightly salted, a small handful at a time.',
  },
];

/** "Instead of ... choose ..." - the guide's approach to processed foods. */
export const PROVISION_SWAPS: ProvisionSwap[] = [
  {
    id: 'maize-meal',
    instead: 'Ordinary commercial maize meal',
    choose: '100% wholegrain mabele (sorghum) or plain oats',
    why: 'Refined maize meal has most of the bran and germ removed. It is fortified with some vitamins and minerals, but the fibre is mostly gone.',
  },
  {
    id: 'peanut-butter',
    instead: 'Commercial peanut butter',
    choose: 'Natural peanuts, roasted and blended at home',
    why: 'Many brands add sugar, salt and extra oils. Home-made peanut butter is just peanuts. If you buy a jar, look for one whose only ingredient is peanuts.',
  },
  {
    id: 'instant-porridge',
    instead: 'Flavoured or sweetened instant porridge',
    choose: 'Plain wholegrain oats or mabele, sweetened with fruit',
    why: 'Sachets often contain added sugar, flavourants and colourants, and cost far more per serving.',
  },
  {
    id: 'processed-meat',
    instead: 'Polony, viennas and other processed meats',
    choose: 'Eggs, chicken livers or fresh chicken',
    why: 'Processed meats are usually high in salt and contain preservatives such as nitrites, as well as fillers and colourants.',
  },
  {
    id: 'stock-cubes',
    instead: 'Stock cubes and flavour sachets',
    choose: 'Onion, garlic, herbs and a home-made broth',
    why: 'Many are mostly salt and flavour enhancers. A chicken-feet or bone broth gives flavour for a few rand.',
  },
  {
    id: 'sugary-drinks',
    instead: 'Fizzy drinks and fruit drinks',
    choose: 'Water and whole fruit',
    why: 'A 500 ml fizzy drink can contain about 10 teaspoons of sugar. Whole fruit brings its own fibre.',
  },
];

export const PROCESSING_NOTE = {
  title: 'Not all processing is bad',
  body:
    'Drying, milling a whole grain, fermenting, freezing and canning in water are all forms of processing that keep most of a food\'s value. The concern is excessive refining and unnecessary additives, not processing itself.',
};

/**
 * Food processing education: what happens to food between the farm and the
 * shelf, so people understand what they are buying. Not every form of
 * processing is bad; the aim is understanding, not fear.
 */
export const PROCESSING_GUIDE = {
  title: 'How food is processed',
  intro:
    'Most food is processed in some way before we eat it. Knowing what was done to it, and what was added or taken away, helps you understand what you are buying.',
  grain: {
    title: 'The parts of a grain',
    parts: [
      { id: 'bran', name: 'Bran', body: 'Outer layer containing fibre and other nutrients.' },
      { id: 'germ', name: 'Germ', body: 'The part that can grow into a new plant; contains vitamins, minerals and natural fats.' },
      { id: 'endosperm', name: 'Endosperm', body: 'The main inner portion, consisting largely of starch and some protein.' },
    ],
    explanation:
      'A whole grain contains all three parts: the bran, germ and endosperm. Refining removes the bran and germ, leaving mainly the endosperm. This generally reduces fibre and may reduce some naturally occurring nutrients.',
  },
  /** Different processing methods have different effects on food. */
  methods: [
    { id: 'milling', name: 'Milling', body: 'Grinding grain into meal or flour. Whole-grain milling keeps the bran, germ and endosperm; refined milling sifts out the bran and germ, which lowers the fibre.', example: '100% whole-grain mabele meal compared with refined maize meal' },
    { id: 'cooking', name: 'Cooking', body: 'Heat softens food, makes starch and protein easier to digest, and makes meat, eggs and beans safe to eat. Long boiling can wash some vitamins into the water, so use the cooking water in soups and stews.', example: 'Mabele porridge, boiled beans, stewed morogo' },
    { id: 'drying', name: 'Drying', body: 'Removing water so food keeps for months without a fridge. Most of the protein, fibre and minerals stay; some vitamin C is lost.', example: 'Dried beans, mopane worms, dried morogo' },
    { id: 'fermentation', name: 'Fermentation', body: 'Friendly microbes change the food and give it a sour taste. It can make some minerals easier to absorb and helps food keep. Always cook fermented porridge until it boils.', example: 'Ting (fermented mabele porridge), amasi' },
  ],
  sections: [
    {
      id: 'whole-refined',
      title: 'Whole grains and refined grains',
      body: 'A whole grain keeps all three parts. A refined grain keeps mainly the endosperm: white rice, white flour, cake flour and super maize meal. Refining makes food paler, softer and longer-lasting, but takes away most of the fibre and much of the vitamins and minerals.',
    },
    {
      id: 'milling',
      title: 'What happens in milling and refining',
      body: 'Milling grinds the grain. Whole-grain meal keeps everything that was ground. Refining then sifts or polishes off the bran and germ. South African maize meal shows the steps: unsifted meal keeps the most, then sifted, special and super, which is the most refined.',
    },
    {
      id: 'nutrients',
      title: 'How processing changes fibre and nutrients',
      body: 'Removing bran and germ removes most of the fibre, which is not added back. By law, refined maize meal and white bread flour are fortified with some vitamins and minerals, which replaces part of what was lost. Some processing helps: cooking makes starch and protein easier to digest, fermentation (as in ting) can make minerals easier to absorb, and freezing keeps vegetables\' vitamins.',
    },
    {
      id: 'levels',
      title: 'From minimally processed to extensively processed',
      body: 'Food can be ordered by how much has been done to it. The further along, the more likely it is to have lost fibre and gained sugar, salt, fat or additives. Processing is not bad in itself; what matters is what was taken away and what was added.',
    },
    {
      id: 'added',
      title: 'What added ingredients do',
      body: 'Added sugars (sugar, glucose syrup, dextrose) add sweetness and energy without other nutrients. Maltodextrin is a starch broken down into a fine powder; it thickens and bulks up powders such as instant porridge and is digested very quickly. Flavourants and colourants make a product taste and look like more than it contains. Emulsifiers and thickeners hold mixtures together. Preservatives and extra salt make food last longer.',
    },
  ],
  levels: [
    { id: 'whole', name: 'Unprocessed or minimally processed', examples: 'Fresh vegetables and fruit, eggs, fresh meat and fish, dried beans, whole-grain mabele, plain oats, frozen vegetables' },
    { id: 'culinary', name: 'Cooking ingredients', examples: 'Oil, salt, sugar, butter: used in small amounts to cook whole foods' },
    { id: 'processed', name: 'Processed foods', examples: 'Tinned pilchards and beans, simple bread, cheese: whole foods with salt, sugar or oil added' },
    { id: 'extensive', name: 'Extensively processed products', examples: 'Instant flavoured porridge, polony, viennas, crisps, fizzy drinks: many ingredients, often with sugar, maltodextrin, flavourants, colourants and preservatives' },
  ],
  example: {
    title: 'Example: three kinds of mabele',
    rows: [
      { id: 'whole', name: '100% whole-grain mabele meal', ingredients: 'Whole-grain sorghum', note: 'The whole kernel, milled. All the fibre, B vitamins and minerals.' },
      { id: 'refined', name: 'Refined sorghum meal', ingredients: 'Sorghum meal (sifted)', note: 'Much of the bran and germ sifted out: paler, less fibre and fewer minerals.' },
      { id: 'instant', name: 'Instant flavoured sorghum porridge', ingredients: 'Sorghum flour, sugar, maltodextrin, flavourant, salt, colourant', note: 'Pre-cooked and dried, with sugar and other ingredients added. Quick, but more expensive per serving and less nourishing.' },
    ],
  },
};

/** Cooking safely: internal temperatures and the basic rules. */
export const COOK_SAFELY = {
  title: 'Cook safely',
  intro:
    'Cooking time and colour are not reliable signs that food is safe. A simple food thermometer pushed into the thickest part is. These are the minimum internal temperatures.',
  temps: [
    { id: 'poultry', food: 'Chicken, including livers, gizzards, hearts and feet', temp: '75 °C' },
    { id: 'mince', food: 'Mince, sausages and meatballs (beef, mutton, goat, venison)', temp: '71 °C' },
    { id: 'offal', food: 'Beef or ox liver, kidney and heart', temp: '71 °C' },
    { id: 'whole-cuts', food: 'Whole cuts of beef, mutton, goat and venison (then rest 3 minutes)', temp: '63 °C' },
    { id: 'fish', food: 'Fish (the flesh turns opaque and flakes easily)', temp: '63 °C' },
    { id: 'eggs', food: 'Egg dishes (white and yolk firm)', temp: '71 °C' },
    { id: 'leftovers', food: 'Reheated leftovers, stews and mogodu (steaming hot all through)', temp: '75 °C' },
  ],
  rules: [
    { id: 'clean', title: 'Keep clean', body: 'Wash your hands, boards and knives with soap and hot water before and after handling raw meat, chicken or fish.' },
    { id: 'separate', title: 'Keep raw and cooked apart', body: 'Use a separate board for raw meat, and do not rinse raw chicken: splashes spread germs.' },
    { id: 'cook', title: 'Cook thoroughly', body: 'Cook to the temperatures above. Boil dried beans hard for 10 minutes. Always cook fermented porridge until it boils.' },
    { id: 'chill', title: 'Cool quickly', body: 'Refrigerate leftovers within 2 hours (rice within 1 hour), and eat them within 2 days.' },
    { id: 'water', title: 'Use safe water', body: 'Use safe, clean water for cooking, washing vegetables and fermenting.' },
  ],
};

export const LABEL_GUIDE = {
  title: 'Learn to read the label',
  intro:
    'The front of the pack is marketing. The ingredients list and the nutrition table on the back tell you what is really inside.',
  tips: [
    {
      id: 'order',
      title: 'Ingredients are listed from most to least',
      body: 'Ingredients are generally listed from the ingredient used in the greatest amount to the ingredient used in the smallest amount. Pay attention to the ingredients listed first, as they make up a larger proportion of the product. Consider the full ingredient list and nutritional information when assessing a product.',
    },
    {
      id: 'sugar',
      title: 'Sugar has many names',
      body: 'Sucrose, glucose, glucose syrup, fructose, dextrose, invert sugar, molasses, honey and fruit juice concentrate are all added sugars.',
    },
    {
      id: 'maltodextrin',
      title: 'Maltodextrin',
      body: 'Maltodextrin is a carbohydrate made from starch. It is used in some processed foods to provide bulk, improve texture or act as a thickener. It is rapidly digested and can affect blood glucose levels.',
    },
    {
      id: 'additives',
      title: 'Spot the additives',
      body: 'Food additives have different purposes, including colouring and preservation. Their presence does not automatically mean a product is harmful.',
    },
    {
      id: 'per100',
      title: 'Compare using the "per 100 g" column',
      body: 'Use the "per 100 g" column to compare products. Labels may show sodium, salt or both: they are different measurements. Salt (in grams) is about 2.5 times the sodium (in grams).',
    },
    {
      id: 'short',
      title: 'A short list of words you know',
      body: 'A product with a few recognisable ingredients is usually less processed than one with a long list of chemical names.',
    },
    {
      id: 'claims',
      title: 'Look past the claims',
      body: 'Words such as "natural", "farm-style", "lite" or "healthy" on the front do not tell you what is inside. Check the back.',
    },
  ],
  /** Shown under "Spot the additives". */
  additives: [
    { code: 'E102', name: 'Tartrazine', body: 'Yellow food colouring.' },
    { code: 'E211', name: 'Sodium benzoate', body: 'Preservative used to prevent the growth of certain microorganisms.' },
    { code: 'E250', name: 'Sodium nitrite', body: 'Preservative used in certain cured meat products.' },
  ],
  /**
   * Per 100 g of food, from the UK Food Standards Agency / Department of Health
   * front-of-pack labelling guidance (2016). Sodium is the salt figure divided
   * by 2.5. Awaiting confirmation by a registered dietitian.
   */
  thresholds: [
    { id: 'sugar', nutrient: 'Total sugars', high: 'more than 22.5 g', low: '5 g or less' },
    { id: 'salt', nutrient: 'Salt', high: 'more than 1.5 g', low: '0.3 g or less' },
    { id: 'sodium', nutrient: 'Sodium', high: 'more than 600 mg (0.6 g)', low: '120 mg (0.12 g) or less' },
  ],
  thresholdSource:
    'Source: UK Food Standards Agency and Department of Health, Guide to creating a front of pack nutrition label (2016). A guide, not a rule; awaiting confirmation by a registered dietitian.',
};

/** Simple meals for "What can I make with what I have?" */
export const PROVISION_MEALS: ProvisionMeal[] = [
  {
    id: 'livers-mabele',
    name: 'Chicken livers in tomato with mabele porridge',
    time: '30 minutes',
    needs: [['chicken-livers'], ['mabele', 'oats', 'brown-rice']],
    extras: ['spinach', 'morogo'],
    basics: 'Onion, tomato, oil, salt, curry or chilli',
    steps: [
      'Start the porridge or rice first.',
      'Fry a chopped onion until soft, add the livers and cook for 5 to 7 minutes.',
      'Add a grated tomato and the spice and simmer for 5 minutes. Stir in any greens at the end.',
    ],
  },
  {
    id: 'mogodu-mabele',
    name: 'Mogodu with mabele porridge and greens',
    time: '3 hours (mostly simmering)',
    needs: [['mogodu'], ['mabele']],
    extras: ['morogo', 'spinach', 'pumpkin-leaves', 'blackjack', 'delele', 'nettle'],
    basics: 'Onion, salt, bay leaf',
    steps: [
      'Simmer the cleaned mogodu with onion, salt and a bay leaf for 2 to 3 hours until soft.',
      'Cook stiff mabele porridge.',
      'Cook the greens for a few minutes and serve everything together.',
    ],
  },
  {
    id: 'morogo-peanuts',
    name: 'Morogo with ground peanuts',
    time: '25 minutes',
    needs: [['morogo', 'spinach', 'pumpkin-leaves', 'blackjack', 'delele', 'nettle'], ['peanuts']],
    extras: ['mabele'],
    basics: 'Onion, salt',
    steps: [
      'Roast the peanuts in a dry pan and grind or crush them.',
      'Cook the chopped greens with onion and a splash of water for 5 minutes.',
      'Stir in the ground peanuts and simmer for 5 more minutes. Serve with mabele porridge.',
    ],
  },
  {
    id: 'bean-cabbage-rice',
    name: 'Bean and cabbage stew with brown rice',
    time: '1 hour 15 minutes (after soaking)',
    needs: [['dried-beans', 'cowpeas'], ['cabbage'], ['brown-rice', 'other-grains']],
    extras: ['seasonal-veg'],
    basics: 'Onion, tomato, oil, salt',
    steps: [
      'Boil the soaked beans hard for 10 minutes, then simmer until soft.',
      'Cook the rice while the beans simmer.',
      'Fry onion and tomato, add shredded cabbage and the beans, and simmer for 10 minutes.',
    ],
  },
  {
    id: 'lentil-butternut',
    name: 'Lentil and butternut curry',
    time: '35 minutes',
    needs: [['lentils'], ['pumpkin-butternut', 'sweet-potatoes']],
    extras: ['brown-rice', 'spinach'],
    basics: 'Onion, garlic, tomato, curry powder, salt',
    steps: [
      'Fry onion, garlic and curry powder for a minute.',
      'Add rinsed lentils, cubed butternut, a grated tomato and water to cover.',
      'Simmer for 20 to 25 minutes until both are soft. Serve with brown rice.',
    ],
  },
  {
    id: 'cowpeas-mabele',
    name: 'Cowpeas with mabele and greens',
    time: '1 hour',
    needs: [['cowpeas', 'jugo-beans'], ['mabele']],
    extras: ['spinach', 'morogo'],
    basics: 'Onion, tomato, salt',
    steps: [
      'Simmer the cowpeas for about 45 minutes until soft.',
      'Fry onion and tomato and stir in the cowpeas.',
      'Serve with mabele porridge and cooked greens.',
    ],
  },
  {
    id: 'egg-greens',
    name: 'Eggs scrambled with spinach or morogo',
    time: '15 minutes',
    needs: [['eggs'], ['morogo', 'spinach', 'pumpkin-leaves', 'blackjack', 'delele', 'nettle', 'moringa', 'purslane']],
    extras: ['sweet-potatoes', 'amadumbe'],
    basics: 'Onion, oil, salt',
    steps: [
      'Fry a little onion and the chopped greens until wilted.',
      'Add beaten eggs and stir gently until just set.',
      'Serve with boiled sweet potato or amadumbe.',
    ],
  },
  {
    id: 'oats-fruit-seeds',
    name: 'Oats porridge with fruit and seeds',
    time: '10 minutes',
    needs: [['oats', 'mabele'], ['seasonal-fruit', 'guava', 'marula', 'baobab', 'prickly-pear']],
    extras: ['sunflower-seeds', 'pumpkin-seeds', 'peanuts'],
    basics: 'Water or milk, a pinch of salt or cinnamon',
    steps: [
      'Simmer the oats in water or milk for 5 minutes, stirring.',
      'Top with sliced fruit and a spoon of toasted seeds or crushed peanuts.',
    ],
  },
  {
    id: 'chicken-veg-stew',
    name: 'Chicken and vegetable stew',
    time: '1 hour',
    needs: [['fresh-chicken'], ['seasonal-veg', 'pumpkin-butternut', 'cabbage', 'okra', 'green-mealies', 'beetroot']],
    extras: ['sweet-potatoes', 'brown-rice', 'mabele'],
    basics: 'Onion, garlic, tomato, salt, herbs',
    steps: [
      'Brown the chicken pieces with onion and garlic.',
      'Add chopped vegetables, a grated tomato and water to half cover.',
      'Simmer gently for 40 minutes until the chicken is cooked through.',
    ],
  },
  {
    id: 'gizzard-heart-stew',
    name: 'Gizzard and heart stew with brown rice',
    time: '1 hour 15 minutes',
    needs: [['chicken-gizzards', 'chicken-hearts'], ['brown-rice', 'mabele', 'other-grains']],
    extras: ['seasonal-veg'],
    basics: 'Onion, tomato, green pepper, salt',
    steps: [
      'Simmer cleaned gizzards for about an hour until tender (hearts need only 15 minutes).',
      'Fry onion, pepper and tomato and add the cooked meat.',
      'Simmer for 10 minutes and serve with the grain.',
    ],
  },
  {
    id: 'feet-broth',
    name: 'Chicken feet and vegetable soup',
    time: '2 hours (mostly simmering)',
    needs: [['chicken-feet', 'beef-bones'], ['seasonal-veg', 'cabbage', 'pumpkin-butternut']],
    extras: ['dried-beans', 'lentils', 'other-grains'],
    basics: 'Onion, bay leaf, salt',
    steps: [
      'Clean the feet and simmer with onion and a bay leaf for 1 to 2 hours.',
      'Add chopped vegetables, and lentils or barley if you have them.',
      'Simmer until everything is soft and season to taste.',
    ],
  },
  {
    id: 'liver-onions',
    name: 'Liver and onions with sweet potato',
    time: '35 minutes',
    needs: [['beef-liver', 'chicken-livers'], ['sweet-potatoes', 'amadumbe', 'pumpkin-butternut']],
    extras: ['cabbage'],
    basics: 'Plenty of onions, oil, salt, pepper',
    steps: [
      'Boil the sweet potatoes in their skins.',
      'Fry sliced onions slowly until golden and set aside.',
      'Fry thin slices of liver quickly in the hot pan, return the onions and serve.',
    ],
  },
  {
    id: 'kidney-stew',
    name: 'Kidney stew with brown rice',
    time: '1 hour',
    needs: [['beef-kidney'], ['brown-rice', 'mabele', 'other-grains']],
    extras: ['seasonal-veg'],
    basics: 'Onion, tomato, salt',
    steps: [
      'Trim the kidney, cut it small and soak in salted water for 30 minutes.',
      'Fry onion, add the drained kidney and tomato and stew gently for 30 minutes.',
      'Serve with the grain and any vegetables.',
    ],
  },
  {
    id: 'fish-pumpkin',
    name: 'Baked fish with pumpkin and greens',
    time: '45 minutes',
    needs: [['fresh-fish'], ['pumpkin-butternut', 'sweet-potatoes']],
    extras: ['spinach', 'cabbage'],
    basics: 'Onion, tomato, lemon, oil, salt',
    steps: [
      'Roast the pumpkin in chunks at 200 °C for 25 minutes.',
      'Lay the fish on sliced onion and tomato, add lemon and bake for 15 to 20 minutes.',
      'Serve with quickly cooked greens.',
    ],
  },
  {
    id: 'amadumbe-eggs',
    name: 'Amadumbe with eggs and cabbage',
    time: '45 minutes',
    needs: [['amadumbe', 'sweet-potatoes'], ['eggs']],
    extras: ['cabbage', 'spinach'],
    basics: 'Salt, oil, onion',
    steps: [
      'Boil the amadumbe in their skins for 30 to 40 minutes, then peel.',
      'Boil or scramble the eggs.',
      'Steam-fry shredded cabbage with onion and serve together.',
    ],
  },
  {
    id: 'peanut-butter',
    name: 'Home-made peanut butter',
    time: '25 minutes',
    needs: [['peanuts']],
    extras: [],
    basics: 'A blender (salt is optional)',
    steps: [
      'Roast the raw peanuts at 180 °C for 10 to 15 minutes and let them cool.',
      'Blend for 5 to 10 minutes, scraping down the sides, until smooth.',
      'Keep in a clean, closed jar in the fridge and use within a month.',
    ],
  },
  {
    id: 'pumpkin-seeds',
    name: 'Cinnamon pumpkin with toasted seeds',
    time: '30 minutes',
    needs: [['pumpkin-butternut'], ['pumpkin-seeds', 'sunflower-seeds']],
    extras: [],
    basics: 'Cinnamon, a pinch of salt',
    steps: [
      'Boil or steam the pumpkin until soft and mash with a pinch of cinnamon.',
      'Toast the seeds in a dry pan and scatter them on top.',
    ],
  },
  {
    id: 'grain-bean-bowl',
    name: 'Whole-grain and bean bowl',
    time: '40 minutes (with cooked beans)',
    needs: [['other-grains', 'brown-rice'], ['dried-beans', 'cowpeas', 'lentils']],
    extras: ['seasonal-veg', 'cabbage', 'sunflower-seeds'],
    basics: 'Onion, tomato, lemon, oil, salt',
    steps: [
      'Cook the crushed wheat or rice.',
      'Mix with cooked beans or lentils, chopped tomato and onion, and raw shredded cabbage.',
      'Dress with lemon juice, a little oil and salt, and top with seeds.',
    ],
  },
  {
    id: "beef-veg-stew",
    name: "Beef and vegetable stew",
    time: "2 hours (mostly simmering)",
    needs: [["fresh-beef", "goat-meat", "venison"], ["seasonal-veg", "pumpkin-butternut", "cabbage", "sweet-potatoes"]],
    extras: ["mabele", "brown-rice", "beef-bones"],
    basics: "Onion, garlic, tomato, salt, bay leaf",
    steps: [
      "Brown the meat in a little oil with onion and garlic.",
      "Add tomato, a bay leaf and water or bone broth to cover, and simmer gently for 1 to 1 1/2 hours.",
      "Add chopped vegetables for the last 30 minutes and season to taste.",
    ],
  },
  {
    id: "mutton-cabbage",
    name: "Mutton and cabbage stew",
    time: "1 hour 45 minutes",
    needs: [["mutton"], ["cabbage", "pumpkin-leaves", "spinach"]],
    extras: ["sweet-potatoes", "seasonal-veg"],
    basics: "Onion, salt, pepper",
    steps: [
      "Brown the mutton pieces with onion and simmer, covered, for about an hour until tender.",
      "Spoon off the fat, add shredded cabbage and any vegetables, and cook for 20 minutes more.",
      "Season and serve with sweet potato or porridge.",
    ],
  },
  {
    id: "goat-curry",
    name: "Goat curry with mabele",
    time: "2 hours",
    needs: [["goat-meat", "mutton"], ["mabele", "brown-rice"]],
    extras: ["okra", "seasonal-veg"],
    basics: "Onion, garlic, tomato, curry powder, salt",
    steps: [
      "Fry onion, garlic and curry powder, add the meat and brown it.",
      "Add tomato and water and simmer gently for 1 1/2 hours, adding okra or vegetables near the end.",
      "Serve with mabele porridge or brown rice.",
    ],
  },
  {
    id: "mopane-tomato",
    name: "Mopane worms in tomato with pap or mabele",
    time: "1 hour",
    needs: [["mopane-worms"], ["mabele", "green-mealies", "brown-rice"]],
    extras: ["delele", "morogo", "blackjack"],
    basics: "Onion, tomato, oil, chilli, salt",
    steps: [
      "Soak the dried worms for 30 minutes, then boil for 20 minutes and drain.",
      "Fry onion and chilli, add the worms and fry until crisp at the edges.",
      "Add grated tomato, simmer for 10 minutes and serve with porridge and greens.",
    ],
  },
  {
    id: "heart-greens",
    name: "Ox heart stew with greens",
    time: "1 hour 30 minutes",
    needs: [["ox-heart", "chicken-hearts"], ["pumpkin-leaves", "blackjack", "spinach", "morogo", "moringa"]],
    extras: ["mabele", "brown-rice"],
    basics: "Onion, tomato, salt",
    steps: [
      "Trim and cube the heart, brown with onion, add tomato and water and simmer for about an hour.",
      "Add the chopped greens for the last 10 minutes.",
      "Serve with mabele porridge or brown rice.",
    ],
  },
  {
    id: "jugo-beans-greens",
    name: "Jugo beans with greens",
    time: "2 hours (after soaking)",
    needs: [["jugo-beans"], ["pumpkin-leaves", "delele", "morogo", "spinach", "blackjack"]],
    extras: ["mabele", "peanuts"],
    basics: "Onion, salt",
    steps: [
      "Boil the soaked jugo beans for 1 to 2 hours until soft, then drain and salt.",
      "Cook the greens with onion for a few minutes.",
      "Serve the beans and greens together, with porridge if you like.",
    ],
  },
  {
    id: "okra-tomato",
    name: "Okra and tomato stew",
    time: "30 minutes",
    needs: [["okra", "delele"], ["mabele", "brown-rice", "green-mealies"]],
    extras: ["fresh-fish", "eggs", "mopane-worms"],
    basics: "Onion, tomato, oil, salt",
    steps: [
      "Fry onion, add sliced okra and cook for 5 minutes.",
      "Add chopped tomato and a splash of water and simmer for 15 minutes.",
      "Serve with porridge or rice.",
    ],
  },
  {
    id: "bone-broth-soup",
    name: "Bone broth vegetable soup",
    time: "4 hours (mostly simmering)",
    needs: [["beef-bones", "chicken-feet"], ["seasonal-veg", "beetroot", "cabbage", "pumpkin-butternut", "green-mealies"]],
    extras: ["lentils", "dried-beans", "jugo-beans", "other-grains"],
    basics: "Onion, bay leaf, salt",
    steps: [
      "Simmer the bones with onion and a bay leaf for 3 hours, skimming the foam.",
      "Lift out the bones, add chopped vegetables and any lentils or barley.",
      "Simmer until soft and season to taste.",
    ],
  },
  {
    id: "greens-salad",
    name: "Fresh garden salad with purslane and avocado",
    time: "10 minutes",
    needs: [["purslane", "beetroot", "cabbage"], ["avocado"]],
    extras: ["sunflower-seeds", "pumpkin-seeds", "eggs"],
    basics: "Lemon juice, a little oil, salt",
    steps: [
      "Wash and chop the purslane or cabbage, and grate raw beetroot if you have it.",
      "Add sliced avocado and dress with lemon juice, oil and salt.",
      "Top with toasted seeds or a boiled egg.",
    ],
  },
];

export interface MealMatch {
  meal: ProvisionMeal;
  /** Groups not yet satisfied - each lists the foods that would satisfy it. */
  missing: string[][];
  /** Extras the person has. */
  extrasHave: string[];
}

/**
 * Ranks meals against the foods someone has at home: meals they can make now
 * first (more extras first), then meals missing only one ingredient.
 */
export function matchMeals(have: Set<string>): { ready: MealMatch[]; almost: MealMatch[] } {
  const ready: MealMatch[] = [];
  const almost: MealMatch[] = [];
  if (have.size === 0) return { ready, almost };
  for (const meal of PROVISION_MEALS) {
    const missing = meal.needs.filter((group) => !group.some((id) => have.has(id)));
    const usesSomething = meal.needs.some((group) => group.some((id) => have.has(id)));
    const extrasHave = meal.extras.filter((id) => have.has(id));
    const match = { meal, missing, extrasHave };
    if (missing.length === 0) ready.push(match);
    else if (missing.length === 1 && usesSomething) almost.push(match);
  }
  ready.sort((a, b) => b.extrasHave.length - a.extrasHave.length);
  return { ready, almost };
}

export const provisionFoodById = (id: string) => PROVISION_FOODS.find((f) => f.id === id);

/** Photo credits for images/provision (Wikimedia Commons). Shown on each card. */
export const PROVISION_PHOTO_CREDITS: Record<string, { by: string; license: string; url: string }> = {
  "amadumbe": { by: "Wikimedia Commons contributor", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Taro_corms_2.jpg" },
  "avocado": { by: "HaJunkiyada", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Liat_Portal_for_Foodie_Disorder_-_Avocado_halves.jpg" },
  "baobab": { by: "T.K. Naliaka", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Baobab_fruit,_mature,_split_detail_with_dry_pulp_-_Adansonia_digitata.jpg" },
  "beef-bones": { by: "No machine-readable author provided. Rainer Zenz", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Markknochen-1.jpg" },
  "beef-kidney": { by: "Kagor", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:BeefKidney-nyrky.jpg" },
  "beef-liver": { by: "Javier Lastras", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Raw_veal_liver,_2010.jpg" },
  "beetroot": { by: "W.carter", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Beetroots_in_a_basket.jpg" },
  "blackjack": { by: "Alpsdake", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Bidens_pilosa_var._pilosa_leaves.JPG" },
  "chicken-feet": { by: "ไทย", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Chicken_feet_2.jpg" },
  "chicken-gizzards": { by: "Harald the Bard", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Chicken_gizzards.jpg" },
  "chicken-hearts": { by: "Fumikas Sagisavas", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Chicken_hearts.jpg" },
  "chicken-livers": { by: "Poupou l'quourouce", license: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Preparing_Chicken_Liver_01.JPG" },
  "cowpeas": { by: "Sanjay ach at English Wikipedia", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Black-eyed-pea.jpg" },
  "delele": { by: "Forest and Kim Starr", license: "CC BY 3.0 us", url: "https://commons.wikimedia.org/wiki/File:Starr-130221-1611-Corchorus_olitorius-leaves-Waihee-Maui_(25112637261).jpg" },
  "fresh-beef": { by: "Jen Arrr", license: "CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:Raw_Meat_(6737753521).jpg" },
  "fresh-chicken": { by: "Nesnad", license: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Whole_raw_chicken_-_Japan_Dec_22_2019.jpeg" },
  "fresh-fish": { by: "Thomas Quine", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Fresh_fish_in_market_(27002392530).jpg" },
  "goat-meat": { by: "Wilhelmmarvel", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Local_Goat_Meat_Beef.jpg" },
  "green-mealies": { by: "HaJunkiyada", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Liat_Portal_for_Foodie_Disorder_-_Fresh_Corn_on_the_Cob.jpg" },
  "guava": { by: "Rodrigo.Argenton", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Goiaba_vermelha.jpg" },
  "jugo-beans": { by: "Crop Trust", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Freshly_collected_Bambara_groundnut_accessions_in_Tanzania.jpg" },
  "mabele": { by: "Salil Kumar Mukherjee", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:A_plate_of_sorghum_grain.jpg" },
  "marula": { by: "Paulina on earth", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Marula_fruit_on_the_tree.jpg" },
  "mogodu": { by: "Fumikas Sagisavas", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Water-soaked_beef_tripes.jpg" },
  "mopane-worms": { by: "Shark2025", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Mopane_worm_(Madora).jpg" },
  "moringa": { by: "Navaneethpp", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Moringa_leaves_with_dew_drops_in_morning_light.jpg" },
  "morogo": { by: "Senator BNB", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Vegetables_amaranth.jpg" },
  "mutton": { by: "Photo by User:Salimfadhley", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Raw_lamb_cutlets_with_shredded_ginger_and_rosemary.jpg" },
  "nettle": { by: "GlacierNPS", license: "Public domain", url: "https://commons.wikimedia.org/wiki/File:Stinging_Nettle_(Urtica_dioica)_(48490298857).jpg" },
  "okra": { by: "Bill Tarpenning", license: "Public domain", url: "https://commons.wikimedia.org/wiki/File:Bucket_of_raw_okra_pods.jpg" },
  "other-grains": { by: "Sznu", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Pearl_millet_grain.jpg" },
  "ox-heart": { by: "donza", license: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Beef_heart_1.jpg" },
  "peanuts": { by: "Undeka 11", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Raw_peanuts_with_skin_on_white_plate.jpg" },
  "prickly-pear": { by: "Tomás Castelazo", license: "CC BY-SA 2.5", url: "https://commons.wikimedia.org/wiki/File:Prickly_pears.jpg" },
  "pumpkin-leaves": { by: "Yganyana", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Pumpkin_leaves,_a_favorite_local_vegetable.jpg" },
  "pumpkin-seeds": { by: "Daniel Schwen", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Pumpkin_Seeds_macro_1.jpg" },
  "purslane": { by: "Didier Descouens", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Portulaca_oleracea_MHNT.jpg" },
  "seasonal-fruit": { by: "Dinkum", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Au_march%C3%A9_-_Mandarines.JPG" },
  "sunflower-seeds": { by: "Benjamint444", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Sunflower_seed_whole_and_kernel.jpg" },
  "venison": { by: "Gloria Cabada-Leman", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Raw_venison_shoulder_meat,_2012.jpg" },
};
