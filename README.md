# Mahlon Novel Haven - Novel Library

A small static web app for browsing and reading novels. Uses vanilla HTML/CSS/JS and the Open Library API for search results.

## Features
- Trending novels (hardcoded)
- Search novels via Open Library API (shows up to 10 results)
- Search result cards with cover, title, author
- Click cards to open a reading preview
- Responsive layout with grid & basic animations

## Running locally
You only need a static file server (Python or Node):

```powershell
cd "c:\Users\PC\X-VPN\MahlonNovelHaven"
python -m http.server 8000
# or
npx http-server -p 8000
```
Open http://localhost:8000 in a browser.

If you use VS Code, install Live Server and open `index.html` with it.

## Notes
- Trending novels are hardcoded in `script.js` with placeholder images.
- Search results display basic preview; you can extend it by fetching more metadata.
- No backend is required.

Enjoy!