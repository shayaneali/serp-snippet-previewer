# SERP Snippet Previewer

A free tool that previews how your page will look in Google search results. Type in a page title, meta description and URL, and see a live Google-style result for desktop and mobile — with character counts, title pixel-width measurement and truncation shown the way Google does it.

**Live demo:** https://shayaneali.github.io/serp-snippet-previewer/

## Features

- Live Google-style search result preview that updates as you type
- Desktop and mobile preview toggle
- Character counts with guidance — title 50–60 characters, meta description 150–160 characters — with clear warning states when you go over
- Title pixel-width measurement (canvas `measureText`) against the ~600px desktop limit
- Google-style truncation with an ellipsis when the title or description is too long
- Breadcrumb-style URL display derived from the URL you enter
- One-click copy of the ready-to-paste `<title>` and meta description HTML snippet
- Responsive layout, no frameworks, no build step, no API keys

## How to use

1. Enter your page title, meta description and page URL (example values are prefilled).
2. Watch the preview and the length checks update live.
3. Switch between Desktop and Mobile to check both layouts.
4. Click **Copy title + meta description** and paste the snippet into your page's `<head>`.

You can also just open `index.html` in a browser — everything runs locally.

## Tech used

- HTML
- CSS
- JavaScript (vanilla, no libraries)

## Author

Shayan E Ali — [github.com/shayaneali](https://github.com/shayaneali)
