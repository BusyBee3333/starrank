<div align="center">

# ⭐ StarRank

**See where your GitHub repo ranks among 125 million+ repositories.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-solvedby.us-blue?style=for-the-badge)](https://solvedby.us)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org)

<img src="https://solvedby.us/og-preview.png" alt="StarRank Preview" width="600" />

</div>

---

## What is StarRank?

[StarRank](https://solvedby.us) tells you exactly where your GitHub repository stands among every public repo on GitHub — and lets you show it off with a badge.

Most repos with any stars at all are already in the **top 5–20%**. StarRank makes that visible.

### Features

- 🏆 **Instant Ranking** — Drop any GitHub repo URL and get your percentile rank immediately
- 📊 **Percentile Score** — See your top X% standing among 125M+ repositories
- 🔗 **README Badge** — One-click Markdown badge to add to your project
- 🃏 **Share Card** — Shareable rank card for Twitter / social media
- ⚡ **Fast** — Results in under a second

---

## Usage

**1. Visit [solvedby.us](https://solvedby.us)**

**2. Enter any GitHub repo** (e.g. `facebook/react`, `your-name/your-project`)

**3. Copy your badge:**

```markdown
[![StarRank](https://solvedby.us/api/badge/your-username/your-repo)](https://solvedby.us/your-username/your-repo)
```

**That's it.** Your README now shows your repo's rank.

---

## Badge Examples

| Badge | Repo |
|-------|------|
| [![StarRank](https://img.shields.io/badge/StarRank-Top%200.01%25-gold?style=flat-square&logo=github)](https://solvedby.us/facebook/react) | facebook/react |
| [![StarRank](https://img.shields.io/badge/StarRank-Top%200.51%25-blue?style=flat-square&logo=github)](https://solvedby.us/Signet-AI/signetai) | Signet-AI/signetai |

---

## How Rankings Work

GitHub has **125M+ public repositories**. The vast majority have 0 stars. Here's what the percentages actually mean:

| Stars | Approximate Percentile |
|-------|----------------------|
| 0 stars | ~50th percentile |
| 1 star | ~Top 30% |
| 10+ stars | ~Top 5% |
| 100+ stars | ~Top 1% |
| 1,000+ stars | ~Top 0.1% |
| 10,000+ stars | ~Top 0.01% |

StarRank gives you the exact number — not an estimate.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Data:** GitHub REST API + Stars dataset
- **Deployment:** Vercel / Cloudflare

---

## Self-Hosting

```bash
# Clone the repo
git clone https://github.com/BusyBee3333/starrank.git
cd starrank

# Install dependencies
pnpm install

# Set environment variables
cp .env.example .env.local
# Add your GITHUB_TOKEN for higher API rate limits

# Run development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) and drop in a repo URL.

---

## Contributing

PRs welcome! Some ideas:

- [ ] More badge styles (flat, for-the-badge, social)
- [ ] Historical rank tracking over time
- [ ] Rank by language category (top X% among TypeScript repos)
- [ ] GitHub Action to auto-update badge in CI
- [ ] Embeddable widget

Fork the repo, make your changes, and open a PR.

---

## License

MIT — free to use, modify, and deploy.

---

<div align="center">

Built with ☕ by [Jake Shore](https://github.com/BusyBee3333) · [solvedby.us](https://solvedby.us)

**[⭐ Check your repo's rank →](https://solvedby.us)**

</div>
