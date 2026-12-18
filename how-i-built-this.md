---
layout: page
title: How I Built This
permalink: /how-i-built-this/
eyebrow: cat how-i-built-this.md
lead: A static site, hosted for free on GitHub Pages, with a custom layout and no theme.
---

## Stack

- **Jekyll:** a static site generator. I write pages and posts in Markdown, and Jekyll turns them into plain HTML.
- **Custom HTML and CSS:** no theme. The layout, colours and cards are my own templates in `_layouts/` and one stylesheet in `assets/css/style.css`.
- **GitHub Pages:** hosts the site at `nicolinastefan.github.io`.
- **GitHub Actions:** builds and deploys the site every time I push.

## How it's organised

```
_config.yml           site settings (title, URL, links)
_layouts/             default, page and post templates
_data/projects.yml    the project cards on the homepage
_posts/               event reflections, one Markdown file each
assets/css/style.css  all the styling
assets/img/           photos
index.html            the homepage
```

1. The repository is called `nicolinastefan.github.io`. GitHub serves a repository with that exact name as the user's main Pages site.
2. `_layouts/default.html` holds the navigation and footer that every page shares. `page.html` and `post.html` build on top of it.
3. The project cards on the homepage are generated from `_data/projects.yml`. To add a project, I add a few lines of YAML and the card shows up.
4. Event reflections live in `_posts/` and are named `YYYY-MM-DD-title.md`. The homepage and the Events page list them automatically with a small Liquid loop.
5. On every push to `main`, the workflow in `.github/workflows/pages-deploy.yml` builds the site with Jekyll and deploys it to GitHub Pages.

## Design

Dark background, one accent colour and simple cards. The section labels use a monospace font and small terminal touches like `$ whoami` to fit a security portfolio. The layout is responsive, and on a phone the menu collapses into a pure CSS toggle with no JavaScript.

## Why a static site

I wanted something free, low-maintenance and easy to update with Git. A static site also has a very small attack surface. There's no database, no admin login and no plugins to keep patched, just HTML files served over HTTPS by GitHub.
