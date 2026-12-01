import { table, note, control } from '../lib.mjs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const IMG = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'img');
const shot = (file, caption, width = '86%') =>
  `<figure><img src="${pathToFileURL(path.join(IMG, file)).href}" style="width:${width};border:1px solid #d8dfd3;border-radius:4px"><figcaption>${caption}</figcaption></figure>`;
const steps = (items) => `<ol>${items.map((i) => `<li>${i}</li>`).join('')}</ol>`;

export default {
  slug: '06-User-Guide',
  number: 'BTE-DOC-06',
  title: 'User Guide',
  subtitle: 'How to use Back To Eden on the web and on your phone',
  audience: 'People using the app, and the support staff who help them',
  sections: [
    {
      title: 'Getting started',
      html: `
<p>Back To Eden helps you plan healthy, affordable meals for your household. You can use it in a web browser on a computer or phone, and the Community Kitchen, the Natural Food Provision Guide and the fasting timer are also in the Back To Eden phone app.</p>
<h3>1.1 Sign in, sign up, or look around as a guest</h3>
${shot('01-welcome.jpg', 'Figure 1.1 The sign-in screen.', '42%')}
<ul>
<li><strong>Continue as Guest</strong> lets you use the budget planner, ingredient shelf, Natural Food Provision Guide, recipes and grocery list without an account. Nothing about you is stored on our server.</li>
<li><strong>Sign Up</strong> creates a free account so you can share recipes, like and comment, use the leftover assistant and track your fasts.</li>
<li>The language button at the top lets you choose any of South Africa's eleven written languages before you start.</li>
</ul>
<h3>1.2 Creating an account</h3>
${steps([
  'Tap <strong>Sign Up</strong>.',
  'Enter your full name, email address and a password of at least 8 characters, twice.',
  'Read the privacy policy, then tick the box to confirm you are 18 or older, accept the policy, and agree that Back To Eden may store your fasting history to show you your progress.',
  'Tap <strong>Create Account</strong>. You are signed in straight away.',
])}
${shot('02-sign-up.jpg', 'Figure 1.2 Creating an account.', '42%')}
<h3>1.3 Forgot your password?</h3>
<p>Tap <strong>Forgot Password?</strong>. Reset by email is coming soon; for now the screen tells you how to contact the Back To Eden team, who will reset it for you after checking it is really you.</p>
<p><strong>Our foundation.</strong> The green band at the top of every page (and under the header in the phone app) shows the Scripture Back To Eden is built on: Genesis 1:29, Genesis 9:3 and 1 Corinthians 10:23. It is a slideshow: the verses slide past on their own, and you can use the arrows, tap the dots or swipe to move between them. Tap "Our foundation" to read all three in the Natural Food Provision Guide.</p>
<h3>1.4 Finding your way around</h3>
<p>The menu on the left (the ☰ button on a phone) has every part of the app: Community Kitchen, Natural Food Provision Guide, Fasting Journey, Budget Planner, Ingredient Shelf, Nutritious Recipes, Leftover Assistant, Grocery List and Account &amp; Privacy. A number next to Grocery List shows how many items are on your list; a timer next to Fasting Journey shows a fast in progress.</p>
<h3>1.5 Install the app on your phone</h3>
<p>You can add Back To Eden to your phone's home screen. It then opens with its own icon, full screen, like any other app. Nothing is downloaded from an app store, it takes very little space, and it updates itself.</p>
<p><strong>Android</strong> (Chrome, Edge or Samsung Internet):</p>
${steps([
  'Open the Back To Eden website and sign in.',
  'Tap ☰ to open the menu, then tap <strong>Install app</strong> at the bottom.',
  'Tap <strong>Install</strong> in the box your phone shows. The Back To Eden icon appears on your home screen.',
])}
${shot('22-install-app.jpg', 'Figure 1.3 Install app, at the bottom of the menu.', '34%')}
<p><strong>iPhone and iPad</strong> (Safari):</p>
${steps([
  'Open the Back To Eden website in <strong>Safari</strong>.',
  'Tap the <strong>Share</strong> button (a square with an arrow pointing up).',
  'Scroll down and tap <strong>Add to Home Screen</strong>, then <strong>Add</strong>.',
])}
${shot('23-install-iphone.jpg', 'Figure 1.4 On an iPhone, Install app shows these steps.', '34%')}
<p><strong>On a computer</strong> (Chrome or Edge), use <strong>Install app</strong> in the menu, or the install icon at the right of the address bar.</p>
<ul>
<li><strong>Updates:</strong> when there is a new version, a message says "A new version of Back To Eden is ready". Tap <strong>Refresh</strong>. You never need to reinstall.</li>
<li><strong>Without internet:</strong> the app still opens, and its built-in parts still work: the Natural Food Provision Guide, Ingredient Shelf, recipes and budget planner. Food photos you have already seen are shown. Anything that needs the server, such as the Community Kitchen, signing in or saving a fast, waits until you are connected again.</li>
<li><strong>Removing it:</strong> press and hold the icon and choose Remove or Uninstall, as for any other app. Your account is not affected.</li>
<li>The <strong>Install app</strong> button disappears once the app is installed. If you do not see it, check that the address starts with <strong>https://</strong>.</li>
</ul>`,
    },
    {
      title: 'Planning your food budget',
      html: `
${shot('06-budget.jpg', 'Figure 2.1 Budget Planner.')}
${steps([
  'Open <strong>Budget Planner</strong>.',
  'Choose a preset budget (Minimal, Balanced, Generous or Family Plan) or type your own amount.',
  'Choose how many people you are feeding (1 to 5, or Custom for a bigger household).',
  'The cards show your total budget, what is in your cart, what is left, the budget per day for the household and per person. The suggested budgets are only starting examples: change yours at any time.',
])}
<p>To see prices in another currency, use the currency selector at the top of the page (rand, US dollar, euro, pound, Kenyan shilling or naira).</p>
${note('<p>All prices are estimates of typical South African supermarket prices, not live prices. Check prices in your own shop.</p>')}`,
    },
    {
      title: 'Ingredient Shelf and Natural Food Provision Guide',
      html: `
<h3>3.1 Ingredient Shelf</h3>
${shot('07-shelf.jpg', 'Figure 3.1 Ingredient Shelf with personal filters.')}
<p>The shelf lists affordable foods that give the most nourishment for the money: beans, lentils, pilchards, eggs, 100% whole-grain mabele, oats, morogo, butternut and more. Maize meal is labelled as refined, not a whole grain. Each one shows its price and cost per serving, its nutrition for one serving (the card says exactly what a serving is), what those nutrients do for you, and how to store and cook it.</p>
<ul>
<li><strong>Filter by category</strong> (Proteins, Staples, Vegetables, Healthy Fats, Seasonings) or by <strong>nutrient focus</strong> (protein, carbohydrate, fibre, healthy fats, omega-3, iron, calcium, vitamins A and C). A food shows under every group it belongs to.</li>
<li><strong>Sort</strong> by lowest cost per serving to stretch your budget.</li>
<li><strong>Personalise your shelf</strong>: choose a health concern (high blood pressure, diabetes, inflammation, gut health), a weight goal, and your dietary needs: plant-based, or a peanut, egg or fish allergy, or gluten-free.</li>
<li><strong>Learn more</strong> on a card opens the same food in the Natural Food Provision Guide. <strong>What these nutrients do</strong> explains protein, fibre, iron and folate.</li>
<li>Add a food to your grocery list with one tap.</li>
</ul>
${shot('20-shelf-card.jpg', 'Figure 3.2 A shelf card: price per serving, nutrition per serving, what it does for you.', '40%')}
${note('<p>The health groupings are general guidance, not treatment. If you have a health condition, follow your clinic or a registered dietitian. Always read labels for allergens.</p>', 'warn')}
<h3>3.2 Natural Food Provision Guide</h3>
<p><strong>Know what you eat before you eat it.</strong> The guide helps you discover the nourishment in natural foods: what a food gives you, why that matters to your body, and how to prepare it cheaply. It does not tell you what you must eat; it gives you the knowledge to choose for yourself and your family. Open it from <strong>Natural Food Provision Guide</strong> in the menu, or the <strong>Food Guide</strong> tab in the phone app.</p>
${shot('17-guide-top.jpg', 'Figure 3.3 The Natural Food Provision Guide opens with four learning areas.')}
<p>The guide opens with four learning areas. Tap one to go in; <strong>Back</strong> and the tabs at the top take you anywhere else. Deeper reading is always in a closed <strong>Learn more</strong> section, so you only open it if you want to.</p>
<ul>
<li><strong>Discover Natural Foods:</strong> choose a group (A. Natural Animal Foods, B. Wholegrains and Natural Staples, C. Indigenous and Earth-Grown Foods, D. Natural Plant Proteins, Nuts and Seeds) and tap a food. Its card shows what it contains, practical ways to cook it, food wisdom with safety and portion notes, and the safe cooking temperature. Why it matters and how processing changes it are under <strong>Learn more</strong>.</li>
<li><strong>Make Informed Choices</strong> has three tools. <strong>What can I make?</strong> Tick the foods you have at home. The guide lists simple meals you can make now, and meals that need just one more ingredient. On the website, tap the missing ingredient to put it on your grocery list.</li>
<li><strong>Instead of...</strong> simple, natural swaps for processed foods, for example mabele or plain oats instead of ordinary maize meal, and home-made peanut butter from natural peanuts.</li>
<li><strong>Understand Food Processing:</strong> a short lesson on the bran, germ and endosperm of a grain and what refining removes, with mabele as the example, then what milling, cooking, drying and fermentation do to food.</li>
<li><strong>Cook safely:</strong> the safe internal temperatures for chicken, meat, offal, fish and eggs, and the basic rules for safe food at home.</li>
<li><strong>Learn to Read Labels:</strong> how ingredients are ordered, the names of added sugar, what maltodextrin is, what common additives (E102, E211, E250) are for, and how to compare sugar, salt and sodium per 100 g.</li>
<li><strong>Our foundation</strong>, the Scripture that Back To Eden is built on, is at the top of every page and in the guide's <strong>Learn more</strong>.</li>
</ul>
${shot('18-guide-card.jpg', 'Figure 3.4 A food card: chicken livers.', '62%')}
${shot('19-guide-meals.jpg', 'Figure 3.5 What can I make? Meals from the foods you ticked.')}
${shot('21-processing.jpg', 'Figure 3.6 Understand Food Processing: whole grain and refined grain.')}
${note('<p>The guide is general information for healthy adults, not medical advice. If you have a medical condition, are pregnant or are feeding a baby, ask a health worker before changing what you eat. The nutrition content is still awaiting review by a registered dietitian.</p>', 'warn')}`,
    },
    {
      title: 'Recipes and the Leftover Assistant',
      html: `
<h3>4.1 Nutritious Recipes</h3>
${shot('08-recipes.jpg', 'Figure 4.1 Nutritious Recipes.')}
<p>Each recipe shows the cost per portion, the whole recipe and the full shop packs, a cost breakdown for every ingredient, step-by-step instructions and nutrition notes. Tap <strong>Add All To Grocery List</strong> to put everything you need on your list.</p>
<h3>4.2 Leftover Assistant</h3>
${shot('09-leftovers.jpg', 'Figure 4.2 Leftover Assistant.')}
${steps([
  'Open <strong>Leftover Assistant</strong> (you need to be signed in).',
  'Tick the ingredients you already have, or type others and tap <strong>+ Add</strong>.',
  'Set the most you want to spend on the dish and how many servings you need.',
  'Tap <strong>Suggest Healthy Recipe with These</strong>. You get a recipe showing what else you need to buy, the quantities, servings, steps and the estimated total and cost per serving. <strong>Add to shopping list</strong> adds only what you still need.',
])}
<p>A free account gets 3 recipe ideas a day. When they are used up the assistant tells you, with a <strong>See Premium</strong> link. Premium members get unlimited ideas (section 9.1).</p>`,
    },
    {
      title: 'Grocery list in the shop',
      html: `
${shot('10-grocery.jpg', 'Figure 5.1 Grocery List, grouped by aisle.')}
<ul>
<li>Items are grouped by supermarket aisle. Tick each one as it goes into your trolley; the totals at the top show what is in the cart, what is left and whether you are within budget.</li>
<li>Add your own items with the <strong>Add item</strong> row (name, aisle and price). Change quantities with − and +, or remove an item with the bin.</li>
</ul>
<h3>5.1 Taking the list to the shop on your phone</h3>
${steps([
  'On the computer, open Grocery List and tap <strong>QR Code</strong>.',
  'Point your phone\'s camera at the code and open the link. The same list opens on your phone.',
  'Or tap <strong>Copy Link</strong> and send it to your phone or to someone shopping with you.',
  'Ticks and changes on any device show up on the others.',
])}
${note('<p>Anyone with your list\'s link or code can see and change the list, so only share it with people you shop with. Lists not used for 90 days are deleted.</p>', 'warn')}`,
    },
    {
      title: 'Community Kitchen',
      html: `
${shot('03-community.jpg', 'Figure 6.1 The Community Kitchen feed.')}
<h3>6.1 Reading and reacting</h3>
<ul>
<li>Choose <strong>Most recent</strong> or <strong>Most loved</strong>. Scroll down for more.</li>
<li>Tap <strong>View the recipe</strong> for ingredients, costs and steps.</li>
<li><strong>Like</strong> a recipe, tap <strong>Cooked this</strong> when you have made it, or <strong>Comment</strong>. Tap again to undo a like or "cooked".</li>
<li>The <strong>⋯</strong> menu lets you report a post or comment that is harmful or spam. Moderators will look at it; the person you report is not told who reported them.</li>
</ul>
<h3>6.2 Sharing your recipe</h3>
${shot('04-composer.jpg', 'Figure 6.2 Sharing a recipe.')}
${steps([
  'Tap <strong>Photo &amp; recipe</strong> at the top of the feed.',
  'Add a photo of the dish if you like (JPEG, PNG or WebP). It is resized on your device before upload.',
  'Give it a title and short description, how many it serves, and prep and cook times.',
  'Add each ingredient with the amount and what it cost, then each step.',
  'Tap <strong>Share recipe</strong>.',
])}
<p>Your recipe shows <strong>Waiting for review</strong> until a moderator approves it; until then only you can see it. You can delete your own recipes and comments at any time.</p>`,
    },
    {
      title: 'Fasting Journey',
      html: `
${shot('05-fasting.jpg', 'Figure 7.1 Fasting Journey with a fast in progress.')}
${note('<p><strong>Read this first.</strong> Fasting is optional and is not required for good health. It is not recommended for people under 18, pregnant or breastfeeding women, people who are underweight, frail or recovering from illness, people with a current or previous eating disorder, people with diabetes (especially on insulin or medication that can cause low blood sugar), or anyone whose condition or medication needs regular meals. Never change, delay or skip medication for a fasting schedule. If you feel dizzy, faint, shaky or unwell, stop fasting, eat or drink as appropriate, and seek medical advice if it persists or is severe.</p>', 'risk')}
<h3>7.1 Starting a fast</h3>
${steps([
  'Open <strong>Fasting Journey</strong>.',
  'Read <strong>Before you start</strong>, shown above the Start button.',
  'Choose a schedule: 12:12, 14:10 or 16:8.',
  'Start now, or choose when you last ate (up to 6 hours ago).',
])}
<h3>7.2 While you fast</h3>
<p>The ring shows how long you have fasted and how close you are to your eating time. The cards show when you started, when you can eat and how long is left. The timer only counts time; it does not measure anything in your body. Water, rooibos, black tea and black coffee are fine while fasting.</p>
<h3>7.3 Ending a fast</h3>
<p>Tap <strong>End fast and eat</strong> (or <strong>End fast now</strong> before the target). Ending early still counts and is recorded. If you started by mistake, use <strong>Started by mistake</strong> to discard it without a record.</p>
<h3>7.4 Your progress</h3>
<p>Below the timer you see how many fasts you have logged, the last 14 days and your recent fasts. Your fasting history is private: only you can see it.</p>`,
    },
    {
      title: 'Your language',
      html: `
${shot('12-isizulu.jpg', 'Figure 8.1 The app in isiZulu.')}
<p>Tap the language button (top of the menu, or on the sign-in screen) and choose English, Afrikaans, isiZulu, isiXhosa, Sepedi, Sesotho, Setswana, siSwati, isiNdebele, Xitsonga or Tshivenḓa. The whole app switches, including foods, recipes and fasting guidance. Your choice is remembered on that device.</p>
<p>A few things stay in English: the privacy policy and the consent statement (until a checked translation exists), some messages from the server, and recipes and comments people write themselves.</p>`,
    },
    {
      title: 'Your account and privacy',
      html: `
${shot('11-account.jpg', 'Figure 9.1 Account &amp; privacy.')}
<ul>
<li><strong>Download my data</strong> gives you a file with everything we store about you: your account, recipes, comments, likes, reports and fasting history.</li>
<li><strong>Delete my account</strong> permanently erases your account, recipes and their photos, comments, likes, reports and fasting history. Enter your password, type DELETE and confirm. This cannot be undone.</li>
<li><strong>Read the privacy policy</strong> at any time. If we change it, the app asks you to accept the new version the next time you sign in.</li>
<li><strong>Sign out</strong> ends your session on that device.</li>
</ul>
<p>If you have Premium, deleting your account cancels it first, so you are not charged again.</p>
<h3>9.1 Premium membership</h3>
<p>Premium is a monthly membership that gives you unlimited recipe ideas from the Leftover Assistant and helps keep Back To Eden going. You buy it on the website, not in the phone app.</p>
${shot('14-premium-offer.png', 'Figure 9.2 The Premium card on the Account &amp; Privacy page.', '62%')}
${steps([
  'Open <strong>Account &amp; Privacy</strong> and find <strong>Premium membership</strong>.',
  'Tap <strong>Get Premium</strong>. You go to PayFast, a South African payment service, to pay by card or another method PayFast offers. Back To Eden never sees your card details.',
  'When you have paid, PayFast brings you back to Back To Eden. Your payment is confirmed within about a minute, and the card then shows <strong>Premium</strong> and the date your membership renews.',
])}
${shot('15-premium-active.png', 'Figure 9.3 Premium is active.', '62%')}
<p><strong>Cancelling.</strong> Tap <strong>Cancel membership</strong>, then <strong>Yes, cancel</strong>. You will not be charged again, and Premium stays on until the end of the month you have paid for. You can renew from the same card.</p>
${shot('16-premium-cancel.png', 'Figure 9.4 Cancelling asks you to confirm and shows when Premium ends.', '62%')}
<p>If a monthly payment fails, Premium continues for 3 days while PayFast tries again.</p>`,
    },
    {
      title: 'The phone app',
      html: `
<p>There are two ways to have Back To Eden on your phone. You can <strong>install the website</strong> (section 1.5), which gives you every feature. Or you can use the separate <strong>Back To Eden phone app</strong> described here.</p>
<p>The Back To Eden phone app (Android and iPhone) has the parts you use on the go, and the Natural Food Provision Guide to read wherever you are. Planning tools stay on the website, where they are easier to use on a bigger screen.</p>
${table(['Tab', 'What you can do'], [
  ['Feed', 'Read the Community Kitchen, like a recipe, mark "Cooked this", open the full recipe. Pull down to refresh.'],
  ['Food Guide', 'The Natural Food Provision Guide: food cards (tap a food to open it), What can I make?, Instead of... and Read the label.'],
  ['Fasting', 'Choose a window, start and end fasts, see the timer, stage and when you can eat, and your progress and recent fasts.'],
  ['Account', 'See who you are signed in as and, if you have Premium, when it renews; change language, sign out, delete your account. Premium is bought on the website. Downloading your data and reading the privacy policy are on the website\'s Account &amp; Privacy page.'],
], { widths: ['18%', '82%'] })}
<ul>
<li>Sign in with the same account as on the website. You stay signed in; your session is kept in your phone's secure storage.</li>
<li>The first time you open the app it uses your phone's language if Back To Eden speaks it. You can change it on the sign-in screen or under Account.</li>
<li>The small address at the bottom of the screen shows which server the app is connected to; support staff may ask you for it.</li>
</ul>
${shot('13-phone-web.jpg', 'Figure 10.1 The website on a phone also works: tap ☰ for the menu.', '34%')}`,
    },
    {
      title: 'Questions and help',
      html: `
${table(['Question', 'Answer'], [
  ['Are the prices exact?', 'No. They are estimates of typical prices and change by shop, area and season.'],
  ['Why is my recipe not on the feed?', 'New recipes wait for a moderator to check them. You can see yours marked "Waiting for review".'],
  ['Why did it say "Too many attempts"?', 'After several wrong passwords the account is paused for 15 minutes to protect it. Try again later, or ask the team to reset your password.'],
  ['Can other people see my fasting history?', 'No. Only you can see it, and you can delete it with your account.'],
  ['I shared my grocery list link by mistake.', 'Start a new list (new code) and stop using the old one.'],
  ['The app says "Could not reach the server".', 'Check your internet connection and try again. If it keeps happening, tell the support team the address shown at the bottom of the phone app.'],
  ['I paid for Premium but it has not switched on.', 'Wait a minute and open Account &amp; Privacy again. If it still is not on, contact the team with the date you paid; PayFast\'s email receipt has a reference starting BTE-.'],
  ['Can I buy Premium in the phone app?', 'No. Buy it on the website; it then shows in the phone app too.'],
  ['Do I need the app store to install Back To Eden?', 'No. Open the website on your phone and use Install app in the menu (on iPhone: Share, then Add to Home Screen). See section 1.5.'],
  ['Does it work without internet?', 'Partly. The installed app opens without internet, and the Food Guide, Ingredient Shelf, recipes and budget planner work. The Community Kitchen, signing in and the fasting timer need a connection.'],
  ['How do I contact the team?', '[CONTACT EMAIL - to be completed by the client]'],
], { widths: ['36%', '64%'] })}`,
    },
    { title: 'Document control', html: control() },
  ],
};
