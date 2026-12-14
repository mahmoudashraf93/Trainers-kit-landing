# TrainersKit website

Jekyll builds the site at https://trainerskitapp.com. Cloudflare Pages uses direct uploads to the trainerskit project. The legacy GitHub Pages project follows master and forwards existing App Store links to support and privacy.

## Local preview

```sh
bundle install
bundle exec jekyll serve
```

Open the address printed by Jekyll.

## Publishing articles

Add Markdown files in `_posts/` named `YYYY-MM-DD-descriptive-slug.md` with front matter:

```yaml
---
layout: post
title: An informative article title
description: A concise description of the article.
category: THE PRACTICAL TOOLKIT
reading_time: 5
short_title: Short name for internal links
related: [personal-trainer-client-intake-form, personal-training-consultation-questions]
# Optional: use an actual image and provide its alt text.
image: /assets/blog/example-preview.jpg
image_alt: Describe the image for readers who cannot see it
# Optional: only include a download when the file exists.
download:
  url: /assets/downloads/example.xlsx
  label: Download the free tracker
  details: Excel workbook · No sign-up required
# Optional: match each id to a heading in the article.
toc:
  - title: What to track
    id: what-to-track
---
```

Choose two other published article slugs for the related guides. Use the short title for their link text. Remove the example image, download, and contents entries unless the article supplies real assets and matching heading IDs.

Posts appear on `/blog/`, receive a `/blog/descriptive-slug/` URL, and are included in the sitemap. Use original, useful content and descriptive headings. Images should include meaningful alt text.

The `sitemap.xml`, `robots.txt`, canonical links, and social metadata use the configured production URL. Submit the sitemap in Google Search Console after publishing and update the configuration if the domain changes.


## Production checks

Build the commit that is on origin/master. A push alone does not publish the custom domain.

    JEKYLL_ENV=production bundle exec jekyll build
    bundle exec ruby _scripts/check.rb
    wrangler pages deploy _site --project-name trainerskit --branch master --commit-hash "$(git rev-parse HEAD)"

Check the live sitemap and downloads after deployment. A missing path and the retired changelog must return 404. Pages uses `_worker.js` for permanent redirects from www.trainerskitapp.com and trainerskit.pages.dev to the canonical site. Verify both a nested page and a query string. `_routes.json` lets Pages serve static assets directly.

## App Store links

With an existing editable iOS draft, run `python3 _scripts/app_store_links.py` using the authenticated asc CLI. It checks the bundle and locale, updates only the three website fields and reads them back. It cannot create a version, submit a build or release the app.
