# Family trip survey

Live at **https://www.jessepye.com/family-trip/** once this folder is on `master`/`main`.

Answers go to a Google Sheet you own, through a small Google Apps Script web app.
No server, no account with a form service, free.

## Connect it to a Google Sheet (about 3 minutes, one time)

1. Make a new Google Sheet (type `sheets.new` in your browser). Name it something like "Family trip survey".
2. In the Sheet: **Extensions → Apps Script**.
3. Delete the starter code, paste in everything from [`apps-script.gs`](apps-script.gs), and click **Save**.
4. Click **Deploy → New deployment**. Click the gear next to "Select type" and pick **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**, then **Authorize access** and allow it with your Google account
   (Google shows a "hasn't verified this app" warning for your own scripts: **Advanced → Go to … (unsafe)**).
6. Copy the **Web app URL** (it ends in `/exec`).
7. Paste it into [`config.js`](config.js) between the quotes, commit, push.

Until step 7, the page runs in **preview mode**: everything works, nothing is saved.

Each submission becomes one row on a `Responses` tab: name, travel personality, top 3 picks,
every this-or-that, Yes/Maybe/Nah for each place, timing, distance, budget, must-haves and notes.
If someone sends twice, the later row is their latest answers.

## Changing questions

Questions, places and photos live in [`data.js`](data.js). New questions show up as new columns automatically.
If you edit `apps-script.gs` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

## Photos

All photos are hotlinked from Wikimedia Commons under CC BY / CC BY-SA / public domain,
credited under each picture and in the "Photo credits" list on the last screen.
