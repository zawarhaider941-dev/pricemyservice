# PriceMyService UI preview

This folder packages the uploaded React/Tailwind interface for a temporary visual and interaction review.

## Important scope

- `src/App.jsx` is copied from `design-reference/local_service_pricing_tools.tsx`; the UI component and its calculator implementation are not rewritten.
- The package, Vite entrypoint, Tailwind/PostCSS config and base CSS are build support only.
- The preview page has `noindex,nofollow` metadata and is not the production website.
- The existing static production site, canonical URLs, SEO copy, schema, sitemap, and original `assets/calc.js` remain untouched on `main`.

## Before production integration

Compare all ten outputs and validation rules against the current static calculators. Keep each existing canonical calculator URL and its complete article sections, formulas, examples, FAQs, internal links and metadata. Do not make production changes based only on this isolated UI preview.
