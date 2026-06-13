# 📄 Resume Builder

A single-file React resume builder with live inline editing, section toggling, and one-click PDF download. No backend required — everything runs in the browser.

---

## Features

- **Inline editing** — click any field on the resume to edit it directly (name, dates, bullets, skills, etc.)
- **Section visibility toggle** — show or hide any section (Summary, Experience, Projects, Activities, CGPA, Courses, individual skill rows, Certifications, Awards) via the Sections panel
- **Add / remove entries** — add new experience entries, projects, bullet points, activities, certifications, and awards; remove any individual item
- **1-page overflow indicator** — a live warning tells you if the resume exceeds one A4 page
- **PDF download** — generates a clean, button-free A4 PDF using `html2canvas` + `jsPDF` loaded from CDN; no install needed

---

## Tech Stack

| Layer | Library |
|---|---|
| UI framework | React 18 (hooks) |
| PDF rendering | [html2canvas 1.4.1](https://html2canvas.hertzen.com/) + [jsPDF 2.5.1](https://github.com/parallax/jsPDF) |
| Styling | Inline styles (no CSS framework dependency) |
| Build | Any React-compatible bundler (Vite, CRA, Next.js) |

Both `html2canvas` and `jsPDF` are loaded dynamically from `cdnjs.cloudflare.com` on the first PDF download click — no npm install needed for them.

---

## Getting Started

### 1. Copy the file

Drop `ResumeBuilder.jsx` into your React project's `src/` (or any components folder).

### 2. Render it

```jsx
// App.jsx
import ResumeBuilder from "./ResumeBuilder";

export default function App() {
  return <ResumeBuilder />;
}
```

### 3. Run your dev server

```bash
# Vite
npm run dev

# Create React App
npm start
```

No additional dependencies to install.

---

## Project Structure

```
ResumeBuilder.jsx
│
├── defaultData          — All resume content (edit this to change defaults)
├── SKILL_ROWS           — Skill section row definitions
├── TOGGLEABLE_SECTIONS  — List of all hide/show-able sections
│
├── <EditableText>       — Reusable inline input / textarea component
├── <SectionShell>       — Section wrapper with header and optional remove button
├── <SkillRow>           — Individual skill row with hover-to-remove
│
├── buildPrintClone()    — Clones the resume DOM, replaces inputs with plain
│                          text spans so html2canvas captures values correctly
├── useDownloadPDF()     — Hook: loads CDN scripts, triggers PDF generation
│
└── <ResumeBuilder>      — Main component (toolbar, sections panel, resume page)
```

---

## How PDF Download Works

`window.print()` was not used because inside an iframe (e.g. Claude.ai, CodeSandbox) it captures the parent frame and produces a blank PDF.

Instead, on "Download PDF" click:

1. `html2canvas` and `jsPDF` are loaded from CDN (once, cached after first use).
2. The `#resume-page` div is **cloned** off-screen.
3. Every `<input>` in the clone is replaced with a `<span>` containing its `.value`.
4. Every `<textarea>` in the clone is replaced with a `<div>` containing its `.value`.
5. All `<button>` elements are removed from the clone.
6. `html2canvas` screenshots the clean clone at 2× resolution.
7. `jsPDF` wraps the image into an A4 PDF and triggers a `resume.pdf` download.
8. The clone is removed from the DOM.

This approach avoids the known html2canvas limitation where form element values are not painted.

---

## Customising Default Content

Edit the `defaultData` object at the top of `ResumeBuilder.jsx`:

```js
const defaultData = {
  name: "Your Name",
  location: "City, Country",
  phone: "+1 (000) 000-0000",
  email: "you@email.com",
  education: { ... },
  experience: [ ... ],
  projects: [ ... ],
  // ...
};
```

Changes here become the pre-filled values when the app loads.

---

## Page Size

The resume targets **A4** (794 × 1056 px at 96 dpi). A dashed red border appears if content overflows. Adjust the constants at the top of the file if you need a different size:

```js
const PAGE_H = 1056; // px
const PAGE_W = 794;  // px
```

---

## Browser Support

Works in all modern browsers (Chrome, Firefox, Edge, Safari). PDF generation requires internet access to fetch the CDN scripts on first use.

---

## License

MIT — free to use, modify, and distribute.
