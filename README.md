# Local Service Pricing Tools

Static site. No build step, no external CDN, fonts or images. Deploy the
contents of this folder to any static host.

## Domain

Live domain: `https://pricemyservice.app` (registered 2026-12-26 via GitHub
Student / Name.com, expires 2027-12-26, auto-renew OFF, renewal $26.99).
Canonical, Open Graph, sitemap and robots URLs all use this domain.
Hosted on GitHub Pages (repo zawarhaider941-dev/pricemyservice, branch main,
root). `CNAME` file pins the custom domain. Submit
`https://pricemyservice.app/sitemap.xml` in Google Search Console.

## Structure

- `index.html` - home page listing all tools
- `<tool-slug>/index.html` - one calculator page per tool (10 tools)
- `about/`, `privacy/`, `contact/` - author and policy pages
- `404.html`, `sitemap.xml`, `robots.txt`
- `assets/style.css`, `assets/calc.js` - shared styles and calculator engine
- `tests/` - Node calculator tests and a Python site validator (not needed in production)

## Tests

```
node tests/calculators.test.js
python3 tests/validate_site.py
```

## Notes

- Currency selector (USD default, PKR, EUR, GBP) changes the symbol only;
  amounts are never converted.
- Calculator starting values are labelled examples, not market prices.
- The dental estimator is cost only and gives no medical advice.
- Author: Zawar Haider, web designer and front-end developer - https://zawar.me/

## Live tools

Free calculators at [pricemyservice.app](https://pricemyservice.app/):
[cake pricing](https://pricemyservice.app/cake-pricing-calculator/),
[cleaning pricing](https://pricemyservice.app/cleaning-pricing-calculator/),
[house cleaning price](https://pricemyservice.app/house-cleaning-price-calculator/),
[salon pricing](https://pricemyservice.app/salon-pricing-calculator/),
[plumber flat rate](https://pricemyservice.app/plumber-flat-rate-calculator/),
[pressure washing pricing](https://pricemyservice.app/pressure-washing-pricing-calculator/),
[freelancer hourly rate](https://pricemyservice.app/freelancer-hourly-rate-calculator/).
Printable asset: [cake pricing worksheet](https://pricemyservice.app/cake-pricing-worksheet/).
