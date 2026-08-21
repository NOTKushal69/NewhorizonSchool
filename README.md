# New Horizon Awasiya Secondary School — website

A [Next.js](https://nextjs.org) site with a MySQL-backed admin panel for
managing the **Notices** page: log in at `/admin`, add/edit/delete notices,
and they show up instantly on the public `/notices` page.

## What was added

- **MySQL database** (`schema.sql`) — an `admins` table and a `notices` table.
- **Admin login** at `/admin/login` — email + password, session kept in a
  secure, httpOnly cookie (JWT), valid for 7 days.
- **Admin dashboard** at `/admin` — add, edit, delete, pin, and
  publish/unpublish notices. Protected by middleware: you're redirected to
  the login page if you're not signed in.
- **Gallery uploads** at `/admin/gallery` — upload photos (JPG/PNG/WEBP/GIF,
  up to 8MB) straight from the admin panel; they appear immediately on the
  public `/gallery` page and the homepage's gallery preview. Delete photos
  from the same screen.
- **Events** at `/admin/events` — add, edit, delete, publish/unpublish
  events. Shown on the public `/events` page and a homepage widget.
- **Videos** at `/admin/videos` — paste any YouTube link to add a video;
  publish/unpublish or delete. Shown on the public `/videos` page and
  embedded on the homepage.
- **Homepage image slider** at `/admin/slider` — upload photos that appear
  as an auto-rotating banner (with arrows and dots) near the top of the
  homepage.
- **Homepage popup** at `/admin/popup` — turn the announcement popup on/off,
  and replace its image, without touching code. Shown once per browser
  session when enabled.
- **About Us content** at `/admin/about` — edit the intro, history,
  mission, vision, principal's message/name, homepage quote, and the
  Students/Teachers/Programs/Established stats shown on `/about` — no code
  changes needed to update this text.
- **Contact & admission forms send via WhatsApp** — submitting either form
  opens WhatsApp with the details pre-filled, ready to send to the school's
  number (set in `src/lib/school.ts` as `whatsappNumber`). This is the
  practical free approach — see the note in that file for why a fully
  silent, automatic WhatsApp send isn't realistically free (it needs Meta's
  paid, approval-gated WhatsApp Business API).
- **Public API** at `/api/notices`, `/api/gallery`, `/api/events`,
  `/api/videos`, `/api/about`, `/api/slider`, and `/api/popup` — return published data as
  JSON, used by the public pages (and available if you ever want a mobile
  app or another frontend to read the same data).
- Passwords are hashed with **bcrypt**, never stored in plain text.

Nothing on the rest of the site (Academics, Facilities, etc.) was changed —
Notices, Gallery, Events, Videos, the homepage slider, and About Us content
all became admin-manageable and DB-driven.

## 1. Install dependencies

```bash
npm install
```

This pulls in the new backend packages (`mysql2`, `bcryptjs`, `jose`) along
with everything the site already used.

## 2. Set up MySQL

Create the database and tables:

```bash
mysql -u root -p < schema.sql
```

This creates a `newhorizon_db` database with `admins` and `notices` tables,
and inserts three starter notices so the page isn't empty.

If you're on shared hosting (cPanel, Plesk, etc.), your host usually gives
you a database name/user already — just run the contents of `schema.sql`
in phpMyAdmin instead, or against whatever database your host provisioned
(adjust the `CREATE DATABASE` line/database name to match).

## 3. Configure environment variables

A `.env` file is already included with working defaults and a randomly
generated session secret, so the app runs out of the box for local testing.
**Before you deploy this for real, open `.env` and update:**

- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` — to match your real MySQL
  server/database.
- `ADMIN_PASSWORD` — set your own password before running the seed command
  below.
- `JWT_SECRET` — fine to keep, but you can regenerate with
  `openssl rand -base64 48` if you want a fresh one.

(`.env.example` is the template if you ever need to recreate it.)

## 4. Create the admin login

```bash
npm run seed:admin
```

This reads `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`,
hashes the password with bcrypt, and inserts (or updates) that admin
account in the database. Re-run it any time to reset the password — just
change `ADMIN_PASSWORD` in `.env` first.

### Ready-to-use admin login (as pre-filled in `.env`)

```
URL:      /admin/login
Email:    admin@newhorizon.edu.np
Password: NH94-rMEk7CQy6O!
```

**Change this password** (edit `ADMIN_PASSWORD` in `.env`, then re-run
`npm run seed:admin`) before the site goes live publicly.

## 5. Run it

```bash
npm run dev
```

Visit `http://localhost:3002`:
- Public notices: `/notices`
- Admin login: `/admin/login`
- Admin dashboard (after logging in): `/admin`

## Deploying to a real server

**Deploying to shared cPanel hosting (e.g. a Nepali host like Babal.host)?**
See `DEPLOY-CPANEL.md` — it walks through the specific build/upload steps
cPanel's Node.js App feature needs.

For any other always-on Node host (VPS, Railway, Render, etc.):

1. Provision a MySQL database (most hosts — cPanel, DigitalOcean, Railway,
   PlanetScale, etc. — give you host/user/password/database name).
2. Run `schema.sql` against it.
3. Set the same environment variables from `.env` in your host's
   environment variable settings (don't upload `.env` itself to a public
   git repo — it's already excluded via `.gitignore`).
4. Build and start:
   ```bash
   npm run build
   npm run start
   ```
5. Run `npm run seed:admin` once against the production database (or run it
   locally pointed at the production `DB_*` values) to create your real
   admin login, then change the password from the `.env` value.
6. Put the app behind HTTPS (Vercel, a reverse proxy like Nginx with
   Let's Encrypt, etc.) — the session cookie is marked `secure` in
   production, so login won't work correctly over plain HTTP.

## Notes

- Notice dates are stored as plain text in the Bikram Sambat format used
  across the rest of the site (e.g. `2083-01-15`), matching how the
  original static data was written — not a real Gregorian date.
- The "Published" checkbox lets you draft a notice without it showing on
  the public site yet; uncheck it to hide a notice without deleting it.
- Gallery uploads are saved to `/public/uploads/gallery` on the server's
  disk. This works great on a normal always-on Node host (a VPS, a cPanel/
  Plesk Node.js app, Railway/Render, etc.). It will **not** persist on
  serverless platforms with an ephemeral/read-only filesystem (e.g.
  Vercel's default deployment) — on those, uploaded photos would disappear
  on the next deploy. If you plan to host there, swap the upload logic in
  `src/lib/uploads.ts` for an object storage service (S3, Cloudinary, etc.)
  instead of local disk.
- The admin area currently shares the site's public header/footer for
  simplicity. If you'd like a distraction-free admin layout instead, that's
  a small follow-up.
