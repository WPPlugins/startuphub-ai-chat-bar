=== StartupHub AI Chat Bar ===
Contributors: startuphubai
Tags: ai chatbot, chatbot, ai search, ai assistant, site search
Requires at least: 6.0
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 0.5.2
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

An AI chatbot bar that floats on the page. Readers swipe it up to search your site and ask questions about what they are reading.

== Description ==

Most sites hide search in the header and put a chat bubble in the corner. Readers use neither.

StartupHub AI Chat Bar puts one small bar at the foot of the page. A reader taps it, swipes it up, or presses the / key, and it opens into a sheet over the page they are on. From there they can search your site or ask a question about the page in front of them, and they never leave the page to do it.

= WHAT READERS CAN DO =

* **Search your site:** Type a few words and get up to five matching posts and pages, each with its title and a short excerpt.
* **Ask about the page:** "Summarise this page", "What are the key points?", "Explain this simply", or any question of their own. The answer is written from the text of the page they are reading.
* **Keep going:** Follow-up questions remember the last few turns of the conversation.
* **See the sources:** Every written answer lists what it used: the page, other pages on your site, or the web.
* **Know what to read next:** Each answer suggests three follow-up questions and the one page on your site to open next.
* **Find products:** With WooCommerce, products and their prices are found alongside posts and pages.
* **Speak instead of typing:** A microphone button, using the reader's own browser.
* **Search the web:** When you allow it, readers can switch on Web for questions the site does not cover. Web answers cite the pages they used.

= POINT READERS TO WHAT YOU SELL =

Write a short note in AI Chat Bar, Answers, What to recommend: your plans, services or key pages. The assistant mentions one only when it fits the question, and never invents a product, price or link.

= HOW IT OPENS =

* Tap or click the bar.
* Swipe up on the bar on a phone. Drag the sheet down to close it.
* Press / on a keyboard. Escape closes it.

= THREE SIZES =

You choose how big the sheet opens: contained (a card over the page), half page, or full page. Readers can expand it to the full page themselves and shrink it back.

= SITE SEARCH NEEDS NOTHING =

Site search runs on your own WordPress site, with your own content, as soon as the plugin is active. No account, no key, and nothing leaves your site.

= WRITTEN ANSWERS USE A SERVICE =

Written answers about a page come from the StartupHub.ai answering service, which needs a plan and a key from your StartupHub.ai account. Plans start at $9 a month for 500 answers: see [startuphub.ai/askdock](https://www.startuphub.ai/askdock). Without a key the bar still works as a site search. See External services below for exactly what is sent.

= BUILT TO STAY OUT OF THE WAY =

* **Light:** One small script and one small stylesheet, no jQuery, loaded only where the bar shows.
* **Your key stays on your server:** Questions go from the reader's browser to your site, and your site talks to the service. The key is never sent to a browser.
* **A limit per visitor:** You set how many written answers one visitor can ask for in an hour. The default is 20.
* **Accessible:** The sheet is a labelled dialog, keeps keyboard focus inside while open, returns focus when closed, and respects a reader's reduced motion setting.
* **Light and dark:** The bar follows the reader's light or dark setting.

== Installation ==

1. Upload the plugin and activate it. The bar appears on posts and pages, and site search works straight away.
2. Open AI Chat Bar in the admin menu to change the text on the bar, its position, its size and where it shows.
3. For written answers, choose a plan at https://www.startuphub.ai/askdock, create a key in your StartupHub.ai account, and paste it on the Answers tab.

== Frequently Asked Questions ==

= Does it work without a key? =

Yes. Without a key the bar is a site search over your published posts and pages.

= What does a reader's question cost me? =

Site search costs nothing and runs on your site. Written answers come with a StartupHub.ai plan, billed monthly or yearly (two months off):

* Starter: 500 answers a month, $9 a month or $90 a year.
* Growth: 2,500 answers a month, $29 a month or $290 a year.
* Pro: 10,000 answers a month, $99 a month or $990 a year.

A web search answer counts as two. When a month's answers are used up, the bar keeps working as a site search until the 1st. There are no overage charges.

= Where does the bar show? =

On posts and pages by default. You can switch it to every page of the site, where it works as a search bar on pages that have no single article.

= Can I stop one visitor from using up my answers? =

Yes. The Answers tab in AI Chat Bar has a limit on written answers per visitor per hour.

= Does it slow my site down? =

It adds one deferred script and one stylesheet. Nothing is requested from the service until a reader asks a question.

== External services ==

This plugin can connect to the StartupHub.ai answering service to write an answer to a reader's question. It does so only when a service key is saved under AI Chat Bar, Answers, and only when a reader submits a question in the bar. Site search never contacts it.

When a reader asks a question, your site sends to https://www.startuphub.ai/api/v1/page-assistant:

* the reader's question and up to the last six turns of that conversation;
* the address, title and readable text of the page being read (up to 12,000 characters);
* your site's name, your "What to recommend" note, and the titles, addresses and excerpts of up to six matching posts, pages or products from your own site search;
* whether the reader switched on Web. A web answer also searches the public web, and counts as two answers on your plan;
* your service key, in the request header.

The reader's IP address and browser details are not sent: the request is made by your server, not by the reader's browser.

The service is provided by StartupHub.ai: [Terms of Service](https://www.startuphub.ai/terms), [Privacy Policy](https://www.startuphub.ai/privacy).

== Changelog ==

= 0.5.2 =

* Renamed to StartupHub AI Chat Bar. Settings, keys and counts carry over.

= 0.5.1 =

* Plans: Starter, Growth and Pro, monthly or yearly. A web answer counts as two; when a month's answers run out the bar keeps working as a site search.

= 0.5.0 =
* Sources under every answer, three follow-up questions, and a page to read next.
* WooCommerce products and prices in search.
* "What to recommend": a note that steers answers toward your plans, services or pages.
* Voice input, and an optional Web switch for questions the site does not cover.

= 0.4.0 =
* The plugin has its own item in the admin menu, with a dashboard: questions asked, answers written, and what is left to set up. Only totals are counted; no question or visitor is stored.

= 0.3.0 =
* A thinking orb: a small lit sphere on the bar that turns while an answer is being written.

= 0.2.0 =
* Three sizes for the open sheet: contained, half page and full page. Readers can expand to the full page and shrink back.

= 0.1.0 =
* First version: floating bar, sheet, site search, written answers about the page.
