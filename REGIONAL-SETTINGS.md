# Language and currency controls

The top bar offers English, Arabic, Russian, Turkish, German, Dutch, Azerbaijani, Georgian, Italian, French and Ukrainian. The logo is centered between the delivery note and regional controls on desktop, and between the language and currency controls on mobile. Search and reservation controls remain in the navigation row below it.

All eleven languages have indexable server-rendered public pages. English uses the unprefixed path; other languages use `/ar`, `/ru`, `/tr`, `/de`, `/nl`, `/az`, `/ka`, `/it`, `/fr` and `/uk`. The URL determines the page language independently of cookies or visitor location. Language switching preserves the current page, query and fragment. Arabic uses RTL. Currency preferences remain separate, and stored vehicle identities and numeric rates are unchanged.

Public copy is stored in `public/locales/*.json`; page-specific titles and descriptions are in `data/seo-metadata.json`. Translations combine existing local copy, machine translation and targeted corrections. Independent native-speaker review has not been performed. New pages and substantive English copy edits need corresponding dictionary and metadata updates. The shared dictionary builder preserves additional guide and SEO entries.

The canonical domain is `https://www.dubailuxurycarrentals.ae`, matching Vercel's existing redirects. Every public language page has a self-canonical and reciprocal language alternates, with English as `x-default`. UAE business information, Dubai locality and AED base currency describe the service destination without restricting international visitors. The sitemap index at `/sitemap.xml` links to eleven language sitemaps under `/sitemap/{language}.xml`. Private administration and booking pages remain outside the sitemap and carry noindex metadata. Public pages allow indexing. `robots.txt` is intentionally absent and returns 404; `/llms.txt` describes the public catalogue and booking limitations.

The Search Console verification token is defined in the root metadata. Metadata is included in the initial HTML head. This project does not manage or alter the weddingcakes.ae verification token.

## Verified exchange rates

AED, USD, GBP, EUR, CAD, RUB, TRY, AZN, GEL and UAH are enabled. Following the user's authorization, a verified snapshot dated 15 September 2026 was downloaded from ExchangeRate-API. All ten conversions have been checked in the browser.

`src/lib/exchange.ts` fetches the fixed ExchangeRate-API AED endpoint on the server, with 24-hour revalidation and a three-second timeout. It rejects missing/nonfinite/nonpositive rates, an incorrect base currency and timestamps more than 72 hours from the current time. Provider failure falls back to the checked local snapshot with its original date. `node scripts/update-exchange-rates.mjs` refreshes that fallback snapshot. The top bar shows the rate date and provider attribution for foreign currencies. Conversions are estimates; the final quote remains AED.

All underlying catalogue rates and reservation data stay in AED. Price displays and price-filter input conversion use the selected currency when its verified rate exists. Original AED filter values remain in the URL, and location option values remain the canonical stored names. Administrative pricing and enquiry messages use the stored AED values.

## Checks

`node scripts/test-language-browser.mjs` covers language routes, direction, centered logo, responsive widths, menu access, currency values, query preservation, and the removal of location hero images. `node scripts/test-language-seo.mjs --all` crawls every language sitemap and checks response status, initial-head metadata, canonicals, alternates, verification and indexing. `SEO_BASE_URL` can target the production domain for read-only verification. Both default to the reserved loopback address.

Existing unit tests cover catalogue selection, booking, authentication and upload boundaries. Production dependency patches are included in the lockfile. Advisory and credential-pattern scans have limited coverage and do not establish complete security or translation accuracy.

Location pages use a text-only introductory hero. Occasion pages retain their imagery. Location, occasion and event guidance is translated through the same dictionaries as the rest of the public site.
