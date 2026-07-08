# Entrepreneurs Woods

A startup-news publication built with Next.js and TypeScript. Readers get an animated editorial front end; editors get a full admin panel with a post editor, RSS syndication and audience stats. Everything runs as one app — pages, admin and API routes together — backed by MongoDB.

This is a rewrite of the earlier version of this project, which was split across three apps (a React reader site, a React admin, and an Express API).

## Demo

A full walkthrough of every feature — reader pages, animations, search, admin login, dashboard, post editor, RSS import and subscribers — is in [`demo/entrepreneur-woods-demo.mp4`](demo/entrepreneur-woods-demo.mp4) (about 3 minutes, 1440p).

## Screenshots

**Reader**

| Home — hero | Home — latest grid |
| :---: | :---: |
| ![Home hero](docs/screenshots/home-hero.png) | ![Home latest grid](docs/screenshots/home-grid.png) |

| Topic page | Search |
| :---: | :---: |
| ![Topic page](docs/screenshots/category.png) | ![As-you-type search](docs/screenshots/search.png) |

**Admin**

| Dashboard | Post editor | RSS import |
| :---: | :---: | :---: |
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) | ![Post editor](docs/screenshots/admin-editor.png) | ![RSS import](docs/screenshots/admin-rss.png) |

## Features

**Reader side**

- Home page with a featured story hero, trending ticker, latest grid, topic browser and newsletter signup. Animations are done with GSAP (ScrollTrigger reveals, headline text reveal, parallax covers, count-up stats).
- Article pages with a reading progress bar, share buttons, reading time, view counter and related stories. Article HTML is sanitized before rendering.
- Topic pages with pagination, and search with as-you-type results.
- View counts update as people read, which feeds the "Most read" rankings.

**Admin (`/admin`)**

- Email/password login. Passwords are bcrypt-hashed; sessions use a JWT in an httpOnly cookie.
- Dashboard with post/view/subscriber totals, a posts-by-topic chart and recent activity.
- Post editor with a formatting toolbar, a raw-HTML mode, cover image preview, topic tags and a featured toggle. Posts can be created, edited and deleted (with confirmation), with search and windowed pagination over the full archive.
- RSS import from ten startup publications — INC42, IndianStartupNews, YourStory, ET Startups, TechCrunch, VentureBeat, Sifted, EU-Startups, TechStartups and The Startup Magazine — plus any custom feed. Duplicate titles are skipped, link tags are stripped, and covers come from the article image, feed media tags, or the page's og:image when the feed carries none.
- Newsletter subscriber list.

## Stack

Next.js 16 (App Router, TypeScript) · GSAP 3 · Tailwind CSS 4 · MongoDB with Mongoose · rss-parser + cheerio for feed ingestion.

## Setup

```bash
npm install
cp .env.example .env.local   # fill in MONGODB_URI and JWT_SECRET
node scripts/seed.js         # seeds sample posts, settings and an admin user
npm run dev
```

The site runs at http://localhost:3000 and the admin panel at http://localhost:3000/admin. The seed script prints the admin credentials it creates — change that password before deploying anywhere public.

## Layout

```
app/(site)/         reader pages: home, post/[id], category/[slug], search
app/admin/          login + the gated panel (dashboard, posts, rss, subscribers)
app/api/            route handlers: auth, posts, categories, rss, stats, newsletter
components/         UI + GSAP animation helpers
lib/                db connection, models, auth, data access
scripts/seed.js     sample-content seeder
```

## Deploying

Deploys to Vercel without changes. Set `MONGODB_URI`, `JWT_SECRET` and `NEXT_PUBLIC_SITE_URL` in the environment, and allow your host's IPs in MongoDB Atlas network access.
