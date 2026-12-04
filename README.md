# Cinema Cut Pro website

A responsive Bengali-first launch and feedback website for Cinema Cut Pro, built with Vite. The official icon is sourced from the icon pack supplied in Google Drive.

## Run locally

```sh
npm install
VITE_SUPABASE_URL=https://wbkxirnjyhsuvfieupnq.supabase.co \
VITE_SUPABASE_ANON_KEY='<Supabase publishable key>' \
npm run dev -- --host 0.0.0.0
```

The public publishable key is safe for browser use; never expose a Supabase `service_role` or secret key in client code. Vercel project `cinema-cut-pro` has its public `VITE_SUPABASE_*` environment variables configured for production, preview, and development.

## Feedback, reviews, replies, and reactions

Feedback is sent directly to Supabase project `cinema-cut-pro` in the `ap-south-1` region. The private `public.feedback` table stores category, rating, an optional name, message, and submission time. RLS permits anonymous inserts but not public reads/updates.

Public reviews and one-level replies use `public.app_comments`; visitors can add a star rating to a top-level review, reply to it, and react with one of four emojis per browser. A rate-limit trigger slows rapid posting, and reports are stored privately in `public.app_comment_reports` for moderation. A randomly generated browser key (local storage) helps avoid duplicate reactions and posts; no email or account is collected. New reviews appear publicly immediately. The owner can review reports and hide inappropriate posts from the Supabase dashboard. The database migrations are tracked under `supabase/migrations/`.

## Traffic analytics

`@vercel/analytics` is installed and initialized. In the Vercel project dashboard, open **Analytics** and click **Enable** once. After the next deployment, page views, visitors, referrers, and device/browser aggregates appear in that project's Analytics dashboard. Vercel's connector does not expose the Enable toggle; it must be clicked in the dashboard.

## App download status

The supplied Google Drive ZIP is an icon pack (PNG/SVG artwork and platform icons), not an Android APK. The site intentionally does not present a fake download or distribute the artwork as an installer. Once an official APK is attached to a GitHub Release, set `VITE_ANDROID_APK_URL` in Vercel to that release asset's direct URL (for example, `https://github.com/black-glass-dev/Web-ccp/releases/latest/download/Cinema-Cut-Pro.apk`) and redeploy. The launch card automatically becomes a one-click download button. Publish version, file size, and release notes with the APK.

## Design and research notes

The page follows familiar product-launch patterns from leading video-editor sites: a concise product promise, feature-led storytelling, an interface-inspired visual, a clear platform status, and low-friction feedback. It uses the provided Cinema Cut Pro red/graphite identity and is localized in Bengali with an English toggle. The connected Figma integration validated, but its available file/project access was denied by workspace scope and it does not expose a create-design operation in this session; the production layout is implemented in the website itself.
