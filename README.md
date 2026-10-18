# AlbionTheory Next.js project

The AlbionTheory site uses the Next.js App Router. The production build prerenders the content pages. Images and fonts are served from local files.

## Run locally

Install Node.js 20.9 or later. From this folder, run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

To test the production build:

```sh
npm run build
npm start
```

## Edit the site

| Location | What to edit |
| --- | --- |
| `content/routes.json` | Route paths, titles, descriptions, and template names |
| `content/*.html` | Page content and shared footer |
| `components/SiteHeader.js` | Shared navigation and services menu |
| `components/PageInteractions.js` | Carousels, accordions, scrolling, and form submissions |
| `app/site-1.css`, `app/site-2.css` | Stylesheets carried over from the static site |
| `app/project.css` | Navigation and project-specific style overrides |
| `public/` | Images and fonts |

The templates retain the original page markup and compiled CSS classes to preserve the layouts and effects. Use `app/project.css` to add new custom styles.

## Supabase form submissions

1. Apply `supabase/migrations/20261211000000_create_submissions.sql` in the Supabase SQL Editor or through your migration workflow.
2. Set `SUPABASE_URL` to the project URL and `SUPABASE_SECRET_KEY` to a server secret key in `.env.local` and your deployment environment. Existing projects can use `SUPABASE_SERVICE_ROLE_KEY`. Keep both keys server-side.

The Contact Us and Careers forms write to `contact_submissions` and `job_applications`, respectively. Each CV is stored as bytes with its original filename in the same row as the application. Applicants can select a PDF, DOC, or DOCX up to 3 MB.

The server derives `os_type` from the request user agent. On Vercel, it reads `x-real-ip`, `x-vercel-ip-country`, and `x-vercel-ip-city` from the platform. For self-hosting, set `TRUST_SUBMISSION_PROXY=1` only when your proxy supplies these headers, overwrites incoming copies, and blocks direct access to the origin. Fields are stored as null when the corresponding metadata is unavailable.
