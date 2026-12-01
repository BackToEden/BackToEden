import { table, note, control } from '../lib.mjs';

const R = (id) => `<span class="req">${id}</span>`;
const reqs = (rows) =>
  table(['ID', 'Requirement', 'Priority'], rows.map(([id, text, p = 'Must']) => [R(id), text, `<span class="tag${p === 'Must' ? ' must' : ''}">${p}</span>`]), {
    widths: ['13%', '73%', '14%'],
  });

export default {
  slug: '01-Functional-Specification',
  number: 'BTE-DOC-01',
  title: 'Functional Specification',
  subtitle: 'What Back To Eden does, who it is for, and the rules it follows',
  audience: 'Client, product owner, project manager, testers, developers',
  sections: [
    {
      title: 'Introduction',
      html: `
<h3>1.1 Purpose</h3>
<p>This document describes the functions of Back To Eden as built: what each part of the product does, who can use it, and the business rules behind it. It is the reference against which the client accepts the product and against which testers write test cases. How the product is built is covered in the Technical Architecture (BTE-DOC-02); the data it stores is in the Data Model and ERDs (BTE-DOC-03).</p>
<h3>1.2 Product summary</h3>
<p>Back To Eden helps South African households eat well on a small budget. A person sets a weekly food budget, sees which affordable local foods give the most nourishment for the money, follows costed recipes, builds a shopping list that syncs to their phone in the shop, shares recipes with a moderated community, and can track intermittent fasting with safety guidance. The Natural Food Provision Guide teaches people to recognise natural, minimally processed foods and what they provide, under the message "Know what you eat before you eat it". Members can pay for a monthly Premium membership through PayFast. The interface is available in all eleven written official languages of South Africa.</p>
<h3>1.3 Delivery channels</h3>
${table(['Channel', 'What it offers'], [
  ['Web app (any modern browser, desktop or phone)', 'The full product: budget planner, ingredient shelf, Natural Food Provision Guide, recipes, leftover assistant, grocery list, Community Kitchen, Fasting Journey, Premium membership, account and privacy, moderation. It can be installed on a phone\'s home screen as a progressive web app (section 1.5).'],
  ['Phone app (Android and iOS, built with Expo)', 'The Community Kitchen feed, the Natural Food Provision Guide, the Fasting Journey timer and the account (sign-in, language, Premium status, account deletion). Planning features and buying Premium stay on the web.'],
], { widths: ['32%', '68%'] })}
<h3>1.4 Installable web app (progressive web app)</h3>
${table(['ID', 'Requirement'], [
  ['FR-PWA-01', 'The web app can be installed from the browser, without an app store: on Android, Chrome, Edge and Samsung Internet through an <strong>Install app</strong> button at the bottom of the menu; on iPhone and iPad through Safari\'s Share, then Add to Home Screen, which the same button explains. The button is hidden once the app is installed, and when the browser cannot install it.'],
  ['FR-PWA-02', 'An installed app opens full screen with the Back To Eden name, icon and colours.'],
  ['FR-PWA-03', 'The app opens without a connection. Built-in content (the Natural Food Provision Guide, Ingredient Shelf, recipes and budget planner) works offline, as do food photos already viewed. Features that need the server say "You are offline. This needs an internet connection, so try again when you are connected." in the chosen language.'],
  ['FR-PWA-04', 'Personal data from the server (accounts, posts, budgets, fasts) is never stored in the offline cache.'],
  ['FR-PWA-05', 'When a new release is deployed, the app shows "A new version of Back To Eden is ready" with <strong>Refresh</strong> and <strong>Later</strong>. Nothing changes until the person taps Refresh, so nothing they are typing is lost. Nobody needs to reinstall.'],
  ['FR-PWA-06', 'Installation needs the site to be served over HTTPS.'],
], { widths: ['16%', '84%'] })}
<h3>1.5 Definitions</h3>
${table(['Term', 'Meaning'], [
  ['Guest', 'Someone using the web app without signing in.'],
  ['Member', 'Someone signed in with an account.'],
  ['Premium member', 'A member with a paid (or complimentary) Premium membership that is currently running.'],
  ['PayFast', 'The South African payment provider that takes Premium payments. Members pay on PayFast\'s own page.'],
  ['Moderator', 'A member whose email address is listed by the server operator as an administrator (ADMIN_EMAILS). Moderators review posts and reports.'],
  ['Server operator', 'Whoever runs the server: sets moderator passwords, configuration and backups.'],
  ['Post', 'A recipe shared to the Community Kitchen.'],
  ['Food card', 'One food in the Natural Food Provision Guide, with its nutritional benefits, why it matters, practical use and food wisdom.'],
  ['Sync code', 'A short code that links devices to the same grocery list.'],
  ['Fast', 'One fasting session, from start to end, with a target length.'],
  ['ZAR', 'South African rand. All prices are stored in rand and converted for display.'],
], { widths: ['22%', '78%'] })}`,
    },
    {
      title: 'Users and roles',
      html: `
<p>There are four roles. Permissions are enforced on the server; hiding a button in the interface is presentation, not protection.</p>
${table(['Capability', 'Guest', 'Member', 'Moderator'], [
  ['Budget planner, ingredient shelf, built-in recipes', 'Yes', 'Yes', 'Yes'],
  ['Grocery list and device sync', 'Yes', 'Yes', 'Yes'],
  ['Read the Community Kitchen feed and comments', 'Yes', 'Yes', 'Yes'],
  ['Leftover assistant (AI recipe ideas)', 'No', '3 a day; unlimited with Premium', 'Unlimited'],
  ['Buy, renew and cancel Premium (web app)', 'No', 'Yes', 'Yes'],
  ['Post recipes, like, mark as cooked, comment, report', 'No', 'Yes', 'Yes'],
  ['Delete own posts and comments', 'n/a', 'Yes', 'Yes'],
  ['Fasting Journey (timer and history)', 'No', 'Yes', 'Yes'],
  ['Download own data, delete own account', 'n/a', 'Yes', 'Yes'],
  ['Review queue: approve or reject posts', 'No', 'No', 'Yes'],
  ['Handle reports, remove any post or comment', 'No', 'No', 'Yes'],
  ['Posts published without review', 'n/a', 'No', 'Yes'],
  ['Exempt from posting rate limits', 'n/a', 'No', 'Yes'],
], { widths: ['52%', '16%', '16%', '16%'] })}
<p>The server operator is not a role inside the app. The operator works on the server itself: setting moderator passwords, resetting passwords on request, changing configuration and restoring backups (see the Administration and Operations Guide, BTE-DOC-05).</p>`,
    },
    {
      title: 'Accounts and sign-in',
      html: `
${reqs([
  ['FR-AUTH-01', 'A person can create an account with their full name, email address and a password of 8 to 200 characters.'],
  ['FR-AUTH-02', 'Creating an account requires ticking a statement that the person is 18 or older, accepts the privacy policy, and consents to their fasting history (health information) being stored. Without it the account is not created.'],
  ['FR-AUTH-03', 'An email address can only be registered once. Email addresses are not case sensitive.'],
  ['FR-AUTH-04', 'Moderator email addresses cannot be registered from the app. Their passwords are set by the server operator.'],
  ['FR-AUTH-05', 'Sign-in with email and password returns a session that lasts 30 days. A wrong password and an unknown email give the same message, so the app does not reveal who has an account.'],
  ['FR-AUTH-06', 'After 8 failed sign-ins for one account within 15 minutes, that account is locked for the rest of the 15 minutes. Other accounts on the same network are not affected (40 failures per network address in 15 minutes).'],
  ['FR-AUTH-07', 'At most 10 accounts can be created from one network address per hour.'],
  ['FR-AUTH-08', 'Signing out ends the session on the server, not only on the device.'],
  ['FR-AUTH-09', 'When the app opens it checks the saved session with the server. An expired or revoked session returns the person to sign-in.'],
  ['FR-AUTH-10', 'When the privacy policy version changes, existing members must accept the new version before using any signed-in feature.'],
  ['FR-AUTH-11', '"Forgot password" explains that reset by email is coming soon and tells the person to contact the Back To Eden team, who reset it on the server.', 'Interim'],
  ['FR-AUTH-12', 'Changing a password signs that account out on every device.'],
])}
${note('<p><strong>Known gap:</strong> email addresses are not verified and there is no reset-by-email. Both need an email-sending service. See section 15.</p>', 'warn')}`,
    },
    {
      title: 'Budget planner and currency',
      html: `
${reqs([
  ['FR-BUD-01', 'A person sets a food budget either by choosing a preset (Minimal, Balanced, Generous, Family Plan) or by typing a custom amount.'],
  ['FR-BUD-02', 'The budget is a weekly target for a household of a chosen size: 1, 2, 3, 4 or 5 people, or a custom size from 1 to 30.'],
  ['FR-BUD-03', 'The ingredient shelf and recipes respond to the active budget.'],
  ['FR-BUD-04', 'Prices can be shown in South African rand (default), US dollar, euro, British pound, Kenyan shilling or Nigerian naira.'],
  ['FR-BUD-06', 'The planner shows the total budget, the grocery cart total, the share of the budget used (the real figure, also above 100%), what is left, the household budget per day (weekly budget divided by 7) and the budget per person per day. For example R500 a week for 2 people gives R71.43 a day for the household and R35.71 per person. All figures update straight away when the budget or household size changes.'],
  ['FR-BUD-07', 'A note says the suggested budgets are starting examples, and that what a household needs depends on the number of people, food requirements, location, prices and available ingredients.'],
  ['FR-BUD-05', 'Every price is labelled as an estimate. Prices and exchange rates are fixed values entered by hand, not live prices from any shop. A "last checked" date appears only once someone has actually checked them.'],
])}
${note('<p>All prices are stored in rand. Other currencies are converted with fixed approximate rates (for example 1 ZAR = 0.055 USD). The client should decide who checks prices and rates, and how often (section 15).</p>')}`,
    },
    {
      title: 'Ingredient shelf and Natural Food Provision Guide',
      html: `
<h3>5.1 Ingredient shelf</h3>
${reqs([
  ['FR-SHELF-01', 'The shelf lists 17 affordable, nutritious foods (for example dried sugar beans, brown lentils, pilchards, eggs, peanut butter, 100% whole-grain mabele, oats, brown rice, sweet potatoes, morogo, cabbage, butternut). Maize meal is also listed, labelled "Refined, not a whole grain"; 100% whole-grain mabele is the recommended staple throughout the app.'],
  ['FR-SHELF-02', 'Each food shows its estimated price, pack size, cost per serving, why it is worth buying and how to store it. Nutrition is shown per serving with its basis stated (for example "60 g dry beans, about 1 cup cooked"): energy in kcal and kJ, protein, carbohydrate, fibre and its key micronutrients. Each serving matches the food\'s own recipe and the number of servings in the pack. Values are approximate, from standard food composition tables (USDA FoodData Central), and the screen says so.'],
  ['FR-SHELF-03', 'Foods can be filtered by category: Proteins, Staples, Vegetables, Healthy Fats, Seasonings. A food appears under every category it belongs to; for example beans and lentils are under both Proteins and Staples.'],
  ['FR-SHELF-04', 'Foods can be filtered by nutrient focus, again matching every group a food contributes to: protein, carbohydrate (energy), fibre, healthy fats, omega-3 fats, iron, calcium, vitamin A and vitamin C.'],
  ['FR-SHELF-05', 'A person can personalise the shelf by health concern (high blood pressure, diabetes, inflammation, gut health), weight goal (gain or loss) and dietary needs: plant-based, peanut allergy, egg allergy, fish allergy and gluten-free (several at once). Foods that do not fit a dietary need are hidden; oats and curry powder count as gluten risks. The earlier blood type filter was removed at the client\'s request because there is insufficient scientific evidence for it.'],
  ['FR-SHELF-06', 'Health concerns are grouped by evidence-based eating patterns (DASH, Mediterranean-style, higher fibre). Each explains its reasoning, says that no single food treats, prevents or reverses a condition, and notes that the grouping awaits review by a registered dietitian. Choosing a dietary need shows a reminder to read labels for allergens. Above the filters, a note says they are for general food education and do not diagnose, treat or manage medical conditions.'],
  ['FR-SHELF-07', 'Foods can be added to the grocery list.'],
  ['FR-SHELF-08', 'Foods can be sorted by lowest cost per serving, for household budgets.'],
  ['FR-SHELF-09', 'Each food has a one-sentence explanation of what its nutrients do in the body ("What it does for you") and, where the guide has a matching card, a link that opens it in the Natural Food Provision Guide. A "What these nutrients do" panel explains protein, fibre, iron and folate.'],
  ['FR-SHELF-10', 'Recipes carry food-safety guidance where relevant (boiling dried beans, egg dishes to 71 °C, cooling rice, opened tins), and avoid health claims.'],
])}
<h3>5.2 Natural Food Provision Guide</h3>
<p>An educational section that helps households identify, understand and use affordable, naturally available South African foods. Its principle: prefer natural foods in their original or minimally processed form over refined and modified products with unnecessary additives. It teaches how to choose rather than telling people what to eat, following the Back To Eden framework Knowledge → Understanding → Wisdom and the signature message "Know what you eat before you eat it".</p>
${reqs([
  ['FR-GUIDE-01', 'The guide has its own button: "Natural Food Provision Guide" in the web app\'s menu and a "Food Guide" tab in the phone app. It needs no extra permissions and stores nothing.'],
  ['FR-GUIDE-02', 'The guide opens on a simple screen: its title, the signature message "Know what you eat before you eat it", and four learning areas, each with a one-line introduction: Discover Natural Foods, Understand Food Processing, Learn to Read Labels and Make Informed Choices. Below them are the review notice and a closed, optional "Learn more" section with Our foundation and How this guide teaches (Knowledge, Understanding and Wisdom, and the signature message with its explanation: "we are not taking away your freedom to choose; we are giving you the knowledge to choose wisely"). Inside every area, detailed teaching sits under its own optional "Learn more"; practical tools never sit behind it. Every inner screen has a Back button and the four areas as tabs.'],
  ['FR-GUIDE-03', 'Foods are grouped into four categories: A. Natural Animal Foods (17 foods: chicken livers, gizzards, hearts and feet, fresh chicken, beef or ox liver, beef kidney, mogodu, eggs, fresh fish, fresh beef, mutton and lamb, goat meat, ox heart, beef shin and marrow bones, venison, mopane worms); B. Wholegrains and Natural Staples (4: 100% wholegrain mabele, plain wholegrain oats, brown rice, other whole grains); C. Indigenous and Earth-Grown Foods (22: morogo, spinach, cabbage, pumpkin and butternut, sweet potatoes, seasonal vegetables, seasonal fruits, amadumbe, pumpkin leaves, blackjack leaves, Jew\'s mallow (delele), moringa leaves, purslane, stinging nettle, okra, green mealies, beetroot and beet leaves, marula, baobab, prickly pear, guava, avocado); D. Natural Plant Proteins, Nuts and Seeds (7: dried beans, cowpeas, jugo beans, lentils, natural peanuts, sunflower seeds, pumpkin seeds). 50 foods in all. Cards for wild plants say to pick only plants you are sure of, away from roadsides and sprayed areas.'],
  ['FR-GUIDE-04', 'Each food (under Discover Natural Foods) has a card with its name (and local names where useful) and a photograph. The first view shows Nutritional benefits, Practical use, Food wisdom and, for animal foods, Cook safely; Why it matters and How processing changes it are under "Learn more". Food wisdom carries preparation, portion and safety notes, for example the chicken liver warning for pregnancy (in the client\'s wording), mould on peanuts, and cooking amadumbe and dried beans thoroughly.'],
  ['FR-GUIDE-05', '"What can I make?": the person ticks the foods they have at home and the guide lists simple meals they can make now, then meals that are one ingredient away (27 meals; every food is used in at least one). Onions, tomatoes, oil, salt and spices are assumed. Each meal shows its time, kitchen basics and short steps.'],
  ['FR-GUIDE-06', 'On the web, a missing ingredient can be added to the grocery list with one tap; the button then shows it has been added.'],
  ['FR-GUIDE-07', '"Instead of... choose": six swaps away from processed products, each with its reason, for example ordinary maize meal → 100% wholegrain mabele or plain oats; commercial peanut butter → natural peanuts blended at home; flavoured instant porridge → plain oats or mabele. A note explains that not all processing is bad.'],
  ['FR-GUIDE-08', '"Learn to Read Labels": ingredient order (in the client\'s wording); the names of added sugar; maltodextrin as its own entry; additives, with the note that their presence does not automatically make a product harmful and E102 (tartrazine), E211 (sodium benzoate) and E250 (sodium nitrite) explained; and comparing per 100 g with a table of high and low values for total sugars (above 22.5 g / 5 g or less), salt (above 1.5 g / 0.3 g or less) and sodium (above 600 mg / 120 mg or less) as separate measurements, citing the UK Food Standards Agency and Department of Health front-of-pack guidance (2016). Short ingredient lists and front-of-pack claims are under "Learn more".'],
  ['FR-GUIDE-09', 'The biblical foundation (Genesis 1:29, Genesis 9:3 and 1 Corinthians 10:23) is the basis of Back To Eden and is shown prominently: in a banner at the top of every page of the web app and under the header on every screen of the phone app (as a slideshow: the three verses slide past on their own every 9 seconds, and people can move them with the arrows, the dots, a swipe or the keyboard arrow keys; it pauses while the pointer or a finger is on it, and keeps the height of the longest verse so the page does not jump), on the sign-in screen, in the footer of every web page, and in the guide\'s "Learn more" section. The verses are quoted from the King James Version.'],
  ['FR-GUIDE-10', 'The guide shows a notice that it gives general information for healthy adults, is not medical advice and is awaiting review by a registered dietitian, and that people with a medical condition, who are pregnant or feeding a baby should ask a health worker.'],
  ['FR-GUIDE-11', 'All guide text, including the longer nutrition paragraphs, is in all ten languages. Anything changed in the dietitian review must be translated again. Scripture is not machine-translated; a language edition uses that language\'s published Bible text.'],
  ['FR-GUIDE-12', 'Each photograph shows its credit (photographer and licence) on the food card, as its licence requires.'],
  ['FR-GUIDE-13', '"Understand Food Processing": first a short illustrated lesson on the parts of a grain (bran, germ, endosperm, in the client\'s wording) with a diagram, the explanation that refining removes the bran and germ, and three kinds of mabele compared; then milling, cooking, drying and fermentation, each with its effect and South African examples. Under "Learn more": whole versus refined grains; milling and refining, using South African maize meal grades as the example; how processing changes fibre and nutrients (including fortification and the helpful kinds of processing); four levels from minimally to extensively processed; what added sugars, maltodextrin, flavourants and other additives do; and three kinds of mabele compared (100% whole-grain, refined, instant flavoured). It links to "Read the label". Grain and other relevant cards also have a "How processing changes it" part (Understanding).'],
  ['FR-GUIDE-14', '"Cook safely": minimum internal temperatures (chicken and its offal 75 °C; mince and beef offal 71 °C; whole cuts 63 °C then rest; fish 63 °C; egg dishes 71 °C; reheated food 75 °C), the advice to use a food thermometer rather than colour or time, and five basic rules. Cards for animal foods show their temperature, and meal suggestions show the temperatures for the animal foods they use.'],
])}
<h3>5.3 Content rules for the guide</h3>
<ul>
<li>Natural and minimally processed foods come first. Commercially modified products are not promoted as natural alternatives, and no packaged product is recommended because it is marketed as healthy or convenient.</li>
<li>Unnecessary additives and refined ingredients are avoided; South African availability and household budgets are considered.</li>
<li>Nutrition statements are evidence-informed and worded as what a nutrient "contributes to"; no food is claimed to cure or prevent a disease.</li>
<li>The content must be reviewed by a registered dietitian before launch (section 15, item 14).</li>
<li>The client's brief asked that Scripture should not overwhelm users on every screen. At the team's direction the foundation is now shown on every page (FR-GUIDE-09); the client should confirm this (section 15, item 15).</li>
</ul>`,
    },
    {
      title: 'Recipes and leftover assistant',
      html: `
<h3>6.1 Built-in recipes</h3>
${reqs([
  ['FR-REC-01', 'The app includes 5 costed recipes built from shelf foods (for example braised sugar beans with 100% whole-grain mabele porridge, and pilchard and cabbage stir-fry). The recipe total and cost per serving are always worked out from the ingredient costs, and every recipe is under R15 per serving (the highest is R12.63).'],
  ['FR-REC-02', 'Each recipe shows servings, cost per portion, total recipe cost, the cost of buying full store packs, an ingredient cost breakdown (amount needed, portion cost, store pack price), step-by-step instructions and nutrition and satiety notes.'],
  ['FR-REC-03', 'A person can add all of a recipe\'s ingredients to the grocery list in one tap.'],
])}
<h3>6.2 Leftover assistant</h3>
${reqs([
  ['FR-AI-01', 'A signed-in member selects the ingredients they have, a maximum dish budget and a number of servings, and asks for a recipe.'],
  ['FR-AI-02', 'The suggestion shows the dish, the additional ingredients needed (those not ticked as already at home), every ingredient with its quantity and estimated cost, the number of servings, preparation steps, and the estimated total and cost per serving, both added up from the ingredient costs. "Add to shopping list" adds only what still has to be bought. The assistant suggests 100% whole-grain mabele rather than refined maize meal as a staple.'],
  ['FR-AI-03', 'Suggestions come from Google Gemini when the operator has configured a key. Without a key, or once the daily limit is reached, the app returns a suitable built-in recipe instead of failing.'],
  ['FR-AI-04', 'Paid AI calls are capped per day (default 500 across recipes and translation) to control cost.'],
  ['FR-AI-05', 'A member without Premium gets 3 recipe ideas in any 24 hours (configurable). After that the assistant explains the limit and links to Premium. Premium members and moderators are not limited per day; everyone is capped at 20 an hour.'],
])}
${note('<p>No Gemini key is configured at the time of writing, so the assistant currently returns built-in fallback recipes.</p>', 'warn')}`,
    },
    {
      title: 'Grocery list and device sync',
      html: `
${reqs([
  ['FR-GROC-01', 'The grocery list groups items by supermarket aisle (category). Each item has a name, price, quantity and optional note.'],
  ['FR-GROC-02', 'A person ticks items as they go into the trolley. The list shows the basket total, what is in the cart, what is left to buy, and whether the total exceeds the budget.'],
  ['FR-GROC-03', 'A person can quick-add their own item with a name, category and price.'],
  ['FR-GROC-04', 'Each list has a sync code. Opening the list on another device with the same code shows the same list; ticks and changes sync between devices.'],
  ['FR-GROC-05', 'The list can be opened on a phone by copying a link or scanning a QR code shown on screen.'],
  ['FR-GROC-06', 'Sync codes avoid the characters I, O, 0 and 1 and are not case sensitive, so they can be read aloud and typed without mistakes.'],
  ['FR-GROC-07', 'Creating a list never overwrites an existing list with the same code.'],
  ['FR-GROC-08', 'A list holds at most 300 items. Lists nobody has opened for 90 days are deleted.'],
  ['FR-GROC-09', 'Grocery lists do not need an account. Anyone with a code can read and change that list, so codes should be treated like a shared key.'],
])}`,
    },
    {
      title: 'Community Kitchen',
      html: `
<h3>8.1 Feed</h3>
${reqs([
  ['FR-COM-00', 'The feed opens with the client\'s welcome message and short community guidelines (be respectful, share your own recipes, no medical claims, no advertising or offensive content, use Report).'],
  ['FR-COM-01', 'Everyone, including guests, can read the feed of approved recipes, sorted by most recent or most popular, loaded page by page.'],
  ['FR-COM-02', 'Each post shows the author, when it was posted, a photo if one was added, cost per serving, servings, cook time, title, description, ingredients with amounts and costs, steps, and counts of likes, "cooked this" and comments.'],
  ['FR-COM-03', 'Members can like a post and mark it as "cooked this". Each is a toggle: tapping again removes it.'],
  ['FR-COM-04', 'Everyone can read comments. Members can add comments of up to 1,000 characters and delete their own.'],
])}
<h3>8.2 Sharing a recipe</h3>
${reqs([
  ['FR-COM-05', 'A member can post a recipe with a title (up to 120 characters), description (up to 600), servings, prep and cook time, 1 to 30 ingredients (name, amount, cost) and 1 to 30 steps (up to 600 characters each).'],
  ['FR-COM-06', 'A post can include one photo: JPEG, PNG or WebP, up to 6 MB.'],
  ['FR-COM-07', 'A member\'s new post waits for moderator review. Until approved, only its author sees it, marked "waiting for review". A moderator\'s own post is published straight away.'],
  ['FR-COM-08', 'Members can delete their own posts. Deleting a post removes its photo, ingredients, steps, reactions and comments.'],
])}
<h3>8.3 Reporting and limits</h3>
${reqs([
  ['FR-COM-09', 'A member can report a post or a comment, with a reason of up to 300 characters. Reports go to the moderators.'],
  ['FR-COM-10', 'Per member, per hour: at most 10 posts, 60 comments, 300 reactions and 20 reports. Moderators are exempt.'],
])}`,
    },
    {
      title: 'Moderation',
      html: `
${reqs([
  ['FR-MOD-01', 'Moderators see a Admin page, with counts of posts waiting and open reports. Other members never see it, and the server refuses its actions to anyone else.'],
  ['FR-MOD-02', 'A moderator can approve a waiting post (it appears on the feed) or reject it. A rejected post is kept on record and can be approved later.'],
  ['FR-MOD-03', 'A moderator can delete any post for good.'],
  ['FR-MOD-04', 'A moderator sees open reports with a summary of the reported post or comment and its author, can remove the reported comment or post, and can mark the report resolved.'],
  ['FR-MOD-05', 'Each approval or rejection records which moderator made it and when.'],
  ['FR-MOD-06', 'Moderator accounts are chosen by the server operator (ADMIN_EMAILS setting), not inside the app.'],
])}`,
    },
    {
      title: 'Fasting Journey',
      html: `
${reqs([
  ['FR-FAST-01', 'Fasting is presented as optional. A member chooses an eating schedule: 12:12 (overnight rest), 14:10 or 16:8 (the classic window), shown as options, not levels or goals. Longer schedules (18:6, 20:4, one meal a day) and custom targets were removed in the client\'s final review, and the server accepts no target above 16 hours. The schedules await review by a health professional. The last choice is remembered.'],
  ['FR-FAST-02', 'A member starts a fast now, or backdates the start to when they last ate (the app offers up to 6 hours back).'],
  ['FR-FAST-03', 'While fasting, the app shows the elapsed time, progress towards the target, the time they can eat and the time to go ("Time to eat" once it is reached), and a note that the timer only tracks time since the last meal and does not measure insulin, blood glucose, fat burning or ketones. It names no body "stages" at fixed hours.'],
  ['FR-FAST-04', 'A member can end the fast (it is recorded, whether or not the target was reached) or discard it (nothing is recorded).'],
  ['FR-FAST-05', 'Only one fast can run at a time per member.'],
  ['FR-FAST-06', 'The app shows the number of fasts logged, the last 14 days (every recorded fast shown the same height, so a longer fast never looks better) and a history of recent fasts. There are no streaks, trophies, longest-fast or target-hit achievements. A member can delete a record.'],
  ['FR-FAST-07', 'Fasting history is private to each member.'],
  ['FR-FAST-08', 'A learning section explains what intermittent fasting is, how the body uses energy between meals, who should not fast, medication, how to fast well and what to eat when it is time to eat, in the client\'s wording. It makes no weight-loss, blood-sugar, blood-pressure, longevity or disease claims.'],
  ['FR-FAST-09', 'Safety information is shown before the timer can be started: who fasting is not recommended for (under 18; pregnant or breastfeeding; underweight, frail or recovering from illness; a current or previous eating disorder; diabetes, especially with insulin or medication that can cause low blood sugar; conditions or medication that need regular meals), the medication warning, and that fasting by choice and going hungry are completely different things. The running timer shows the symptom guidance, and the safety section of the learning area opens by default.'],
  ['FR-FAST-10', 'The timer works from the stored start time, so it stays correct if the app is closed or the phone sleeps.'],
])}`,
    },
    {
      title: 'Privacy and account control',
      html: `
${reqs([
  ['FR-PRIV-01', 'The privacy policy can be read at any time from the account page, and before signing up.'],
  ['FR-PRIV-02', 'A member can download everything stored about them (account, recipes, comments, likes, reports, fasting history, Premium membership and payments) as a JSON file. The password hash and the PayFast subscription token are never included.'],
  ['FR-PRIV-03', 'A member can delete their account. They confirm with their password and by typing DELETE. Deletion erases the account, sessions, posts and their photo files, comments, reactions, reports, fasting history and Premium records. Other people\'s comments on their recipes go too. It cannot be undone. A renewing Premium membership is cancelled at PayFast first; if PayFast cannot be reached, nothing is deleted and the member is asked to try again.'],
  ['FR-PRIV-04', 'Account deletion is available inside the phone app, as Apple and Google require.'],
  ['FR-PRIV-05', 'Guests are told that nothing about them is stored on the server.'],
  ['FR-PRIV-06', 'Server backups are kept for 7 days by default (configurable), so deleted data leaves the backups within that time. The privacy policy promises at most 30 days.'],
])}
<p>How the product meets POPIA is covered in the Privacy and POPIA Compliance document (BTE-DOC-07).</p>`,
    },
    {
      title: 'Premium membership',
      html: `
<p>Premium is a monthly subscription that members buy on the web app. It is paid through PayFast, a South African payment provider, and renews every month until the member cancels. The price and what Premium unlocks are business decisions for the client; the values below are the defaults as built.</p>
<h3>12.1 What Premium gives</h3>
${table(['Feature', 'Free member', 'Premium member'], [
  ['Leftover assistant recipe ideas', '3 in any 24 hours', 'Unlimited (20 an hour ceiling)'],
  ['Everything else in the app', 'Yes', 'Yes'],
  ['Premium badge on the Account page', 'No', 'Yes'],
], { widths: ['44%', '28%', '28%'] })}
<h3>12.2 Buying and managing Premium</h3>
${reqs([
  ['FR-PREM-01', 'The Account page shows a Premium card to every signed-in member: what Premium gives, the monthly price (default R59.00) and a "Get Premium" button. Guests do not see it.'],
  ['FR-PREM-02', '"Get Premium" takes the member to PayFast\'s payment page. Card and bank details are entered there and never reach Back To Eden.'],
  ['FR-PREM-03', 'After paying, PayFast returns the member to the app, which opens on the Account page. Premium switches on when PayFast\'s payment confirmation reaches the server, usually within a minute; until then the card says the payment is being confirmed.'],
  ['FR-PREM-04', 'If the member leaves PayFast without paying, the app says no payment was made.'],
  ['FR-PREM-05', 'A Premium member sees when their membership renews and the monthly price.'],
  ['FR-PREM-06', 'A member can cancel. They are asked to confirm, and the cancellation is sent to PayFast so no further debits are taken. Premium stays on until the end of the month already paid for, and the card shows that date.'],
  ['FR-PREM-07', 'A member whose membership is cancelled can renew it from the same card.'],
  ['FR-PREM-08', 'If a monthly debit fails, Premium continues for 3 days of grace while PayFast retries, then ends.'],
  ['FR-PREM-09', 'The server operator can give a member complimentary Premium for a number of days, or remove it, from the server. Members who pay are not affected by this.'],
  ['FR-PREM-10', 'The phone app shows a Premium member their renewal or end date but does not sell Premium, because the app stores require their own billing for digital features.'],
  ['FR-PREM-11', 'Until the operator enters PayFast merchant details, the card says "Premium is not available yet" and nobody can be charged. In PayFast\'s test mode the card says that no real money is taken.'],
])}
<h3>12.3 Payment rules</h3>
${reqs([
  ['FR-PREM-12', 'A payment counts only if all of these hold: PayFast\'s signature on the notification is correct, it is for Back To Eden\'s merchant account, the amount equals the price quoted at checkout, and PayFast confirms the notification is genuine when the server asks it directly.'],
  ['FR-PREM-13', 'Each payment extends Premium by one calendar month from the later of today and the current end date. A notification PayFast repeats is counted once.'],
  ['FR-PREM-14', 'The price and the free daily allowance are server settings (PREMIUM_PRICE_ZAR, FREE_AI_RECIPES_PER_DAY). A price change applies to new subscriptions.'],
])}
${note('<p>At the time of writing no PayFast account is connected. The payment flow has been tested end to end with a stand-in for PayFast; a test with the client\'s own PayFast sandbox account is needed before real payments are taken (section 15).</p>', 'warn')}`,
    },
    {
      title: 'Languages',
      html: `
${reqs([
  ['FR-LANG-01', 'The interface is available in English, Afrikaans, isiZulu, isiXhosa, Sepedi, Sesotho, Setswana, siSwati, isiNdebele, Xitsonga and Tshivenḓa. South African Sign Language has no written form and is not a text option.'],
  ['FR-LANG-02', 'Languages are listed by their own names (for example "isiZulu", not "Zulu") with the English name as a subtitle.'],
  ['FR-LANG-03', 'All interface text and the app\'s own content (foods, recipes, fasting stages and education) is translated: all 1,754 strings in each language, including the longer nutrition paragraphs and cooking steps of the guide and the Ingredient Shelf nutrition text. Any paragraph changed in the dietitian review (FR-GUIDE-11) must be translated again.'],
  ['FR-LANG-04', 'On the web, each language is downloaded only when chosen. If a string has no translation, the web app may ask the server for a machine translation (when a Gemini key is set), otherwise it shows English.'],
  ['FR-LANG-05', 'The phone app uses the same translations. It follows the phone\'s language on first launch and remembers the person\'s choice.'],
  ['FR-LANG-06', 'The privacy policy and the consent statement stay in English until a checked human translation exists, because consent must be informed. Messages written by the server (such as a wrong password) are also English.'],
  ['FR-LANG-07', 'User-generated content (posts and comments) is shown as written; it is not translated.'],
])}
${note('<p>The translations were drafted without native speakers. They must be reviewed by native speakers before launch (section 15).</p>', 'warn')}`,
    },
    {
      title: 'Non-functional requirements',
      html: `
${table(['Area', 'Requirement as built'], [
  ['Security', 'Payments are taken on PayFast\'s page and every payment notification is verified with PayFast before it counts. Passwords hashed with scrypt; session tokens are random and only their hash is stored; every API route requires a session unless marked public; security headers (no framing, no MIME sniffing, strict referrer policy); cross-origin calls refused unless the operator allows an origin; rate limits on sign-in, sign-up, posting, comments, reactions and reports. See BTE-DOC-02.'],
  ['Privacy', 'POPIA consent at sign-up, versioned policy, data download, full account deletion including files, 7-day backup retention. See BTE-DOC-07.'],
  ['Performance', 'The web app\'s main download is about 176 KB compressed; each language adds about 40 KB only when chosen. The feed loads in pages (8 posts on the phone, 20 on the web by default).'],
  ['Availability and recovery', 'Runs as a single container. Data is backed up nightly with a consistent SQLite snapshot and kept for 7 days. A health check endpoint reports whether the server is up.'],
  ['Scalability', 'One server instance with SQLite files. Suits a pilot or a community-sized launch. Growth beyond one server needs a shared database (see BTE-DOC-02, section on limits).'],
  ['Compatibility', 'Current versions of Chrome, Edge, Firefox and Safari, on desktop and phone. Phone app: Android and iOS through Expo SDK 58.'],
  ['Low bandwidth', 'Language files load on demand; images are only those people upload; the feed pages rather than loading everything. Once installed, the app\'s own files (about 1 MB) are stored on the phone and only downloaded again when a new version is released.'],
  ['Offline use', 'Installable progressive web app; it opens and shows built-in content without a connection (section 1.4).'],
  ['Honesty of information', 'The Natural Food Provision Guide makes no cure or prevention claims and says it awaits a dietitian\'s review; prices are labelled as estimates; the fasting timer says it only measures time; shelf health groupings are qualified and say they do not treat or prevent conditions; the AI fallback is used rather than an error.'],
], { widths: ['22%', '78%'] })}`,
    },
    {
      title: 'Out of scope and open items',
      html: `
<p>The following are not part of this release, or need a decision or input from the client before launch.</p>
${table(['#', 'Item', 'Status', 'Owner'], [
  ['1', 'Privacy policy details: organisation name, contact email, Information Officer, hosting provider and country. The policy contains placeholders in square brackets.', '<span class="tag gap">Required before launch</span>', 'Client'],
  ['2', 'Register the Information Officer with the Information Regulator (POPIA).', '<span class="tag gap">Required before launch</span>', 'Client'],
  ['3', 'Production hosting with a permanent web address and HTTPS. The host chosen is an Afrihost cloud server; the deployment kit (<code>deploy/afrihost/</code>, BTE-DOC-05 section 5.5) is ready and tested. The client is to buy the cloud server and a domain name. Until then the app runs from a development PC through a temporary tunnel.', '<span class="tag gap">Required before launch</span>', 'Client and team'],
  ['4', 'Native-speaker review of the ten translations.', '<span class="tag open">Recommended</span>', 'Client'],
  ['5', 'Remove the demonstration accounts and posts (all use @example.com addresses).', '<span class="tag gap">Required before launch</span>', 'Team'],
  ['6', 'Email verification and password reset by email (needs an email-sending service).', '<span class="tag open">Next release</span>', 'Team'],
  ['7', 'A process for checking prices and exchange rates, and who owns it.', '<span class="tag open">Decision</span>', 'Client'],
  ['8', 'Gemini API key for AI recipe ideas and machine translation. Premium\'s main benefit (unlimited recipe ideas) relies on it giving real AI answers.', '<span class="tag open">Decision</span>', 'Client'],
  ['9', 'Publishing the phone app to Google Play (one-off US$25) and the App Store (US$99 a year).', '<span class="tag open">Next release</span>', 'Client'],
  ['10', 'Translating the privacy policy and consent statement (needs checked human translation).', '<span class="tag open">Next release</span>', 'Client'],
  ['11', 'PayFast merchant account: create a sandbox account, enter its details on the server, test a payment, then switch to the live account. The public address must be reachable by PayFast.', '<span class="tag gap">Required before charging</span>', 'Client and team'],
  ['12', 'Premium price and what it unlocks (currently R59 a month for unlimited recipe ideas).', '<span class="tag open">Decision</span>', 'Client'],
  ['14', 'Natural Food Provision Guide: review of all nutrition content by a registered dietitian, then translation of the longer paragraphs and a native-speaker review. Replace stand-in photographs with the client\'s own South African photos where wanted.', '<span class="tag gap">Required before launch</span>', 'Client'],
  ['15', 'Confirm how prominently the biblical foundation is shown. It is now on every page and screen (FR-GUIDE-09), which differs from the brief\'s "without overwhelming users with Scripture on every screen".', '<span class="tag open">Decision</span>', 'Client'],
  ['16', 'Dietitian review of the specific items the client flagged: the liver portion (about 100 g, no more than once a week), every shelf serving and nutrient value, the health-concern groupings, the cooking temperatures and the processing explanations.', '<span class="tag gap">Required before launch</span>', 'Client'],
  ['13', 'Not planned: buying Premium inside the phone app (needs Apple and Google billing), live supermarket prices, push notifications, budgeting and shopping list in the phone app.', '<span class="tag">Out of scope</span>', 'n/a'],
], { widths: ['5%', '60%', '20%', '15%'] })}`,
    },
    { title: 'Document control', html: control() },
  ],
};
