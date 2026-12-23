# Bombardier Mail – Gmail clone (demo)

A Bombardier-branded, Gmail-style webmail demo: inbox, left nav with **Compose**, a bottom-right compose window, and a **Sent** folder. Signed-in identity is `firas.abou-shamalah@bombardier.com`; the Bombardier logo is used for the header and the account avatar.

> **Email sending is mocked.** Clicking **Send** never contacts a mail server, API, or any network endpoint. Messages are stored in the browser (localStorage) under the **Sent** folder and the standard "Message sent" toast is shown. **Nothing is actually delivered.**

> **Works fully offline.** All assets (logo, styles, scripts) are baked into the image; system fonts are used. No CDN, API, or SMTP calls are made at runtime.

## Prerequisites

- Docker 20.10+ with the Compose plugin (`docker compose version`).

## Run (one command)

```bash
docker compose up --build
```

Then open <http://localhost:8080>.

Without Compose:

```bash
docker build -t bombardier-gmail-clone .
docker run --rm -p 8080:80 bombardier-gmail-clone
```

Stop with `Ctrl+C` (or `docker compose down`).

## Demo click-through

1. Open <http://localhost:8080> – header and avatar show the Bombardier logo, signed in as `firas.abou-shamalah@bombardier.com`.
2. Click **Compose** (bottom-right window opens).
3. Enter a recipient, subject, and body. The Bombardier signature block shown under the body is appended automatically on send.
4. Click **Send** – the "Message sent" toast appears.
5. Open **Sent** in the left nav and click the message to view it, signature included.

## Mock data

`public/mock-data.js` deterministically generates ~445 mock emails on every load (seeded PRNG, no network): ~250 in Inbox, plus All Mail, Spam, Trash, Starred, Important, Snoozed, 40 Sent and 5 Drafts, tagged with labels (Security, Flight Ops, Engineering, Leadership, HR & Benefits, Finance, Vendors, Facilities). The list paginates 50 per page and the search box filters live. Only messages you send from the compose window persist (localStorage).

## Stack

Static HTML/CSS/vanilla JS in `public/`, served by nginx (`Dockerfile`, `nginx.conf`). No build step or dependencies. To develop without Docker, serve `public/` with any static server, e.g. `python3 -m http.server -d public 8080`.
