# Uploaded React UI/UX reference — integration notes

Source: user-uploaded `local_service_pricing_tools.tsx` (complete original file; 390,667 characters).

## What was compared

The uploaded design defines the same 10 calculator categories as the official site:
- Cake
- Salon
- House cleaning
- Plumber flat-rate
- Bakery
- Restaurant menu
- Dental treatment cost
- Toy store retail/margin
- Commercial cleaning
- Freelancer hourly rate

All 10 example/default input values were checked against the current `main` branch calculator pages. The numeric defaults match. The calculation approaches/formulas also align with the existing calculator engine at a high level.

## Differences and integration constraints

1. The uploaded file is a React + Tailwind single-page application. The official site is currently a static multi-page HTML/CSS/vanilla-JS site. Do not replace the production site with this TSX file as-is.
2. Keep the existing 10 public calculator URLs and their separate indexable pages.
3. Preserve every current page's title, meta description, canonical, H1/H2 copy, article content, examples, FAQs, structured data, internal links, labels, form names/IDs, validation, and existing `assets/calc.js` calculation source unless a separately researched change is approved.
4. Port the visual system/components into the existing stack, or deliberately migrate the full site only after proving route, SEO, accessibility, and calculator parity. Do not introduce a second calculation engine as the production source of truth.
5. The React reference offers additional currencies (CAD, AUD, CHF, JPY, AED). The official site currently offers USD, PKR, EUR, GBP and changes the symbol only; it does not perform FX conversion. Do not silently add or imply currency conversion.
6. Keep the existing page-specific calculator inputs and output semantics. The reference can inform layout, interaction styling, category icons, search/filter, result visualization and responsive behavior, but must not silently redefine the business calculations.
7. The reference currently presents all tools inside one interactive app. Use it as a design reference, not as permission to collapse the 10 SEO landing pages into one URL.

## Required QA before integration/merge

- Verify all 10 calculator pages still load at their original URLs.
- Compare each calculator's input names, default values, min/step constraints, validation, formula and output against current `assets/calc.js`.
- Test calculations with default values and edge cases (zero, negative, percentage at/above 100, required positive quantities/hours).
- Verify mobile/desktop layout, keyboard navigation, labels, focus states, copy/reset actions and accessible names.
- Confirm sitemap, robots, canonicals, metadata, JSON-LD, internal links and existing content remain intact.
- Run the existing test suite and a complete crawl before merge/deploy.

This branch contains the reference source and notes only; it is not a production deployment or a claim that the design has already been integrated.
