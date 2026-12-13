# Tayfa · طايفة

A social app for friend groups in Damascus and Istanbul: plan outings, chat with your crew, post photos, play and split the bill. Eight languages, right to left aware.

Without a Supabase project the app runs as a demo on sample data. With one, sign-in, crews, crew chat, photo posts, likes, comments, report and block are real. Everything else (rooms, games, map, venues, price comparison) is still sample content.

## Run locally

```sh
npx http-server . -p 5233 -c-1
```

Open http://localhost:5233. `test/matrix.html` opens every screen in every language, country and theme and lists any problem.

## Connect Supabase

1. Create a project at supabase.com.
2. SQL Editor → New query → paste `supabase/schema.sql` → Run.
3. Authentication → Emails → Templates → **Magic Link**: put the code in the email body, for example `<p>Your Tayfa code: {{ .Token }}</p>`.
4. Authentication → URL Configuration → Site URL: the address where Tayfa is published.
5. Project Settings → API: copy the Project URL and the `anon` public key into `config.js`. Never use the `service_role` key in the browser.

Reports land in the `reports` table; read them in the Supabase dashboard.

## Publish

Push to GitHub and turn on Pages for the `main` branch, root folder.
