# Fern Browser

[Visit the Fern website](https://fernbrowser.pages.dev/) · [Download Fern for Windows or macOS](https://github.com/themostsussybaka-oss/firn-browser/releases/tag/v0.1.10)

This repository contains the public download site. Browser installers are attached to GitHub Releases. Downloads are available for Windows 11 x64, Windows 11 ARM64 and Apple Silicon Macs with macOS 14 or newer. These builds are previews. Review the release notes and checksums before installation.

## Updates

Fern 0.1.2 and later check the signed [release feed](https://themostsussybaka-oss.github.io/firn-browser/updates/stable.json) on GitHub Pages. Downloads come from GitHub Releases. Users of older versions need one manual upgrade. Fern (formerly Firn) 0.1.10 updates product branding and preserves the existing update channel. Gemini visual search, animations, and the compact toolbar remain. From 0.1.4, choose **Restart to update** after downloading the update.

## Website

Cloudflare Pages serves the public site at [fernbrowser.pages.dev](https://fernbrowser.pages.dev/). GitHub Pages also serves the root of the main branch as a [mirror](https://themostsussybaka-oss.github.io/firn-browser/). Open index.html locally to preview the site.

To update the Cloudflare site, run these commands from the repository root after committing the changes to main.

```sh
out=$(mktemp -d)
git archive --format=tar HEAD index.html style.css site.js assets | tar -x -C "$out"
npx wrangler pages deploy "$out" --project-name fernbrowser --branch main
```

The site uses [Fraunces](assets/fraunces-LICENSE.txt), [Outfit](assets/outfit-LICENSE.txt) and [Caveat](assets/caveat-LICENSE.txt) under the SIL Open Font License.

The background painting is Albert Bierstadt’s *Sunrise, Yosemite Valley* (c. 1870).

The previous https://firnbrowser.pages.dev/ address remains a compatibility mirror, and deployments keep it current. The legacy GitHub repository and signed update feed are retained for older clients.
