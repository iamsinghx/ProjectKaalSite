# Project Kaal

Static GitHub Pages site for Project Kaal and Anil Nagill's portfolio. Serve the repository root with a static HTTP server for local previews. All production paths are relative to the site root. The site has no build or package installation step.

## Media

- The home page features Haven, a Unity environment showcase. The video is a cinematic camera tour. AI concept art, earlier development screenshots and Unity captures are labeled separately.
- The gallery reads media.json. Each Haven image uses a smaller preview, a full-resolution sharp src, and an alternate depth file. Use a matching id for direct links such as media.html#market.
- The optional Media preparation panel previews local files and downloads a JSON manifest. It does not publish files. Review titles, group and kind before committing media.json alongside the files under media/.
- Keep existing images and their alt text aligned when changing the hero. Update the asset version suffixes on all eight pages when changing cached CSS, JavaScript or the manifest.

## Fonts

Barlow and Barlow Condensed are served locally under the SIL Open Font License. Copies of the licenses are in fonts/.
