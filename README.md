# antoabraham portfolio

Plain HTML/CSS/JS, no build step. Deploy on Vercel:

1. Create a new GitHub repo (e.g. `portfolio`) and upload everything in this folder.
2. On vercel.com: Add New → Project → import the repo → Framework preset "Other" → Deploy.
3. After the first deploy, tell Claude your domain so every link-preview image (og.jpg on the home page, og-efpip/orgee/pulse/ba/resume.jpg on the other pages) uses the full URL.

Pages: `/` home · `/efpip` · `/orgee` · `/pulse` · `/ba` (BA toolkit) · `/resume`

After deploying, turn on **Analytics** in the Vercel project (Analytics tab → Enable). The pages already include the loader, which only runs on the live site.

Share a role-specific link: `/?role=ba`, `/?role=pa` or `/?role=da`.


## Before going live (2 minutes)
After the first Vercel deploy you get an address like `antoabraham.vercel.app`.
Replace the text `SITE_URL` with that address in **sitemap.xml**, **robots.txt** and **Anto_Abraham.vcf** (or ask Claude to do it).
Then in Google Search Console: add the site, and submit `https://<your-address>/sitemap.xml` so Google can find it.
`404.html` is served automatically by Vercel for any page that doesn't exist.
