A fast website is good manners: nobody should wait for a page that tells them how to save time. On 12 December 2026 we spent a day on the speed of integrations.supertext.com. On a phone, the main content of a page now appears **in about 0.4 seconds instead of 0.8**. This is what we changed, what we tried and threw away, and what we measured.

![Main content visible on a phone: start 0.76 s, Brotli 0.70 s, with AVIF and the inlined stylesheet 0.39 s, today 0.38 s](/news/website-speed/lcp-real-loads-800x344.svg)

## How we measured

Speed claims are easy to make and hard to check, so every step was measured the same way, before and after:

- **Real loads on a slow phone connection.** Chromium with mobile emulation, 150 ms latency, 1.6 Mbit/s down, an empty cache, five loads of each of ten pages (home, integrations, pricing, FAQ, SDK, compare, roadmap, news, TYPO3 and HubSpot). We recorded the bytes per file type and when the main content appeared (*Largest Contentful Paint*, LCP).
- **Lighthouse, mobile.** Google's test, which simulates a mid-range phone with a four times slower processor. Three to five runs per page and version.

One lesson up front: Lighthouse varies by two to three points from run to run, and the processor of our test machine was up to 30% slower in some runs than in others. Blocking time, the largest part of the score, follows the processor directly. So we compared medians, recorded Lighthouse's own CPU benchmark for each run, and adjusted for it.

## Step 1: fonts and the main image

The first round had already brought the home page from a Lighthouse LCP of 3.9 to 2.1 seconds and the score from 85 to 96:

- **Only the fonts the first screen needs are preloaded:** Inter's Latin file and the headline font. All other subsets (Cyrillic, Greek, Vietnamese and so on) are still available, but only fetched where a page uses them.
- **`font-display: optional`.** A font that isn't there within about 100 ms leaves that page in the size-matched fallback instead of redrawing the text later. The next page has it from the cache.
- **The main image of a page loads first**, with high priority, and logos further down load lazily.
- **Cache times:** fonts a year (their names change with their content), logos and icons a day, resized images and uploads 30 days. Content from the CMS is kept for ten minutes, and the CMS clears it as soon as an editor saves.

![Home page, Lighthouse mobile: LCP 3.9 s before, 2.1 s after the fonts and images, 1.7 s today](/news/website-speed/home-lighthouse-lcp-800x294.svg)

## Step 2: Brotli instead of gzip

Everything text-based (pages, scripts, stylesheets, the sitemap) was sent compressed, but only with gzip, because Next.js, the framework the site runs on, can only do gzip. Every current browser accepts Brotli, which compresses text noticeably better.

The `compress` setting in Next.js is only on or off. A guide we found suggested settings called `brotliQuality` and `brotliSizeThreshold`, but they don't exist in Next.js: it would simply ignore them. So we switched Next's compression off and put a small wrapper of our own in front of Next's request handler, using only Node's built-in zlib:

- **Pages and other generated text** are compressed while they are sent, at Brotli quality 4. That is faster than the gzip it replaces and a third smaller. Browsers without Brotli still get gzip.
- **Scripts and stylesheets** never change after a build, so they are compressed once at build time with the strongest setting (quality 11) and sent as they are.
- Pages still stream: Next sends each finished piece of a page right away, and the wrapper passes each piece on as soon as it is compressed.

![gzip or Brotli for the home page: gzip 70 KB and 4.7 ms, Brotli quality 4 47 KB and 2.4 ms, Brotli quality 11 37 KB](/news/website-speed/compression-800x308.svg)

You can see it in the response headers:

```
$ curl -sI -H 'Accept-Encoding: gzip, br' https://integrations.supertext.com/en
content-type: text/html; charset=utf-8
content-encoding: br
vary: Accept-Encoding
```

## Step 3: AVIF images

Screenshots and demo animations go through Next.js's image service, which already sent WebP in the right size for each screen. It now sends **AVIF** to browsers that support it, about 30% smaller: the TYPO3 screenshot went from 21 to 15 KB, the TYPO3 demo animation from 19 to 14 KB. On the news page, the first cover image (the largest element on a phone) now loads first instead of lazily: its LCP went from 2.0 to 0.85 seconds.

## Step 4: the stylesheet, four ways

Before the browser can draw anything, it needs the stylesheet, a separate file of 10 KB. That costs a round trip after the HTML has arrived. We tried four ways to save it:

1. **Next.js's own `inlineCss` option.** It puts the CSS into the page, and the content appeared much sooner. But Next.js puts it in twice, once as a style element and once in the data React uses to start the page, about 100 KB extra before compression. The phone's processor had so much more to do that the score didn't improve.
2. **103 Early Hints.** The server tells the browser about the stylesheet before the page is even rendered. It works on our server, but Railway, where the site is hosted, doesn't pass these answers on to browsers.
3. **A `Link` header** on the page. It arrives together with the HTML, where the browser finds the stylesheet just as fast. No measurable gain.
4. **Our own inlining.** Our server puts the CSS into each page itself, **once**, exactly where the stylesheet link was. It keeps the link, marked `media="print"`: the browser loads it in the background without waiting for it, and React finds the link it expects when it starts the page.

![Four ways to load the stylesheet: LCP and blocking time per version](/news/website-speed/stylesheet-options-800x356.svg)

This is what the server does with the start of each page:

```html
<!-- What Next.js sends -->
<link rel="stylesheet" href="/_next/static/chunks/site.css" data-precedence="next"/>

<!-- What reaches the browser -->
<style data-inlined="site.css">body{…}</style>
<link rel="stylesheet" href="/_next/static/chunks/site.css" data-precedence="next" media="print"/>
```

The browser test caught one thing before it went live: the CSS points to its fonts with relative paths (`../media/inter.woff2`). Inside the page, those resolve against the page's address and the fonts went missing. The server now turns them into absolute paths.

## Step 5: a lighter integration grid

The home page and the integration list show all 93 integration cards. Every card is in the page twice: as HTML, and again in the data React uses to start the page. The home page was about 390 KB before compression.

- **Icons:** the system logos were drawn into every page as SVG paths, up to 4 KB each. They now come from one shared file that the browser caches for a year, and each card only references its icon:

```html
<span class="mark icon" style="color:#ff8700">
  <svg viewBox="0 0 24 24" fill="currentColor"><use href="/icons-b0dd630f05.svg#typo3"/></svg>
</span>
```

- **Image addresses:** each card screenshot came with a list of nine sizes, each containing the full CMS address. Now there are seven sizes and a short path on the site (`/cms/…`). That path only accepts plain image file names, so nothing else of the CMS can be reached through it. Our test found that an encoded `../` slipped through the first version.
- **Search words:** each card carried its name, summary and category a second time for the search. The search now reads the card's visible text, and the cards only carry the words you can't see (type of integration, technology, keywords).

![The home page HTML, unpacked: 391 KB before, 280 KB after: markup 174 to 107 KB, React page data 169 to 125 KB, inlined CSS 48 KB](/news/website-speed/home-html-parts-800x288.svg)

With Brotli, the home page now arrives as **41 KB instead of 72 KB**, stylesheet included. We compared screenshots of the grid before and after: it looks the same, down to a few anti-aliased pixels at icon edges.

![What the home page sends before the first paint: 83 KB at the start, 57 KB with Brotli, 59 KB with the stylesheet inlined, 41 KB today](/news/website-speed/home-first-paint-bytes-800x412.svg)

## Results

| Page | LCP before | LCP today | Sent before the first paint |
|---|---|---|---|
| Home | 0.79 s | **0.39 s** | 83 KB → 42 KB |
| Integrations | 0.78 s | **0.39 s** | 82 KB → 41 KB |
| Pricing | 0.75 s | **0.38 s** | 32 KB → 28 KB |
| FAQ | 0.73 s | **0.37 s** | 28 KB → 24 KB |
| News | 2.10 s | **0.82 s** | 36 KB → 30 KB |
| TYPO3 | 0.78 s | **0.38 s** | 37 KB → 30 KB |
| HubSpot | 0.77 s | **0.38 s** | 43 KB → 32 KB |

Real loads on a slow phone connection, median of five loads. "Before the first paint" means the HTML and the stylesheet, compressed.

In Lighthouse, the main pages score **96 to 98** on mobile; integrations went from 96 to 98.

## What's left

Where does a phone's time go now? The HTML hardly matters any more: parsing it takes about 50 ms. Most of the time goes to running React and Next.js and to placing everything on the page.

![Where a phone's processor time goes: running scripts 0.60 s, style and layout 0.47 s, other 0.73 s, parsing HTML and CSS 0.05 s](/news/website-speed/home-main-thread-800x320.svg)

The next ideas, should we want 99 or 100:

- **`content-visibility: auto`** for the cards further down, so the browser places them only when you scroll near them.
- **A CDN in front of the site**, with servers in Zurich instead of Amsterdam and Early Hints that reach the browser.
- **Real-user data.** Google's PageSpeed Insights and the Core Web Vitals in Search Console show how fast the site is for actual visitors, without the noise of a single test machine.

Do you want to know how fast your own multilingual website is? [Talk to us](https://www.supertext.com/en/contact).
