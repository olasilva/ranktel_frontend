# Ranktel – Frontend (React + Vite + Tailwind + React Router)

    npm install
    npm run dev        # http://localhost:5173 (proxies /api to http://localhost:5000, start the backend too)
    npm run build      # outputs dist/

Pages: / (home), /clothing, /shoes, /bags, /accessories, /sale, /product/:slug, /faq, /our-stores, /contact-us, /refund-policy, /returns-exchanges, /privacy-policy, /terms-of-service.
Vercel routes `/api/*` to the backend using `vercel.json` and serves all other paths from `index.html` for client-side routing. For other hosts, proxy `/api` to the backend and rewrite all app paths to `index.html` (e.g. Netlify `/* /index.html 200` or nginx `try_files $uri /index.html`).

Photos go in public/images (file names listed in the README.txt there). Admins can upload JPEG, PNG, or WebP images (up to 5 MB) from the product and latest-update forms; new uploads are stored in the backend's Supabase Storage bucket. Apply the backend's `005_ranktel_image_bucket.sql` migration first. Latest updates are stored by the backend and require its `004_latest_updates.sql` migration when using Supabase. Store pickup is at Shop 12, Muneerat Plaza, Nyanya-Karshi Road, Kurudu; the full address appears during checkout and opens Google Maps. International checkout is paused until destination rates, delivery estimates, and customs terms are confirmed. The FAQ is public; draft policy text is visible only in Admin until approved. `VITE_API_URL` in `.env` sets the Vite development proxy target; production API requests use the same-origin `/api` route.
Set VITE_INVENTORY_APP_URL to the Dranks inventory/staff frontend origin if it differs from https://dranks-frontend.vercel.app.
