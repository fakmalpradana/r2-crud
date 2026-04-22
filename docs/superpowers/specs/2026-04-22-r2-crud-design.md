# R2 CRUD Management System — Design Spec
**Date:** 2026-04-22  
**Status:** Approved

---

## Overview

A cross-platform Cloudflare R2 CRUD management system with two interfaces:
- **CLI** — globally installable Node.js binary (`r2 <command>`)
- **Web GUI** — React SPA served by an Express backend, accessible at `http://localhost:4000`

Both interfaces share a common R2 service layer (`src/r2/`) built on the AWS SDK v3 pointed at Cloudflare's S3-compatible endpoint.

---

## Architecture

### Approach: Flat Node.js Monorepo

Single `package.json` at root. No workspaces. One `npm install`. Source is split by concern:

```
r2-crud/
├── src/
│   ├── r2/                    # shared R2 service (core engine)
│   │   ├── client.js          # S3Client init from env
│   │   ├── upload.js          # single + batch upload
│   │   ├── download.js        # single + batch download
│   │   ├── list.js            # list objects + prefix filter
│   │   └── delete.js          # single + batch delete
│   ├── cli/                   # CLI tool (Commander.js)
│   │   ├── index.js           # #!/usr/bin/env node entry point
│   │   └── commands/
│   │       ├── upload.js
│   │       ├── download.js
│   │       ├── list.js
│   │       ├── delete.js
│   │       └── info.js
│   ├── server/                # Express REST API
│   │   ├── index.js           # server entry, static file serving
│   │   └── routes/
│   │       ├── objects.js     # GET /api/objects
│   │       ├── upload.js      # POST /api/upload
│   │       ├── download.js    # GET /api/download/:key
│   │       ├── update.js      # PUT /api/update/:key
│   │       ├── delete.js      # DELETE /api/delete
│   │       └── info.js        # GET /api/info/:key
│   └── web/                   # React + Tailwind frontend
│       ├── main.jsx
│       ├── App.jsx
│       ├── components/
│       │   ├── Sidebar.jsx
│       │   ├── ObjectTable.jsx
│       │   ├── UploadModal.jsx
│       │   ├── ObjectDetailPanel.jsx
│       │   └── Toast.jsx
│       └── pages/
│           └── ObjectsPage.jsx
├── .env.example
├── .gitignore
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

---

## Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| R2 / S3 | `@aws-sdk/client-s3`, `@aws-sdk/lib-storage` | Official S3 SDK, works with Cloudflare R2 endpoint |
| CLI | `commander`, `chalk`, `ora`, `dotenv` | Cross-platform, great DX, spinner support |
| Server | `express`, `multer`, `dotenv` | Minimal, fast, multipart upload support |
| Frontend | React 18 + Vite | Largest ecosystem, best library support |
| Styling | Tailwind CSS v3 | Utility-first, fast iteration |
| Data fetching | `@tanstack/react-query` | Caching, loading states, refetch on mutation |
| Build | Vite | Fast dev server, builds into `dist/` |

---

## Environment Configuration

`.env.example`:
```
CLOUDFLARE_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
PORT=4000
```

All credentials loaded via `dotenv`. The `.env` file is never committed (`.gitignore` entry required).

---

## R2 Service Layer (`src/r2/`)

### `client.js`
Initialises and exports a singleton `S3Client` configured from env vars:
- `endpoint`: `R2_ENDPOINT`
- `region`: `"auto"` (Cloudflare requirement)
- `credentials`: `R2_ACCESS_KEY_ID` + `R2_SECRET_ACCESS_KEY`

### `upload.js`
- `uploadFile(localPath, key)` — single file, uses `@aws-sdk/lib-storage` `Upload` for multipart support
- `uploadFolder(localDir, prefix)` — walks directory recursively; each file's key is `${prefix}/${relativePath}` where `relativePath` is the file path relative to `localDir`. Returns a progress array `[{ key, status }]`.

### `download.js`
- `downloadFile(key, outputPath)` — streams `GetObjectCommand` response to disk
- `downloadFolder(prefix, outputDir)` — lists all keys under prefix, calls `downloadFile` for each

### `list.js`
- `listObjects(prefix?)` — uses `ListObjectsV2Command` with pagination, returns `[{ key, size, lastModified, etag }]`

### `delete.js`
- `deleteObject(key)` — `DeleteObjectCommand`
- `deleteObjects(keys[])` — `DeleteObjectsCommand` (batch, up to 1000 per request)

### `info.js`
- `getObjectInfo(key)` — `HeadObjectCommand`, returns `{ key, size, lastModified, etag, contentType }`

---

## CLI (`src/cli/`)

Entry: `src/cli/index.js` with shebang `#!/usr/bin/env node`. Registered in `package.json` `bin` field as `r2`.

### Commands

| Command | Description |
|---|---|
| `r2 list [--prefix <p>]` | List objects, optional prefix filter |
| `r2 upload <file>` | Upload single file |
| `r2 upload <folder> --batch` | Upload entire directory |
| `r2 download <key> [--out <path>]` | Download single object |
| `r2 download --prefix <p> --batch [--out <dir>]` | Batch download by prefix |
| `r2 delete <key>` | Delete single object |
| `r2 delete --prefix <p> --batch --confirm` | Batch delete by prefix (requires `--confirm` flag to prevent accidents) |
| `r2 info <key>` | Show object metadata (size, ETag, lastModified, content-type) |

**UX conventions:**
- `ora` spinner on all async operations
- `chalk` green for success, red for errors, yellow for warnings
- Table output via `console.table` for `r2 list`
- Batch operations show per-item progress lines

---

## Web GUI

### Server (`src/server/`)

Express app on `PORT` (default `4000`).
- In production: serves Vite build from `dist/` as static files
- In development: Vite dev server runs separately on `5173`, proxied from Express via `vite.config.js`

**REST API:**

| Method | Route | Description |
|---|---|---|
| GET | `/api/objects?prefix=` | List objects |
| POST | `/api/upload` | Upload one or more files (multipart) |
| GET | `/api/download/:key` | Stream file download |
| PUT | `/api/update/:key` | Replace object (re-upload with same key) |
| DELETE | `/api/delete` | Delete one or many objects (body: `{ keys: [] }`) |
| GET | `/api/info/:key` | Object metadata |

Multer configured with `memoryStorage` — files buffered in memory then streamed to R2. Max file size: `500 MB` (configurable).

### Frontend (`src/web/`)

**Design system — Light Violet palette:**
- Sidebar background: `#f0f4ff` (lavender)
- Sidebar active: `#e0e7ff` with `#4f46e5` text
- Canvas: `#ffffff`
- Accent: `#4f46e5` (indigo)
- Text primary: `#1e293b`
- Text muted: `#94a3b8`
- Border: `#dde3f0`
- Row stripe: `#fafbff`

**Components:**

- `Sidebar` — bucket name, storage used, navigation by type filter (All, Images, Documents, Videos, Other)
- `ObjectsPage` — search bar, Upload button, Batch button; renders `ObjectTable`
- `ObjectTable` — sortable columns (Name, Size, Modified), row actions (download, rename/update, delete), checkboxes for batch select
- `UploadModal` — drag-and-drop zone + file picker + folder picker, per-file progress bars, cancel support
- `ObjectDetailPanel` — slide-in drawer on row click: metadata, copy URL button, replace file button
- `Toast` — success/error notifications, auto-dismiss after 4 s

**State management:** React Query for all server state. No global store needed.

---

## Data Flow

```
User action (CLI or GUI)
        ↓
  CLI command / REST endpoint
        ↓
  src/r2/<operation>.js  (shared service)
        ↓
  AWS SDK v3 → Cloudflare R2
        ↓
  Response streamed back / error thrown
        ↓
  CLI: chalk output + ora spinner
  GUI: React Query cache update + Toast
```

---

## Error Handling

- All R2 service functions throw typed errors; callers catch and format
- CLI: errors print in red via chalk, process exits with code 1
- Server: errors return `{ error: message }` with appropriate HTTP status (400/500)
- GUI: React Query `onError` callbacks trigger Toast notifications

---

## Build & Scripts

```json
{
  "scripts": {
    "dev": "concurrently \"node src/server/index.js\" \"vite\"",
    "build": "vite build",
    "start": "node src/server/index.js",
    "cli": "node src/cli/index.js"
  },
  "bin": {
    "r2": "src/cli/index.js"
  }
}
```

---

## Implementation Strategy

Claude (orchestrator) plans and reviews. Gemini CLI (worker) writes code for discrete, self-contained tasks. Claude is responsible for correctness of all output.

**Commit convention:** Conventional Commits — `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`.

Milestones and their commits:
1. `chore: initial project setup` — package.json, .env.example, .gitignore, config files
2. `feat: add core R2 service layer` — src/r2/
3. `feat: add CLI tool` — src/cli/
4. `feat: add Express API server` — src/server/
5. `feat: add React web GUI` — src/web/
6. `docs: add comprehensive README`

---

## Out of Scope

- Authentication / password protection (localhost only)
- Multiple bucket support (single bucket per .env)
- Object versioning UI
- Public URL generation (metadata only, no CDN config)
