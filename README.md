# 📷 ImageBox

A responsive image search engine built with React and Express — search and browse high-resolution public-domain and Creative Commons images from Wikimedia Commons.

[![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react)](https://reactjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8?logo=pwa)](https://web.dev/progressive-web-apps/)

**Live Demo:** [tjdev7.github.io/ImageBox](https://tjdev7.github.io/ImageBox/)

---

## 📖 Overview

ImageBox is a full-stack image search application that lets users discover and browse high-resolution media from the Wikimedia Commons API. The React frontend communicates through a lightweight Express backend proxy that fetches, normalizes, and paginates results—keeping the client decoupled from third-party API quirks and requiring **no API keys**.

Images are displayed in a uniform CSS Grid, lazy-loaded as you scroll. And open at full resolution in a new tab when clicked.

![App Screenshot](./public/img/Imagebox_GIF_example.gif)

---

## ✨ Features

- 🔍 **Debounced Image Search** — 500ms debounce prevents request spam while typing
- ♾️ **Native Infinite Scroll** — Uses `IntersectionObserver` (no third-party scroll library)
- 🖼️ **Uniform Image Grid** — Fixed-dimension cards via CSS Grid + `object-fit: cover`
- 🔗 **Full-Resolution Viewer** — Click any image to open the original file in a new tab
- ⚡ **Abortable Requests** — Cancels stale in-flight fetches via `AbortController`
- 🛡️ **Error Boundary & States** — Dedicated loading, empty, and error UI with a React `ErrorBoundary`
- 🔌 **Keyless Backend Proxy** — Express server normalizes Wikimedia Commons responses
- 📱 **Responsive & PWA-Ready** — Manifest and offline fallback scaffolding included

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| [React 18](https://reactjs.org/) | Frontend UI framework |
| [Wikimedia Commons API](https://commons.wikimedia.org/w/api.php) | Keyless image source |
| [Express](https://expressjs.com/) | Backend API proxy |
| [Axios](https://axios-http.com/) | HTTP client (frontend & backend) |
| [Prop Types](https://www.npmjs.com/package/prop-types) | Runtime prop validation |
| [Prettier](https://prettier.io/) + [ESLint](https://eslint.org/) | Code formatting & linting |
| [Jest](https://jestjs.io/) + [Cypress](https://www.cypress.io/) | Unit and end-to-end testing |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v16 or later)
- **npm** or **yarn**
- **No API key required** — Wikimedia Commons is open and free to use.

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/tjdev7/ImageBox.git
   cd ImageBox
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the backend proxy (Terminal 1)**

   ```bash
   node server.js
   ```

   The proxy starts on **`http://localhost:5001`** by default (port `5001` avoids the macOS AirPlay Receiver conflict on port `5000`).

4. **Start the React development server (Terminal 2)**

   ```bash
   npm start
   ```

   Open [http://localhost:3000/ImageBox](http://localhost:3000/ImageBox) in your browser.

> **Port configuration:** Make sure `PORT` in `server.js` matches `"proxy"` in `package.json` (both set to `5001`).

---

## 🔄 How the Proxy Works

1. React calls `GET /api/search?query=<term>&page=<n>` via the CRA dev proxy.
2. `server.js` queries Wikimedia Commons (`action=query`, `generator=search`, `gsrnamespace=6`, `filetype:bitmap`).
3. The proxy extracts `imageinfo` thumbnails and original URLs and normalizes the response to:

   ```json
   {
     "photos": [
       {
         "id": 12345,
         "src": {
           "medium": "https://upload.wikimedia.org/...",
           "original": "https://upload.wikimedia.org/..."
         },
         "alt": "Claude Monet - Impression, Sunrise.jpg"
       }
     ],
     "total_results": 20,
     "next_page": 2
   }
   ```

4. `SearchBar.js` renders `photos` and uses `next_page` to determine whether infinite scroll should request more results.

---

## 🎨 Layout & Styling Notes

Uniform image sizing is handled in CSS:

```css
.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
  padding: 24px;
  align-items: stretch;
}

.image-grid a {
  display: block;
  height: 100%;
}

.image-grid img {
  width: 100%;
  height: 240px;
  object-fit: cover;
  object-position: center;
  display: block;
  border-radius: 12px;
  cursor: pointer;
}
```

---

## 🧪 Scripts & Testing

| Command | Description |
|---------|-------------|
| `npm start` | Start React development server on port 3000 |
| `node server.js` | Start Express Wikimedia proxy on port 5001 |
| `npm run build` | Create a production build |
| `npm test` | Run React Testing Library tests |
| `npm run jesttests` | Run Jest unit tests |
| `npm run linterclean` | Format JS, CSS, and HTML with Prettier |
| `npm run deploy` | Build and deploy to GitHub Pages |

---

## 📁 Project Structure

```text
ImageBox/
├── public/
│   ├── img/                  # App logo and demo assets
│   ├── index.html
│   ├── manifest.json         # PWA manifest
│   └── offline.html          # Offline fallback
├── src/
│   ├── components/
│   │   ├── ErrorBoundary.js  # Catches runtime errors, fallback UI
│   │   └── SearchBar.js      # Search input, debounce, infinite scroll, grid
│   ├── constants/
│   │   └── index.js          # DEFAULT_SEARCH, DEBOUNCE_DELAY
│   ├── hooks/
│   │   └── useDebounce.js    # Debounce hook (500ms)
│   ├── services/
│   │   └── metApi.js         # Frontend service calling /api/search
│   ├── App.js                # Root component wrapped with ErrorBoundary
│   ├── App.css               # Global styles and image grid rules
│   └── index.js              # React entry point
├── server.js                 # Express proxy for Wikimedia Commons API
├── package.json              # Dependencies, proxy (5001), browserslist
└── README.md
```

---

## 🗺️ Roadmap

- [ ] Add image modal with metadata and direct download link
- [ ] Surface Wikimedia license/attribution from `extmetadata`
- [x] Fix `/site.webmanifest` path vs. `manifest.json` in production builds
- [ ] Add dark/light theme toggle with `localStorage` persistence
- [ ] Expand Jest and Cypress test coverage
- [ ] Cache recent API responses in the service worker for offline search

---

## ⚠️ Licensing Note

Wikimedia Commons hosts media under a mix of licenses (public domain, CC0, CC-BY, CC-BY-SA). For a portfolio or personal project, images can be browsed freely, but if you deploy publicly or redistribute, you should surface the attribution metadata returned by the API.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Wikimedia Commons](https://commons.wikimedia.org/) for the open media API
- [Create React App](https://create-react-app.dev/) for the build tooling
- All open-source libraries that made this project possible

---

## 📬 Contact

**Author:** Tjdev7  
**Project Link:** [github.com/tjdev7/ImageBox](https://github.com/tjdev7/ImageBox)  
**Issues:** [Report a bug](https://github.com/tjdev7/ImageBox/issues)

---

⭐ **If you find this project useful, please give it a star!**