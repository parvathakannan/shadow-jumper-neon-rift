# CI/CD Workflow & Troubleshooting Guide — SHADOW JUMPER – NEON RIFT

This document describes the repository's actual CI/CD and static deployment setup, along with the resolution for the GitHub Actions submodule checkout error.

---

## 1. Current Workflow & Deployment Setup

- **No Custom `.github/workflows/` Files**: The repository does not contain custom GitHub Actions workflow YAML files in `.github/workflows/`.
- **GitHub Pages Static Deployment**: Deployment is handled by GitHub Pages' managed `pages-build-deployment` workflow configured to publish from the `main` branch **`/ (root)`** folder.
- **Zero Build Step**: Because **SHADOW JUMPER – NEON RIFT** uses pure HTML5, CSS3, Vanilla JavaScript, and local SVG/WAV assets, no compilation, bundling, or `npm install` step is required.
- **Repository Checkout**: GitHub's managed workflow checks out `main`, packages the static root (`index.html`, `css/`, `js/`, `assets/`, `docs/`), and publishes it to GitHub Pages.

---

## 2. Submodule Checkout Error & Resolution

### Error Observed
```text
No url found for submodule path 'shadow-jumper-neon-rift' in .gitmodules
```

### Root Cause
- An accidental nested clone folder (`shadow-jumper-neon-rift`) was previously staged into the Git index as a **gitlink** (`160000`) without a corresponding `.gitmodules` file defining its submodule URL.
- When GitHub Actions / GitHub Pages ran `actions/checkout` with submodule initialization, Git failed because `.gitmodules` did not exist.

### Resolution Applied
- Verified that `.gitmodules` was absent and that `shadow-jumper-neon-rift` was an invalid/orphaned `160000` gitlink entry.
- Removed only the tracked gitlink from the Git index using:
  ```bash
  git rm --cached shadow-jumper-neon-rift
  ```
- Committed as `cb19b2b` (`fix: resolve GitHub Actions submodule checkout error`) and pushed to `origin/main` without deleting any actual game source files or history.

---

## 3. Common CI/CD & Deployment Troubleshooting

- **Checkout Fails with Missing Submodule URL**:
  - Run `git ls-files --stage | grep 160000` (or `Select-String "160000"` in PowerShell) to check for orphaned gitlinks and remove any unintended entry with `git rm --cached <path>`.
- **404 on Deployed Assets or Styles**:
  - Confirm **Settings → Pages → Source** is set to **Deploy from a branch** → `main` → **`/ (root)`**, and that `index.html`, `css/`, `js/`, and `assets/` remain at the repository root.
- **Verify Live Deployment**:
  - After pushing to `main`, check the **Actions** tab on GitHub to confirm `pages-build-deployment` completes with a green checkmark, then test the live GitHub Pages URL in a desktop browser.
