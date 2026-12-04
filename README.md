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

## Feedback storage

Feedback is sent directly to Supabase project `cinema-cut-pro` in the `ap-south-1` region. The `public.feedback` table stores a category, rating, optional name, message, and submission time. RLS allows anonymous inserts only; public reads and updates are not granted. The SQL migration was applied through Supabase.

## App download status

The supplied Google Drive ZIP is an icon pack (PNG/SVG artwork and platform icons), not an Android APK. The site intentionally does not present a fake download or distribute the artwork as an installer. Once the official APK and its release URL are available, replace the launch-updates CTA with the verified download link and publish the build's version, size, and safety information.

## Design and research notes

The page follows familiar product-launch patterns from leading video-editor sites: a concise product promise, feature-led storytelling, an interface-inspired visual, a clear platform status, and low-friction feedback. It uses the provided Cinema Cut Pro red/graphite identity and is localized in Bengali with an English toggle. The connected Figma integration validated, but its available file/project access was denied by workspace scope and it does not expose a create-design operation in this session; the production layout is implemented in the website itself.
