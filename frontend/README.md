# Meja Bara: Frontend

The web interface of Meja Bara, a restaurant app for browsing the menu, reserving tables, and ordering food. Built with React 18, Vite 5, and Framer Motion, with a few components from [React Bits](https://reactbits.dev). The interface text is in Indonesian.

The frontend does not work on its own. The menu, packages, tables, and prices are loaded from the Go backend, so the backend and the database must be running first. See the [main README](../README.md) for the database and backend setup.

## Requirements

- Node.js 18 or later
- The backend running at `http://127.0.0.1:8080` (the default `ALAMAT` value)

## Run in development

```bash
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173`.

Requests to `/api` are forwarded to `http://127.0.0.1:8080` by the proxy in `vite.config.js`. If the backend is not running, the page shows "Gagal memuat", because the catalog is fetched from `/api/katalog` before the app is rendered.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the app into `dist/` |
| `npm run preview` | Preview the production build locally |

## Production build

`dist/` contains static files only. The app calls the API with the relative path `/api` and uses a login cookie, so serve `dist/` and the backend from the same address, for example with a reverse proxy that forwards `/api` to the Go server. When the site uses HTTPS, set `HTTPS=1` for the backend.

## Project structure

```
frontend/
├── public/          # Favicon and app icons
├── src/
│   ├── img/         # Dish images (.webp), named after the menu code
│   ├── reactbits/   # React Bits components (RotatingText, CircularText, ScrollVelocity, Magnet)
│   ├── main.jsx     # Loads the catalog, then renders the app
│   ├── data.js      # API helper, catalog data, price format, cooking estimate
│   ├── App.jsx      # Page order and shared state (cart, packages, account, reservation)
│   ├── Nav.jsx      # Navigation bar
│   ├── Hero.jsx     # Home section with the rotating table
│   ├── Buku.jsx     # Menu book (desktop)
│   ├── BukuHp.jsx   # Menu book (mobile)
│   ├── Paket.jsx    # Meal and reservation packages
│   ├── Susun.jsx    # Build your table, bill, and the four order types
│   ├── Reservasi.jsx    # Reservation form
│   ├── PilihMeja.jsx    # Table picker on the floor plan
│   ├── Pembayaran.jsx   # Simulated payment
│   ├── Akun.jsx         # Register, login, and account panel
│   ├── KartuPesanan.jsx # Order card with its status and actions
│   ├── Footer.jsx
│   └── style.css
├── gambar.py        # Script that draws the dish images
├── index.html
└── vite.config.js
```

## Dish images

The images in `src/img` are illustrations drawn by `gambar.py`, not photos. To regenerate them (this overwrites the existing files):

```bash
pip install pillow
python gambar.py
```

Run it from the `frontend` folder. Each image is named after a menu `kode` (`nasi`, `sate`, `rendang`, `soto`, `mie`, `gado`, `cendol`, `jeruk`). To add a new dish, put an image with that dish's code as its name in `src/img`.

## Notes

- Payment is a simulation. No money is charged.
- Fonts (Anton and DM Sans) are installed through `@fontsource`, so no internet connection is needed to load them.