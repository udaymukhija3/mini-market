# Tech Stack

## Pick

Use Next.js App Router, React, TypeScript, Tailwind CSS v4, Prisma ORM, Postgres, and Vitest.

## Why This Stack

Next.js gives the product one codebase for pages, API routes, server rendering, cookies, and future database-backed routes. That is a good fit for a small daily game where the first hard problems are product logic, puzzle content, and explanation quality rather than distributed systems.

TypeScript keeps puzzle data, scoring, and API payloads honest. This matters because puzzle authoring will produce subtle mistakes: wrong answer keys, invalid suits, missing explanations, or impossible confidence states.

Tailwind CSS v4 keeps the first UI fast to build without introducing a component library too early. The design needs to feel like a compact game surface, not a generic SaaS dashboard.

Prisma plus Postgres gives us durable daily puzzles, anonymous attempts, stats, and a path to accounts later. The implementation uses Prisma 7-style generated client code, `@prisma/adapter-pg`, and `DATABASE_URL` for real persistence. When `DATABASE_URL` is absent, local dev falls back to in-memory attempts so the game remains runnable.

Vitest covers the domain logic cheaply. The first tests should live around scoring, puzzle selection, duplicate attempts, and seed validation.

## Intentional Deferrals

- No auth provider yet.
- No hosted database picked yet.
- No component library yet.
- No analytics SDK yet.
- No AI puzzle generation yet.
- No real-time transport yet.

## References Checked

- Next.js App Router documentation: https://nextjs.org/docs/app
- Tailwind CSS Next.js installation guide: https://tailwindcss.com/docs/installation/framework-guides/nextjs
- Prisma schema/config documentation: https://www.prisma.io/docs/orm/reference/prisma-schema-reference
