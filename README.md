<p align="center">
  <img src="assets/logo.png" alt="Sabretooth logo" width="140" height="140" />
</p>

# Sabretooth

Sabretooth is the goal-driven engineering bot for [Mothership Vibe](https://github.com/climin-ai/mothership-vibe). Its sibling [Mammoth](https://github.com/climin-ai/mammoth) provides ambient assistance. Both use the same UI components with distinct silhouettes and colors.

[Product requirements](./prd-sabretooth.md) · [Development reference](./reference.md) · [Bot design](./design.md)

Read the [architecture](./architecture.md) and start the [development plan](./plan.md) at P0.1. The first integration pairs Sabretooth with a real Vibe workspace for read-only access.

![Sabretooth avatar options. The amber Cat is the default.](./docs/bot-reference.png)

The current React preview demonstrates the bot’s appearance and states. From the repo root, run `pnpm install` and `pnpm dev:preview` (or `pnpm build`, `pnpm test:shared`, `pnpm test:go`). The goal engine and native shell are still planned.
