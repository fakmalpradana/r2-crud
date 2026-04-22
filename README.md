# R2 Manager

A full-stack Cloudflare R2 CRUD management system with a CLI and a Web GUI.

## Features

- **CLI** — `r2 list`, `r2 upload`, `r2 download`, `r2 delete`, `r2 info`
- **Web GUI** — drag-and-drop upload, file browser, batch delete, object detail panel
- **Batch operations** — upload/download/delete entire folders
- **Cross-platform** — runs on macOS and Windows

## Requirements

- Node.js 18+
- npm 9+
- Cloudflare R2 bucket with S3-compatible API credentials

## Installation

### 1. Clone and install

```bash
git clone <repo-url>
cd r2-crud
npm install
```

### 2. Configure credentials

```bash
cp .env.example .env
```

Edit `.env`:

```
CLOUDFLARE_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_access_key
R2_SECRET_ACCESS_KEY=your_secret_key
R2_BUCKET_NAME=your_bucket_name
R2_ENDPOINT=https://your_account_id.r2.cloudflarestorage.com
PORT=4000
```

To get credentials: Cloudflare Dashboard → R2 → Manage API tokens → Create API token.

## CLI Usage

### Install globally

```bash
npm install -g .
```

Or use without installing:

```bash
node src/cli/index.js <command>
```

### Commands

| Command | Description |
|---|---|
| `r2 list` | List all objects |
| `r2 list --prefix docs/` | List objects with prefix |
| `r2 upload photo.jpg` | Upload single file |
| `r2 upload photo.jpg --key images/photo.jpg` | Upload with custom key |
| `r2 upload ./folder --batch` | Upload entire folder |
| `r2 upload ./folder --batch --prefix assets/` | Upload folder with prefix |
| `r2 download file.txt` | Download to current directory |
| `r2 download file.txt --out /tmp/` | Download to specific path |
| `r2 download --prefix docs/ --batch --out ./downloads/` | Batch download by prefix |
| `r2 delete file.txt` | Delete single object |
| `r2 delete --prefix docs/ --batch --confirm` | Batch delete (requires --confirm) |
| `r2 info file.txt` | Show object metadata |

## Web GUI

### Development

```bash
# Terminal 1: start Express API server
node src/server/index.js

# Terminal 2: start Vite dev server
npx vite
```

Open `http://localhost:5173`

### Production

```bash
npm run build
npm start
```

Open `http://localhost:4000`

## Testing

```bash
npm test
```

## Windows Notes

- All commands work identically on Windows using PowerShell or Command Prompt
- Use forward slashes in paths when passed to `r2` commands: `r2 upload ./folder --batch`
