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
    blurb: 'Fresh meat, organ meats, eggs and fish - often the most affordable sources of iron, zinc and vitamin B12.',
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
    blurb: 'Leafy greens, roots and seasonal produce - colour, fibre and vitamins at market prices.',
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
      'Cook until no longer pink inside. Liver is so rich in vitamin A that a portion of about 100 g once a week is plenty. Pregnant women should avoid liver, or ask their clinic first, because too much vitamin A can harm an unborn baby.',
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
      'Overcooking makes liver tough - cook it until just done. As with chicken liver, about 100 g a week is plenty, and pregnant women should avoid it or ask their clinic first.',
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
      'Fibre contributes to normal digestion and keeps you full for longer. Magnesium contributes to normal muscle function and energy release. Sorghum is naturally gluten-free.',
    practicalUse:
      'Cook as soft porridge for breakfast or stiff porridge with stews. For ting, mix the meal with water and leave it overnight to ferment before cooking.',
    foodWisdom:
      'Read the ingredients: choose a meal whose only ingredient is whole sorghum. Instant or flavoured sorghum porridges may contain added sugar, maltodextrin and flavourants.',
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

export const LABEL_GUIDE = {
  title: 'Learn to read the label',
  intro:
    'The front of the pack is marketing. The ingredients list and the nutrition table on the back tell you what is really inside.',
  tips: [
    {
      id: 'order',
      title: 'Ingredients are listed from most to least',
      body: 'The first three ingredients make up most of the product. If sugar or a refined flour is among them, it is a main ingredient.',
    },
    {
      id: 'sugar',
      title: 'Sugar has many names',
      body: 'Sucrose, glucose, glucose syrup, fructose, dextrose, maltodextrin, invert sugar, molasses, honey and fruit juice concentrate are all added sugars.',
    },
    {
      id: 'additives',
      title: 'Spot the additives',
      body: 'Colourants (such as tartrazine, E102), flavourings ("flavourant", "nature-identical"), preservatives (such as sodium benzoate, E211, or sodium nitrite, E250) and flavour enhancers (MSG, E621) are signs of a more processed food.',
    },
    {
      id: 'per100',
      title: 'Compare using the "per 100 g" column',
      body: 'As a rule of thumb, more than 22.5 g of sugar per 100 g is high and 5 g or less is low. More than 600 mg of sodium per 100 g is high and 120 mg or less is low.',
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
    extras: ['morogo', 'spinach'],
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
    needs: [['morogo', 'spinach'], ['peanuts']],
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
    needs: [['cowpeas'], ['mabele']],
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
    needs: [['eggs'], ['spinach', 'morogo']],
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
    needs: [['oats', 'mabele'], ['seasonal-fruit']],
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
    needs: [['fresh-chicken'], ['seasonal-veg', 'pumpkin-butternut', 'cabbage']],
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
    needs: [['chicken-feet'], ['seasonal-veg', 'cabbage', 'pumpkin-butternut']],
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
  "beef-kidney": { by: "Kagor", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:BeefKidney-nyrky.jpg" },
  "beef-liver": { by: "Javier Lastras", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Raw_veal_liver,_2010.jpg" },
  "chicken-feet": { by: "ไทย", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Chicken_feet_2.jpg" },
  "chicken-gizzards": { by: "Harald the Bard", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Chicken_gizzards.jpg" },
  "chicken-hearts": { by: "Fumikas Sagisavas", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Chicken_hearts.jpg" },
  "chicken-livers": { by: "Poupou l'quourouce", license: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Preparing_Chicken_Liver_01.JPG" },
  "cowpeas": { by: "Sanjay ach at English Wikipedia", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Black-eyed-pea.jpg" },
  "fresh-chicken": { by: "Nesnad", license: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Whole_raw_chicken_-_Japan_Dec_22_2019.jpeg" },
  "fresh-fish": { by: "Thomas Quine", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Fresh_fish_in_market_(27002392530).jpg" },
  "mabele": { by: "Salil Kumar Mukherjee", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:A_plate_of_sorghum_grain.jpg" },
  "mogodu": { by: "Fumikas Sagisavas", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Water-soaked_beef_tripes.jpg" },
  "morogo": { by: "Senator BNB", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Vegetables_amaranth.jpg" },
  "other-grains": { by: "Sznu", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Pearl_millet_grain.jpg" },
  "peanuts": { by: "Undeka 11", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Raw_peanuts_with_skin_on_white_plate.jpg" },
  "pumpkin-seeds": { by: "Daniel Schwen", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Pumpkin_Seeds_macro_1.jpg" },
  "seasonal-fruit": { by: "Dinkum", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Au_march%C3%A9_-_Mandarines.JPG" },
  "sunflower-seeds": { by: "Benjamint444", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Sunflower_seed_whole_and_kernel.jpg" },
};
