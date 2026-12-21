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

## Notes
- A lost key cannot be recovered, but you can issue a new key for the same name and the data stays.
- Writes are last-write-wins per item. Two devices for one person can be used freely; the app refreshes when you switch back to it.
- Check the API locally: `node --test worker/test/handle.test.js`
