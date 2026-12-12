# apps
VHS apps landing page and smart download links

## Add an app
1. Add an entry to `apps.json` (slug, name, tagline, icon, android package, ios App Store URL or empty).
2. Put icon/screenshots in `assets/<slug>/`.
3. `node build.mjs`, then upload the folder (live copy: https://viethancomposite.com/apps/).
Smart link: `/apps/get/<slug>/?utm_source=tiktok&utm_medium=video&utm_campaign=launch`
