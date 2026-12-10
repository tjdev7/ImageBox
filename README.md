# 📷 ImageBox

An image search engine web app built with React — search and browse high-quality images from Unsplash.

[![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react)](https://reactjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8?logo=pwa)](https://web.dev/progressive-web-apps/)

**Live Demo:** [tjdev7.github.io/ImageBox](https://tjdev7.github.io/ImageBox/)

---

## 📖 Overview

ImageBox is a responsive image search engine that lets users discover and browse high-quality photos from Unsplash's vast library. Built with React and styled for a clean, modern experience, it's fully responsive across desktops, tablets, and smartphones.

![App Screenshot](./public/img/Imagebox_GIF_example.gif)

---

## ✨ Features

- 🔍 **Instant Image Search** — Search millions of high-resolution photos
- 📱 **Fully Responsive** — Optimized for desktop, tablet, and mobile
- ♾️ **Infinite Scroll** — Load more images as you scroll
- 🎨 **Clean UI** — Minimalist design with focus on the images
- 📦 **Progressive Web App (PWA)** — Installable and works offline
- ⚡ **Performance Optimized** — Lazy loading and debounced search
- 🔒 **Secure API Integration** — Backend proxy protects your API keys

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| [React 18](https://reactjs.org/) | Frontend UI framework |
| [Unsplash API](https://unsplash.com/developers) | Image source |
| [Axios](https://axios-http.com/) | HTTP client |
| [Prettier](https://prettier.io/) + [ESLint](https://eslint.org/) | Code formatting & linting |
| [Cypress](https://www.cypress.io/) + [Jest](https://jestjs.io/) | Testing |
| [Travis CI](https://travis-ci.org/) + [CircleCI](https://circleci.com/) | Continuous Integration |
| [Workbox](https://developers.google.com/web/tools/workbox) | PWA service worker |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v16 or later)
- **npm** or **yarn**
- An **Unsplash API key** — [sign up here](https://unsplash.com/developers)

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

3. **Set up your API key**

   > ⚠️ **Important:** For security, never hardcode your API key in the frontend. This project uses a backend proxy.

   Create a `.env` file in the root directory:

   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

   Then set up the backend proxy (see [Backend Setup](#backend-setup) below).

4. **Start the development server**

   ```bash
   npm start
   # or
   yarn start
   ```

   The app will open at [http://localhost:3000](http://localhost:3000).

---

### Backend Setup

To keep your Unsplash API key secure, this project uses a lightweight Express proxy.

1. **Create `server.js` in the project root:**

   ```javascript
   const express = require('express');
   const axios = require('axios');
   const cors = require('cors');
   require('dotenv').config();

   const app = express();
   app.use(cors());
   app.use(express.json());

   app.get('/api/search', async (req, res) => {
     const { query, page = 1 } = req.query;
     try {
       const response = await axios.get('https://api.unsplash.com/search/photos', {
         params: { query, page, per_page: 20 },
         headers: { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}` }
       });
       res.json(response.data);
     } catch (error) {
       res.status(error.response?.status || 500).json({ error: error.message });
     }
   });

   const PORT = process.env.PORT || 5000;
   app.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));
   ```

2. **Add your API key to `.env`:**

   ```env
   UNSPLASH_ACCESS_KEY=your_unsplash_api_key_here
   ```

3. **Start the proxy server:**

   ```bash
   node server.js
   ```

   Now your React app can securely call the Unsplash API through the proxy.

---

## 🧪 Testing

| Command | Description |
|---------|-------------|
| `npm run linterclean` | Run Prettier formatting on all JS, CSS, and HTML files |
| `npm run jesttests` | Run Jest unit tests |
| `npm run test` | Run React Testing Library tests |
| `npm run litereport` | Run local Lighthouse performance audits |

---

## 📁 Project Structure

```text
ImageBox/
├── public/
│   ├── img/              # App logo and screenshots
│   └── index.html
├── src/
│   ├── components/       # Reusable React components
│   ├── hooks/            # Custom React hooks (debounce, etc.)
│   ├── services/         # API service layer
│   ├── constants/        # App-wide constants
│   ├── pwaFiles/         # PWA and service worker configuration
│   ├── tests/            # Test files
│   ├── App.js            # Main app component
│   ├── App.css           # Global styles
│   └── index.js          # Entry point
├── .circleci/            # CircleCI configuration
├── cypress/              # End-to-end tests
├── docs/                 # Documentation
├── server.js             # Backend API proxy
├── package.json
└── README.md
```

---

## 🗺️ Roadmap

- [ ] Add a preloader SVG animation
- [ ] Improve responsive behavior for all UI elements
- [ ] Add a 404 / "no results found" page
- [ ] Expand API rate limit from 50 to 5,000 requests per hour
- [ ] Add image modal with download options
- [ ] Implement dark/light theme toggle

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please make sure to run the linter and tests before submitting.

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Unsplash](https://unsplash.com/) for providing the incredible image API
- [Create React App](https://create-react-app.dev/) for the bootstrap
- All open-source libraries that made this project possible

---

## 📬 Contact

**Author:** Tjdev7
**Project Link:** [github.com/tjdev7/ImageBox](https://github.com/tjdev7/ImageBox)
**Issues:** [Report a bug](https://github.com/tjdev7/ImageBox/issues)

---

⭐ **If you find this project useful, please give it a star!**