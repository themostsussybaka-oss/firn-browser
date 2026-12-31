# Firn Browser

[Visit the Firn website](https://firnbrowser.pages.dev/) · [Download Firn for Windows or macOS](https://github.com/themostsussybaka-oss/firn-browser/releases/tag/v0.1.9)

This repository contains the public download site. Browser installers are attached to GitHub Releases. Downloads are available for Windows 11 x64, Windows 11 ARM64 and Apple Silicon Macs with macOS 14 or newer. These builds are previews. Review the release notes and checksums before installation.

## Updates

Firn 0.1.2 and later check the signed [release feed](https://themostsussybaka-oss.github.io/firn-browser/updates/stable.json) on GitHub Pages. Downloads come from GitHub Releases. Users of older versions need one manual upgrade. Firn 0.1.9 introduces Gemini visual search, a more compact toolbar, adaptive pinned tabs and bookmark-bar layout, native Mac window controls, and Windows image context-menu downloads. From 0.1.4, choose **Restart to update** after downloading the update.

## Website

Cloudflare Pages serves the public site at [firnbrowser.pages.dev](https://firnbrowser.pages.dev/). GitHub Pages also serves the root of the main branch as a [mirror](https://themostsussybaka-oss.github.io/firn-browser/). Open index.html locally to preview the site.

To update the Cloudflare site, run these commands from the repository root after committing the changes to main.

```sh
out=$(mktemp -d)
git archive --format=tar HEAD index.html style.css site.js assets | tar -x -C "$out"
npx wrangler pages deploy "$out" --project-name firnbrowser --branch main
```

The site uses [Fraunces](assets/fraunces-LICENSE.txt), [Outfit](assets/outfit-LICENSE.txt) and [Caveat](assets/caveat-LICENSE.txt) under the SIL Open Font License.

The background painting is Albert Bierstadt’s *Sunrise, Yosemite Valley* (c. 1870).
