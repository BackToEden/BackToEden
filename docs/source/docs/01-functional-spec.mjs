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
  ['Web app (any modern browser, desktop or phone)', 'The full product: budget planner, ingredient shelf, Natural Food Provision Guide, recipes, leftover assistant, grocery list, Community Kitchen, Fasting Journey, Premium membership, account and privacy, moderation.'],
  ['Phone app (Android and iOS, built with Expo)', 'The Community Kitchen feed, the Natural Food Provision Guide, the Fasting Journey timer and the account (sign-in, language, Premium status, account deletion). Planning features and buying Premium stay on the web.'],
], { widths: ['32%', '68%'] })}
<h3>1.4 Definitions</h3>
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
  ['FR-BUD-02', 'The budget is a weekly target for a household of a chosen size (1 person up to a family of 6).'],
  ['FR-BUD-03', 'The ingredient shelf and recipes respond to the active budget.'],
  ['FR-BUD-04', 'Prices can be shown in South African rand (default), US dollar, euro, British pound, Kenyan shilling or Nigerian naira.'],
  ['FR-BUD-05', 'Every price is labelled as an estimate. Prices and exchange rates are fixed values entered by hand, not live prices from any shop. A "last checked" date appears only once someone has actually checked them.'],
])}
${note('<p>All prices are stored in rand. Other currencies are converted with fixed approximate rates (for example 1 ZAR = 0.055 USD). The client should decide who checks prices and rates, and how often (section 15).</p>')}`,
    },
    {
      title: 'Ingredient shelf and Natural Food Provision Guide',
      html: `
<h3>5.1 Ingredient shelf</h3>
${reqs([
  ['FR-SHELF-01', 'The shelf lists 16 affordable, nutritious foods (for example dried sugar beans, brown lentils, pilchards, eggs, peanut butter, maize meal, oats, brown rice, sweet potatoes, morogo, cabbage, butternut).'],
  ['FR-SHELF-02', 'Each food shows its estimated price, pack size, nutrients, why it is worth buying, and how to store it.'],
  ['FR-SHELF-03', 'Foods can be filtered by category: Proteins, Staples, Vegetables, Healthy Fats, Seasonings.'],
  ['FR-SHELF-04', 'Foods can be filtered by nutrient focus: High Protein, High Fiber, Iron and Blood Health.'],
  ['FR-SHELF-05', 'A person can personalise the shelf by health concern (high blood pressure, diabetes, inflammation, gut issues), weight goal (gain or loss) and blood type (O, A, B, AB). Each tag explains why the food helps.'],
  ['FR-SHELF-06', 'The blood type filter carries a notice that controlled studies have not found blood group changes how the body responds to a diet, and that it is a preference filter, not a medical one.'],
  ['FR-SHELF-07', 'Foods can be added to the grocery list.'],
])}
<h3>5.2 Natural Food Provision Guide</h3>
<p>An educational section that helps households identify, understand and use affordable, naturally available South African foods. Its principle: prefer natural foods in their original or minimally processed form over refined and modified products with unnecessary additives. It teaches how to choose rather than telling people what to eat, following the Back To Eden framework Knowledge → Understanding → Wisdom and the signature message "Know what you eat before you eat it".</p>
${reqs([
  ['FR-GUIDE-01', 'The guide has its own button: "Natural Food Provision Guide" in the web app\'s menu and a "Food Guide" tab in the phone app. It needs no extra permissions and stores nothing.'],
  ['FR-GUIDE-02', 'The guide opens with its title, the line "Discover the nourishment in natural foods", its purpose, the signature message with its explanation ("we are not taking away your freedom to choose; we are giving you the knowledge to choose wisely"), and the three steps Knowledge, Understanding and Wisdom.'],
  ['FR-GUIDE-03', 'Foods are grouped into four categories: A. Natural Animal Foods (17 foods: chicken livers, gizzards, hearts and feet, fresh chicken, beef or ox liver, beef kidney, mogodu, eggs, fresh fish, fresh beef, mutton and lamb, goat meat, ox heart, beef shin and marrow bones, venison, mopane worms); B. Wholegrains and Natural Staples (4: 100% wholegrain mabele, plain wholegrain oats, brown rice, other whole grains); C. Indigenous and Earth-Grown Foods (22: morogo, spinach, cabbage, pumpkin and butternut, sweet potatoes, seasonal vegetables, seasonal fruits, amadumbe, pumpkin leaves, blackjack leaves, Jew\'s mallow (delele), moringa leaves, purslane, stinging nettle, okra, green mealies, beetroot and beet leaves, marula, baobab, prickly pear, guava, avocado); D. Natural Plant Proteins, Nuts and Seeds (7: dried beans, cowpeas, jugo beans, lentils, natural peanuts, sunflower seeds, pumpkin seeds). 50 foods in all. Cards for wild plants say to pick only plants you are sure of, away from roadsides and sprayed areas.'],
  ['FR-GUIDE-04', 'Each food has a card with its name (and local names where useful), a photograph, and four parts labelled with the framework step they serve: Nutritional benefits (Knowledge), Why it matters (Understanding), Practical use and Food wisdom (Wisdom). Food wisdom carries preparation, portion and safety notes, for example liver and pregnancy, mould on peanuts, and cooking amadumbe and dried beans thoroughly.'],
  ['FR-GUIDE-05', '"What can I make?": the person ticks the foods they have at home and the guide lists simple meals they can make now, then meals that are one ingredient away (27 meals; every food is used in at least one). Onions, tomatoes, oil, salt and spices are assumed. Each meal shows its time, kitchen basics and short steps.'],
  ['FR-GUIDE-06', 'On the web, a missing ingredient can be added to the grocery list with one tap; the button then shows it has been added.'],
  ['FR-GUIDE-07', '"Instead of... choose": six swaps away from processed products, each with its reason, for example ordinary maize meal → 100% wholegrain mabele or plain oats; commercial peanut butter → natural peanuts blended at home; flavoured instant porridge → plain oats or mabele. A note explains that not all processing is bad.'],
  ['FR-GUIDE-08', '"Read the label": six tips on ingredient lists and nutrition tables: ingredient order, the many names of sugar, additives and their E-numbers, comparing per 100 g (with high and low thresholds for sugar and sodium), short ingredient lists, and front-of-pack claims.'],
  ['FR-GUIDE-09', 'The biblical foundation (Genesis 1:29, Genesis 9:3 and 1 Corinthians 10:23) is the basis of Back To Eden and is shown prominently: in a banner at the top of every page of the web app and under the header on every screen of the phone app (as a slideshow: the three verses slide past on their own every 9 seconds, and people can move them with the arrows, the dots, a swipe or the keyboard arrow keys; it pauses while the pointer or a finger is on it, and keeps the height of the longest verse so the page does not jump), on the sign-in screen, in the footer of every web page, and first in the guide, always open. The verses are quoted from the King James Version.'],
  ['FR-GUIDE-10', 'The guide shows a notice that it gives general information for healthy adults, is not medical advice and is awaiting review by a registered dietitian, and that people with a medical condition, who are pregnant or feeding a baby should ask a health worker.'],
  ['FR-GUIDE-11', 'All guide text is translatable. Interface text, food names, nutrients, titles, the core message and the notice are in all ten languages. The longer nutrition paragraphs show in English until the dietitian review is complete. Scripture is not machine-translated; a language edition uses that language\'s published Bible text.'],
  ['FR-GUIDE-12', 'Each photograph shows its credit (photographer and licence) on the food card, as its licence requires.'],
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
  ['FR-REC-01', 'The app includes 5 costed recipes built from shelf foods (for example braised sugar beans with pap, and pilchard and cabbage stir-fry).'],
  ['FR-REC-02', 'Each recipe shows servings, cost per portion, total recipe cost, the cost of buying full store packs, an ingredient cost breakdown (amount needed, portion cost, store pack price), step-by-step instructions and nutrition and satiety notes.'],
  ['FR-REC-03', 'A person can add all of a recipe\'s ingredients to the grocery list in one tap.'],
])}
<h3>6.2 Leftover assistant</h3>
${reqs([
  ['FR-AI-01', 'A signed-in member selects the ingredients they have, a maximum dish budget and a number of servings, and asks for a recipe.'],
  ['FR-AI-02', 'The suggestion shows the dish, cost per serving, ingredients with estimated costs and preparation steps, and can be added to the grocery list.'],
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
  ['FR-FAST-01', 'A member chooses an eating window: 12:12 (overnight rest), 14:10 (gentle start), 16:8 (the classic window), 18:6, 20:4 or OMAD (one meal a day, 23 hours). The last choice is remembered.'],
  ['FR-FAST-02', 'A member starts a fast now, or backdates the start to when they last ate (up to 48 hours back).'],
  ['FR-FAST-03', 'While fasting, the app shows the elapsed time, progress towards the target, the time they can eat, time to go or time over target, and the approximate stage the body is in (fed state through to extended fast), labelled as approximate.'],
  ['FR-FAST-04', 'A member can end the fast (it is recorded, whether or not the target was reached) or discard it (nothing is recorded).'],
  ['FR-FAST-05', 'Only one fast can run at a time per member.'],
  ['FR-FAST-06', 'The app shows progress: fasts logged, how often the target was hit, total hours, longest fast and day streak, plus a history of recent fasts. A member can delete a record.'],
  ['FR-FAST-07', 'Fasting history is private to each member.'],
  ['FR-FAST-08', 'A learning section explains the stages and the eating windows, and describes patterns the timer does not track (5:2, alternate-day).'],
  ['FR-FAST-09', 'Safety guidance is always visible: the app is a tracker, not medical advice, and people who are pregnant, under 18, diabetic, underweight, on daily medication such as TB treatment or ARVs, or who have had an eating disorder are told to speak to a clinic first. The safety section opens by default.'],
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
  ['FR-LANG-03', 'All interface text and the app\'s own content (foods, recipes, fasting stages and education) is translated: 1,350 of 1,612 strings in each language. The 262 not yet translated are the Natural Food Provision Guide\'s longer nutrition paragraphs and cooking steps, held back until the dietitian review (FR-GUIDE-11).'],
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
  ['Performance', 'The web app\'s main download is about 142 KB compressed; each language adds about 40 KB only when chosen. The feed loads in pages (8 posts on the phone, 20 on the web by default).'],
  ['Availability and recovery', 'Runs as a single container. Data is backed up nightly with a consistent SQLite snapshot and kept for 7 days. A health check endpoint reports whether the server is up.'],
  ['Scalability', 'One server instance with SQLite files. Suits a pilot or a community-sized launch. Growth beyond one server needs a shared database (see BTE-DOC-02, section on limits).'],
  ['Compatibility', 'Current versions of Chrome, Edge, Firefox and Safari, on desktop and phone. Phone app: Android and iOS through Expo SDK 58.'],
  ['Low bandwidth', 'Language files load on demand; images are only those people upload; the feed pages rather than loading everything.'],
  ['Honesty of information', 'The Natural Food Provision Guide makes no cure or prevention claims and says it awaits a dietitian\'s review; prices are labelled as estimates; fasting stages are labelled as approximate; the blood type filter is labelled as not medically supported; the AI fallback is used rather than an error.'],
], { widths: ['22%', '78%'] })}`,
    },
    {
      title: 'Out of scope and open items',
      html: `
<p>The following are not part of this release, or need a decision or input from the client before launch.</p>
${table(['#', 'Item', 'Status', 'Owner'], [
  ['1', 'Privacy policy details: organisation name, contact email, Information Officer, hosting provider and country. The policy contains placeholders in square brackets.', '<span class="tag gap">Required before launch</span>', 'Client'],
  ['2', 'Register the Information Officer with the Information Regulator (POPIA).', '<span class="tag gap">Required before launch</span>', 'Client'],
  ['3', 'Production hosting with a permanent web address and HTTPS. The app currently runs from a development PC through a temporary tunnel.', '<span class="tag gap">Required before launch</span>', 'Client and team'],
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
  ['13', 'Not planned: buying Premium inside the phone app (needs Apple and Google billing), live supermarket prices, push notifications, budgeting and shopping list in the phone app.', '<span class="tag">Out of scope</span>', 'n/a'],
], { widths: ['5%', '60%', '20%', '15%'] })}`,
    },
    { title: 'Document control', html: control() },
  ],
};
