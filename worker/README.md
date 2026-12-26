# GYMMY sync server

A tiny Cloudflare Worker + D1 database that lets the website version of GYMMY save workouts across devices, for more than one person. Free tier is plenty.

Each person has a personal **sync key**. The server stores data under the name attached to that key and never shows one person's rows to another. Keys not on the list can read and write nothing.

## One-time setup (about 10 minutes)

1. **Cloudflare token.** Cloudflare dashboard > My Profile > API Tokens > Create Token > "Edit Cloudflare Workers" template, then add permission *Account > D1 > Edit*. Copy it.
2. **Account ID.** Cloudflare dashboard > Workers & Pages, right-hand side.
3. **Make a key for each person.** Any long random string, 16+ characters, letters and digits only. Example from a terminal: `openssl rand -hex 16`.
4. **Add three GitHub secrets** (repo Settings > Secrets and variables > Actions > New repository secret):
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
   - `GYMMY_KEYS`, in the form `alex:KEY_FOR_ALEX,sam:KEY_FOR_SAM` (name, colon, key; comma between people; names are lowercase letters, digits, `-` or `_`)
5. **Deploy.** Merge to `main`, or run Actions > "Deploy sync Worker" > Run workflow. The first run creates the `gymmy` database and tables. The run's summary shows the **Sync server URL**.
6. **Link each device.** Open the website > gear icon > Cloud sync > paste the URL and that person's key > Save & connect. Then "Copy setup link" and open it on that person's other devices.

Add or remove a person later: edit the `GYMMY_KEYS` secret and re-run the workflow. Removing a name locks them out but leaves their rows in the database.

## Letting new people create their own profile (self-signup)

1. In the app, gear icon > Cloud sync > **Invite people** > **Copy link**. Only owners (people in `GYMMY_KEYS`) see this button.
2. Send the link to everyone you want to invite. It works for any number of people (up to the limit below) and expires after 7 days. It contains no key, but anyone who has it can join, so only share it with people you trust.
3. They open the link and type a name, and the app makes their key. They save it in a password manager.

Optional shared code: add a GitHub secret `GYMMY_INVITE` (**10+ characters**, shorter is ignored) and re-run "Deploy sync Worker". Anyone with that code can sign up, with no expiry, from Settings > **Create a new profile**. To turn it off, delete the secret and re-run the deploy.

Up to 20 self-signup profiles. To cancel every invite link, run `DELETE FROM invites;` in the D1 console. People already signed up keep working. To remove someone: Actions > "Deploy sync Worker" > Run workflow, type their name in `remove_user`. That deletes the profile and all its data. Only a hash of each self-signup key is stored, so a lost key cannot be recovered.

## Lock-screen rest alerts

Nothing to set up: deploy the Worker, then each person turns alerts on in the app (Settings > Alerts when your phone is locked). On iPhone the app must be opened from the Home Screen, iOS 16.4 or later.

When a rest starts, the app tells the server how long to wait. The server keeps that phone's timer (a Durable Object, free plan is enough) and sends a push when it ends. The signing key makes itself on first use and sits in the `config` table; deleting it means everyone has to turn alerts on again.

## Reviewing suggestions

The app has a suggestion bar (Workout home and Exercises). Each idea lands in the `suggestions` table with the person's name. To read them: Cloudflare dashboard > Storage & Databases > D1 > `gymmy` > Console, then:

```sql
SELECT datetime(created/1000,'unixepoch') AS sent, user, kind, text FROM suggestions ORDER BY created DESC;
```

Up to 200 per person, 500 characters each. An idea typed offline, or before cloud sync is connected, waits on that device and sends later.

## Notes
- A lost key cannot be recovered, but you can issue a new key for the same name and the data stays.
- Writes are last-write-wins per item. Two devices for one person can be used freely; the app refreshes when you switch back to it.
- Check the API locally: `node --test worker/test/handle.test.js`
