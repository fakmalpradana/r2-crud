# R2 Manager

A full-stack **Cloudflare R2 CRUD management system** with a CLI tool and a React-based Web GUI. Manage your R2 bucket objects from the terminal or a browser — upload, download, delete, and inspect files with a clean, modern interface.

![Node.js](https://img.shields.io/badge/Node.js-18%2B-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue)

---

## Features

| Feature | CLI | Web GUI |
|---|:---:|:---:|
| List objects (with prefix filter) | ✅ | ✅ |
| Upload single file | ✅ | ✅ |
| Upload entire folder (batch) | ✅ | ✅ |
| Download single file | ✅ | ✅ |
| Batch download by prefix | ✅ | — |
| Delete single object | ✅ | ✅ |
| Batch delete | ✅ | ✅ |
| Object metadata (size, ETag, type) | ✅ | ✅ |
| Search & filter by file type | — | ✅ |
| Drag-and-drop upload | — | ✅ |
| Replace file (same key) | — | ✅ |

---

## Requirements

- **Node.js** 18 or newer
- **npm** 9 or newer
- A **Cloudflare R2** bucket with API token credentials

---

## Installation

### 1. Clone & install dependencies

```bash
git clone <repo-url>
cd r2-crud
npm install
```

### 2. Set up credentials

```bash
cp .env.example .env
```

Open `.env` and fill in your R2 credentials:

```env
CLOUDFLARE_ACCOUNT_ID=abc123def456
R2_ACCESS_KEY_ID=your_access_key_id
R2_SECRET_ACCESS_KEY=your_secret_access_key
R2_BUCKET_NAME=my-bucket
R2_ENDPOINT=https://abc123def456.r2.cloudflarestorage.com
PORT=4000
```

**How to get credentials:**
1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com) → **R2**
2. Click **Manage R2 API Tokens** → **Create API Token**
3. Grant **Object Read & Write** permission, scope to your bucket
4. Copy the Access Key ID and Secret Access Key

---

## CLI Usage

### Install globally (optional)

```bash
npm install -g .
```

Now use `r2` anywhere. Without global install, replace `r2` with `node src/cli/index.js`.

### Commands

#### List objects

```bash
# List all objects
r2 list

# List objects under a prefix
r2 list --prefix images/

# Example output:
# ┌─────────────────────┬──────────┬──────────────────────┐
# │ Key                 │ Size     │ Last Modified        │
# ├─────────────────────┼──────────┼──────────────────────┤
# │ images/photo.jpg    │ 1.2 MB   │ Apr 22, 2026         │
# │ docs/readme.txt     │ 4.5 KB   │ Apr 21, 2026         │
# └─────────────────────┴──────────┴──────────────────────┘
```

#### Upload

```bash
# Upload a single file (key = filename)
r2 upload photo.jpg

# Upload with a custom key
r2 upload photo.jpg --key images/2026/photo.jpg

# Upload an entire folder (recursive)
r2 upload ./assets --batch

# Upload folder with a key prefix
r2 upload ./assets --batch --prefix production/assets/
```

#### Download

```bash
# Download a file to current directory
r2 download images/photo.jpg

# Download to a specific path
r2 download images/photo.jpg --out /tmp/photo.jpg

# Batch download all objects under a prefix
r2 download --prefix docs/ --batch --out ./downloads/
```

#### Delete

```bash
# Delete a single object
r2 delete images/photo.jpg

# Batch delete all objects under a prefix
# (requires --confirm to prevent accidents)
r2 delete --prefix temp/ --batch --confirm
```

#### Object info

```bash
# Show metadata for an object
r2 info images/photo.jpg

# Example output:
# Key:          images/photo.jpg
# Size:         1.2 MB
# Content-Type: image/jpeg
# ETag:         "d41d8cd98f00b204e9800998ecf8427e"
# Last Modified: Apr 22, 2026
```

---

## Web GUI

### Development mode

Run the backend and frontend separately for hot-reload:

```bash
# Terminal 1 — Express API server (port 4000)
node src/server/index.js

# Terminal 2 — Vite dev server (port 5173, proxies /api to 4000)
npx vite
```

Open **http://localhost:5173**

### Production mode

Build the frontend and serve everything from Express:

```bash
npm run build
npm start
```

Open **http://localhost:4000**

### Web GUI features

- **Sidebar** — filter objects by type: All, Images, Documents, Videos, Other
- **Search bar** — filter by key name
- **Upload button** — opens a modal with drag-and-drop zone, file picker, folder picker, key prefix input, and per-file progress bars
- **Object table** — sortable columns (Name, Size, Modified), per-row download and delete buttons, checkboxes for batch selection
- **Batch delete** — select multiple objects and delete in one click
- **Object detail panel** — click any row to open a slide-in drawer with full metadata, download, replace file, and copy key buttons

---

## REST API

The Express server exposes these endpoints (used by the Web GUI):

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/objects?prefix=` | List objects |
| `POST` | `/api/upload` | Upload one or more files (multipart/form-data) |
| `GET` | `/api/download/:key` | Stream file download |
| `PUT` | `/api/update/:key` | Replace an object (re-upload with same key) |
| `DELETE` | `/api/delete` | Delete one or many objects (`{ keys: [] }`) |
| `GET` | `/api/info/:key` | Object metadata |

---

## Development

### Project structure

```
r2-crud/
├── src/
│   ├── r2/              # Shared R2 service layer (AWS SDK v3)
│   │   ├── client.js    # S3Client singleton (lazy init)
│   │   ├── list.js      # listObjects()
│   │   ├── upload.js    # uploadFile(), uploadBuffer(), uploadFolder()
│   │   ├── download.js  # downloadFile(), downloadFolder(), getObjectStream()
│   │   ├── delete.js    # deleteObject(), deleteObjects()
│   │   └── info.js      # getObjectInfo()
│   ├── cli/             # Commander.js CLI
│   │   ├── index.js     # Entry point (#!/usr/bin/env node)
│   │   └── commands/    # list, upload, download, delete, info
│   ├── server/          # Express REST API
│   │   ├── index.js     # App entry, static serving
│   │   └── routes/      # objects, upload, download, update, delete, info
│   └── web/             # React + Tailwind frontend
│       ├── main.jsx
│       ├── App.jsx
│       ├── api/client.js
│       ├── utils/        # format.js, fileType.js
│       ├── components/   # Sidebar, ObjectTable, UploadModal, ObjectDetailPanel, Toast
│       └── pages/        # ObjectsPage
├── tests/
│   ├── r2/              # R2 service unit tests (aws-sdk-client-mock)
│   └── server/          # API integration tests (supertest)
├── .env.example
├── vite.config.js
├── tailwind.config.js
└── package.json
```

### Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Express + Vite concurrently (dev mode) |
| `npm run build` | Build frontend to `dist/` |
| `npm start` | Start Express (serves built `dist/`) |
| `npm test` | Run all tests |

### Running tests

```bash
npm test
```

Tests use [Vitest](https://vitest.dev/) with `aws-sdk-client-mock` for R2 mocking and `supertest` for API testing. No real R2 credentials needed to run tests.

---

## Windows support

All CLI commands and the Web GUI work identically on Windows. Use forward slashes in key paths when passed to `r2` commands:

```powershell
r2 upload .\photos --batch --prefix "summer/"
r2 download --prefix "summer/" --batch --out .\downloads\
```

---

## Troubleshooting

**`Missing required env var`** — Your `.env` file is missing or incomplete. Run `cp .env.example .env` and fill in all values.

**`NoSuchBucket` / `AccessDenied`** — Check that `R2_BUCKET_NAME` matches your bucket exactly and your API token has read/write permission on it.

**`r2: command not found`** — Run `npm install -g .` first, or use `node src/cli/index.js` instead.

**Port 4000 already in use** — Change `PORT=` in your `.env` file.
