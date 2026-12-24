# Development Workflow — Portfolio

Live site-a direct-a touch pannaama, first development-la UI check panni,
aprom live push pandra setup idhu.

## Branches

| Branch | Use | URL |
| --- | --- | --- |
| `main` | **Production / Live** — real visitors paakura site | https://portfolio-zeta-topaz-ss0uq2zzd3.vercel.app |
| `development` | **Preview** — pudhu changes first inga check pannalam | https://portfolio-git-development-developers-team6.vercel.app |

Repo: https://github.com/raja-developer800/portfolio

## Workflow (step by step)

1. **Change request** — Enna UI change venum nu sollunga
   (font, color, animation, layout, edhuva irundhaalum).
2. **Development-la change** — Change-a `development` branch-ku dhaan push pannuven.
   `main` / live site touch aagaadhu.
3. **Preview check** — Vercel automatic-a `development` branch-ku oru
   **Preview deployment** create pannum. Andha preview link-la neenga UI
   paathu check pannalam.
4. **Approval** — Preview pudichirundha "live push pannu" nu sollunga.
   Pudikala-na enna maathanum nu sollunga, development-laye fix pannalam.
5. **Live push** — Approve pannadhukku aprom dhaan change-a `main`-ku
   merge/push pannuven. Vercel automatic-a production redeploy pannum,
   live site update aagidum.

## Rules

- `main` = live. Approval illaama `main`-la direct change panna koodadhu.
- Ella pudhu changes-um first `development` -> preview -> approval -> `main`.
- Local working copy: `workspace/portfolio-development/`
- Production branch `main` dhaan; development preview mattum dhaan,
  live URL maaradhu.
