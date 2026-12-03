# BarupPlay direct-audio download feature

This patch adds a downloader for direct audio-file URLs from domains you own or are
authorized to use. It does not extract audio from Spotify, YouTube, or other streaming
services, and it does not bypass DRM or download restrictions.

## 1. Replace the API route

Replace your existing file:

`src/app/api/download/route.ts`

with the `route.ts` in this package.

## 2. Add the new component

Copy:

`src/components/DirectAudioDownloader.tsx`

into your project at:

`src/components/DirectAudioDownloader.tsx`

## 3. Add the component to the home page

At the top of `src/app/page.tsx`, add this import:

```tsx
import DirectAudioDownloader from "@/components/DirectAudioDownloader";
```

Find this line near the end of the hero/search section:

```tsx
            {/* Song result + player */}
```

Immediately BEFORE that comment, add:

```tsx
            {activeTab === "home" && <DirectAudioDownloader />}
```

Keep the existing Spotify search and player code unchanged.

## 4. Configure approved audio hosts

The API deliberately refuses arbitrary hosts. This protects your Vercel server from
being used to fetch private/internal URLs.

Add an environment variable in your local `.env.local` and in Vercel Project Settings
-> Environment Variables:

```env
BARUPPLAY_DOWNLOAD_HOSTS=cdn.yourdomain.com,files.yourdomain.com
```

Replace those example hostnames with the exact HTTPS hostnames that serve audio files
you own or are permitted to distribute. Do not include `https://`, paths, or wildcards.
After changing Vercel environment variables, redeploy.

For example, if your permitted audio files are served from `media.example.com`, use:

```env
BARUPPLAY_DOWNLOAD_HOSTS=media.example.com
```

Only direct audio-file URLs from these approved hosts will be accepted. Redirects are
rejected; use the final direct file URL. Files are limited to 100 MB.

## 5. Test

Run:

```powershell
npm run build
```

Then test with a direct HTTPS link to an audio file hosted on one of the approved
domains. A Spotify track URL is not a direct audio file URL and will not download.

Finally commit and push:

```powershell
git add src/app/api/download/route.ts src/components/DirectAudioDownloader.tsx src/app/page.tsx
git commit -m "Add approved direct audio downloads"
git push origin main
```
