# Semantic Search Monorepo

A modern, high-performance monorepo for a semantic search service, built with Turborepo, NestJS, Vite, React, and Biome.

## Project Structure

This monorepo includes the following applications and packages:

### Applications

- `apps/api`: A backend API built with [NestJS](https://nestjs.com/).
- `apps/web`: A frontend web application built with [Vite](https://vitejs.dev/), [React](https://reactjs.org/), and [Tailwind CSS v4](https://tailwindcss.com/).

### Packages

- `@repo/ui`: A shared UI component library based on [Shadcn UI](https://ui.shadcn.com/) patterns, including core components like Button, Input, and Field.
- `@repo/typescript-config`: Shared TypeScript configurations used throughout the monorepo.

## Tooling & Features

- **[Turborepo](https://turborepo.dev/)**: High-performance monorepo build system.
- **[Biome](https://biomejs.dev/)**: One toolchain for web projects, replacing ESLint and Prettier for blazing-fast linting and formatting.
- **[Husky](https://typicode.github.io/husky/)**: Git hooks for ensuring code quality (pre-commit checks).
- **[Tailwind CSS v4](https://tailwindcss.com/blog/tailwindcss-v4-alpha)**: Using the new Vite plugin for optimal performance and developer experience.

## Getting Started

### Installation

```sh
npm install
```

### Development

To start all applications in development mode:

```sh
npx turbo dev
```

To develop a specific app (e.g., `web`):

```sh
npx turbo dev --filter=web
```

### Building

To build all apps and packages:

```sh
npx turbo build
```
