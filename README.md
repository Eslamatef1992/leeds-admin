# Leeds Ceramic Admin

Admin panel for **admin.leedskw.com** (React + Vite).

- Dashboard with catalogue and message stats
- Products: search, filter, create/edit/delete, publish/draft, featured, cover image, gallery/ambience photos, per-product downloads
- Downloads: catalogues, technical sheets, certificates
- Messages from the website contact and enquiry forms
- Site settings: home page texts, about, contact details, social links
- Admin users and password change

```bash
cp .env.example .env.production   # VITE_API_URL=https://back.leedskw.com
npm install
npm run dev      # http://localhost:5174 (uses .env.development -> http://localhost:4100)
npm run build    # static files in dist/
```
