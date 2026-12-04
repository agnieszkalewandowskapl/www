# Agnieszka Lewandowska – website

Static site (HTML + CSS, no build step). Design source: Figma file `Agnieszka-Lewandowska-www`, frame "Main".

## Structure
- `index.html` – homepage · `o-mnie.html` – about · `kontakt.html` – contact
- `tokens/tokens.json` – design tokens (W3C format), extracted from Figma
- `css/tokens.css` – tokens as CSS variables · `base.css` – reset · `components.css` – components + layout
- `assets/` – avatar, self-hosted Inter (variable, latin + latin-ext)

## Local preview
    python3 -m http.server 8000   # then open http://localhost:8000

## Deploy (GitHub Pages + custom domain)
1. Create a GitHub repo and push `main`.
2. Repo → Settings → Pages → Source: **GitHub Actions** (`.github/workflows/pages.yml` deploys on every push).
3. Settings → Pages → Custom domain: enter your domain; tick **Enforce HTTPS** once the certificate is issued.
4. At your DNS provider:
   - apex domain (`example.com`): four `A` records → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `www`: `CNAME` → `<github-user>.github.io`
5. Add a `CNAME` file in the repo root containing just the domain (e.g. `example.com`).

## TODO
