# Deploying to cPanel / Passenger Node.js hosting (e.g. Babal.host)

Most Nepali shared hosts (Babal.host, ProtozoaHost, Himalayan Host, etc.)
run Node.js apps through cPanel's **"Setup Node.js App"** feature, powered
by Passenger. It expects a self-contained `server.js` it can start
directly and a `PORT` it reads from an environment variable it sets for
you — not `npm run dev`/`npm start` like on your own PC.

`next.config.ts` in this project is already set to `output: "standalone"`,
which makes Next.js produce exactly that kind of self-contained server.
Follow the steps below to package and upload it.

## 1. Build the app on your own computer first

You can't run `npm run build` inside cPanel's file manager, so do this on
your PC (where you've already run `npm install` and set up `.env`):

```bash
npm run build
```

This creates a `.next/standalone` folder — a trimmed-down, self-contained
copy of your app (its own `node_modules`, `server.js`, etc.).

## 2. Assemble the folder you'll upload

The standalone build doesn't automatically include your static assets, so
copy two more things into it:

```bash
# from the project root, after `npm run build`:
cp -r public .next/standalone/public
mkdir -p .next/standalone/.next
cp -r .next/static .next/standalone/.next/static
```

Also copy these into `.next/standalone/` (they're not auto-included):
- `.env` (with your real production DB/JWT/admin values — see step 5)
- `schema.sql` (only needed once, for the database import step)

If you've already uploaded gallery photos or homepage slides in a previous
deploy, also copy your existing `public/uploads/gallery` and
`public/uploads/slider` folders from the live server into the new upload —
don't let a fresh deploy overwrite them with empty folders.

Now `.next/standalone/` contains everything the live site needs:
`server.js`, `public/`, `.next/static/`, `node_modules/`, `.env`.

## 3. Upload it to cPanel

Zip the contents of `.next/standalone/` (the files *inside* it, not the
folder itself) and upload via cPanel's **File Manager** into the folder
you'll point the Node.js app at (commonly something like
`nodeapp/` — not `public_html`, since Passenger serves it, not Apache
directly). Extract the zip there.

## 4. Create the Node.js app in cPanel

In cPanel, open **Setup Node.js App** → **Create Application**:
- **Node.js version**: 20 or 22 (whichever is offered)
- **Application mode**: Production
- **Application root**: the folder you uploaded to (e.g. `nodeapp`)
- **Application URL**: your domain (e.g. `newhorizonpalpa.edu.np`)
- **Application startup file**: `server.js`

Click **Create**. cPanel will show a "Run NPM Install" button — click it
once just in case, though the standalone build already bundles what it
needs.

## 5. Set environment variables

Still on the Node.js App page in cPanel, add these environment variables
(same values as your local `.env`, but with **real production values** —
don't reuse the sample password):

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=<the MySQL user cPanel creates for you>
DB_PASSWORD=<its password>
DB_NAME=<the MySQL database name cPanel creates for you>
JWT_SECRET=<a long random string — generate a new one>
ADMIN_NAME=Administrator
ADMIN_EMAIL=<your real admin email>
ADMIN_PASSWORD=<a strong password you choose>
NODE_ENV=production
```

Note: cPanel's MySQL database/username naming usually looks like
`cpaneluser_dbname` — use exactly what cPanel's **MySQL Databases** tool
shows you, not `newhorizon_db` from local testing.

## 6. Create the database and import the schema

In cPanel:
1. **MySQL Databases** → create a database and a user, add the user to
   the database with **All Privileges**.
2. **phpMyAdmin** → select that database → **Import** tab → choose
   `schema.sql` (which you copied in step 2) → Import.
   (Same process you already did successfully in XAMPP.)

## 7. Create the admin login

You need to run one command (`npm run seed:admin`) on the server. Most
cPanel hosts include a **Terminal** app (look for it in cPanel's search
bar) that gives you SSH-like command-line access:

```bash
cd ~/nodeapp   # or wherever you uploaded the app
node scripts/seed-admin.mjs
```

(Note: on the server you don't need `--env-file=.env` if cPanel already
injected the environment variables from step 5 — but it doesn't hurt to
keep it if `scripts/seed-admin.mjs` is present in the uploaded folder.)

If your plan doesn't include Terminal access, ask Babal.host's support to
run that one command for you, or ask them to enable SSH.

## 8. Restart and test

Back in **Setup Node.js App**, click **Restart**. Then visit your domain:
- `/` and `/notices` and `/gallery` should show the live site
- `/admin/login` — sign in with the ADMIN_EMAIL/ADMIN_PASSWORD you set in
  step 5

## Re-deploying after future changes

Every time you change the code:
1. `npm run build` locally again
2. Repeat step 2 (copy `public/` and `.next/static/` into
   `.next/standalone/`)
3. Re-upload the changed files to the same server folder
4. Click **Restart** in cPanel's Node.js App page

Gallery uploads (`public/uploads/gallery`) and homepage slider uploads
(`public/uploads/slider`), along with your `.env` file, live on the server
and should NOT be overwritten by this process — only re-upload the build
output, not those.
