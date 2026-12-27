# portfolio 
nice!

## Project pages and search indexing

Each project shown on the homepage has a standalone page under `projects/`. Keep the project title, year, description, gallery alt text, and page URL consistent between the homepage entry and its project page. Add new project URLs to `sitemap.xml` when adding a page.

Homepage titles link to these pages; a normal click still opens the preview. After adding or replacing project images, run `python3 scripts/make_images.py` to create the smaller sizes and the `social.jpg` preview, then use them in the project page's `srcset` and `og:image`.

The About and Contact text exists twice: in `about/index.html` and in the homepage popup in `scripts/main.js`. Update both.

The site is published on GitHub Pages at `https://andreiserbahn.com/`. After publishing SEO changes, verify the domain in Google Search Console and submit `https://andreiserbahn.com/sitemap.xml` for indexing.
