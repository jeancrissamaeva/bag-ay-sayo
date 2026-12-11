# Bag-ay Sa'yo — Bags & Leather Goods

> **Made to be carried your way.** *Carry what suits you.*

An editorial e-commerce storefront celebrating Filipino craftsmanship—pairing handwoven *inabel*, *abaca*, *solihiya*, and *capiz* shell accents with supple leather goods made to be affordable, personal, and enduring.

---

## Features

- **Curated Collection & Category Filtering** — Bags starting at ₱300 and personalized leather tags at ₱200 across Totes & Crossbodies, Satchels & Work, Women's, Men's & Unisex, and Tags & Charms.
- **Custom Leather Tag Studio** — Live monogram preview with 12 signature leather shades, 6 emblems (Sun, Shell, Star, Flower, Heart, dynamic First Letter) plus a No Design option, 5 lettering fonts, and a 25-character limit.
- **Promotions & Checkout Experience** — 30% off your first purchase when you create an account with a ₱2,000 minimum spend, a free Filipino bag charm at ₱1,000+, guest or account checkout, city-tiered shipping minimums, and instant email order tracking confirmation.
- **Interactive Philippine Store Network Map** — Custom SVG cartographic archipelago map with physical branch details and Google Maps directions across **Manila** (SM Mall of Asia, Cubao, Makati), **Cebu**, **Davao**, and **Cagayan de Oro**.
- **Lookbook & Craft Lightbox** — High-resolution full-photo popups showcasing Filipino weavers, leathercrafters, packaging, and heritage materials.

---

## Local Development

```bash
# Install dependencies
npm install --legacy-peer-deps

# Start the development server on port 3000
npm run dev

# Build static production files to ./dist
npm run build
```

---

## Deploying to GitHub Pages

This repository includes an automated workflow at `.github/workflows/deploy.yml` configured to build with `npm install --legacy-peer-deps` and publish `./dist` directly to GitHub Pages (`vite.config.ts` uses `base: './'` so all assets resolve cleanly under a subpath).

1. Push this project to a GitHub repository with a `main` branch.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Every push to `main` (or manual run via the **Actions** tab) builds `./dist` and deploys your storefront live.

---

## Built With

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- Motion & Lucide Icons
