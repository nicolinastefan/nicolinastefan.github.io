---
title: How I Built This
icon: fas fa-tools
order: 6
---

This site is a static website hosted for free on GitHub Pages. Here's how it's put together.

## Stack

- **Jekyll:** a static site generator written in Ruby. I write pages and posts in Markdown, and Jekyll turns them into plain HTML.
- **Chirpy theme:** a Jekyll theme made for technical blogs. It gives me the sidebar, dark mode, tags, categories and search out of the box.
- **GitHub Pages:** hosts the generated site at `nicolinastefan.github.io`.
- **GitHub Actions:** builds and deploys the site automatically.

## How it works

1. I started from the Chirpy starter template and put it in a repository called `nicolinastefan.github.io`. GitHub serves a repository with that exact name as the user's main Pages site.
2. In `_config.yml` I set the title, URL, time zone, GitHub username and dark mode.
3. Every page in the menu is a Markdown file in `_tabs/`. The `order` value in the front matter decides where it shows up in the sidebar.
4. Blog posts live in `_posts/` and are named `YYYY-MM-DD-title.md`. Event reflections get the `Events` category, so the Events page can list them automatically with a small Liquid loop.
5. When I push to `main`, the workflow in `.github/workflows/pages-deploy.yml` installs Ruby, builds the site with `jekyll build`, checks it for broken links with `htmlproofer` and deploys the result to GitHub Pages.

## Why a static site

I wanted something free, low-maintenance and easy to update with Git. A static site also has a very small attack surface. There's no database, no admin login and no plugins to keep patched, just HTML files served by GitHub.

## Updating it

To add an event reflection, I create a new Markdown file in `_posts/`, add photos to `assets/img/`, commit and push. The site rebuilds itself within a couple of minutes.
