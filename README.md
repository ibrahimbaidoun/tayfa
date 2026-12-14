# Tayfa · طايفة

A social app for friend groups in Damascus and Istanbul: plan outings, chat with your crew, post photos, play and split the bill. Eight languages, right to left aware.

Tayfa needs a Supabase project (config.js). Accounts (email or username + password), profiles, crews, crew chat, photo posts, likes, comments, report and block, notifications, the party game (bots fill in when fewer than 4 play), the outing wheel, voice rooms and people search all run on it. There is no demo mode any more.

## Run locally

```sh
npx http-server . -p 5233 -c-1
```

Open http://localhost:5233. `test/matrix.html` opens every screen in every language, country and theme and lists any problem.

## Connect Supabase

1. Create a project at supabase.com.
2. SQL Editor → New query → paste `supabase/schema.sql` → Run.
3. Authentication → Sign In / Providers: turn off **Confirm email**, so new accounts can sign in straight away. People sign up with email, full name, username and password, and log in with their email or username.
4. Authentication → URL Configuration → Site URL: the address where Tayfa is published.
5. Project Settings → API: copy the Project URL and the `anon` public key into `config.js`. Never use the `service_role` key in the browser.

Password reset emails need a mail provider: Supabase's built-in mailer only reaches the project's team members. Set one up under Authentication → Emails → SMTP Settings before inviting people.

## Admin panel

Sign in to Tayfa once, then make yourself admin in SQL Editor:

```sql
update public.profiles set is_admin = true
where id = (select id from auth.users where email = 'you@example.com');
```

Settings then shows **Admin panel**: numbers at a glance, open reports (delete the post, ban the person, close the report) and the user list (search, ban, unban). A banned person can still sign in but cannot post, chat, like, comment or create crews; the database enforces this, not only the screen.

## Tests

- `test/fake-supabase.js` stands in for a project when `localStorage.tayfa_fake` is set.
- `supabase/rls-test.cjs` loads the schema into a local Postgres and checks the security rules as different people (members, outsiders, a banned person, the admin).
- In the browser console, `localStorage.tayfa_fake = 'admin'` (or `'user'`, `'banned'`) and a reload run the real-mode screens on a fake in-memory database. Remove it to go back.

## Publish

Push to GitHub and turn on Pages for the `main` branch, root folder.

## v1 live features

- **Notifications.** The database writes one when someone likes or comments on your post, joins your crew or messages it. Unread chat messages collapse into one per crew. The bell in the feed shows the count. With permission, the browser shows them while the app runs in the background. Push to a closed app would need a Web Push server, which v1 does not have.
- **Sounds.** Short tones made in the browser (no sound files), with a switch in Settings.
- **Games.** "Who among us?" is played live by the crew: whoever is in the lobby plays, the starter hosts, and everyone votes each round. The outing wheel picks someone from the crew.
- **Voice rooms.** Each crew has a room. Audio goes directly between devices (WebRTC); nothing passes through or is stored on the server. Only STUN is configured, so some people on strict mobile networks may not connect until a TURN server is added in `live.js` (`ICE`).
- **Explore.** Search people by name or username and invite them to your crew.

Games and rooms use private Realtime channels named `crew:<id>:game` and `crew:<id>:room`; the policies at the end of `schema.sql` let only that crew's members join them. `supabase/rls-test.cjs` checks this together with the rest of the access rules (18 checks).

## Owner dashboard

`admin.html` is a separate dashboard for the owner and admins: stats and a 14-day chart, people (ban, make admin), posts, messages, comments, reports, crews, announcements to everyone, app settings (maintenance mode, closed sign-ups, a banner on the feed) and a log of every admin action. Maintenance mode hides the app for non-admins in the interface; it is not enforced on database writes.
