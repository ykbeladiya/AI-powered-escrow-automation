# Escrow AI Platform

Full-stack monorepo for the Escrow AI Platform.

## Structure

```
/escrow-ai-platform
  /backend      - NestJS backend application
  /frontend     - Next.js frontend application (App Router)
  /infrastructure - AWS CDK infrastructure code
  /docs         - Architecture and schema documentation
```

## Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0

## Getting Started

### Install dependencies

```bash
pnpm install
```

### Development

Run both backend and frontend in development mode:

```bash
pnpm dev
```

Or run them separately:

```bash
# Backend only (runs on http://localhost:3000)
pnpm dev:backend

# Frontend only (runs on http://localhost:3001)
pnpm dev:frontend
```

### Build

Build all projects:

```bash
pnpm build
```

Build individual projects:

```bash
pnpm build:backend
pnpm build:frontend
```

### Linting

Lint all projects:

```bash
pnpm lint
```

Lint individual projects:

```bash
pnpm lint:backend
pnpm lint:frontend
```

## Workspace Scripts

The root `package.json` contains workspace scripts that can be run from the root directory:

- `pnpm dev` - Run both backend and frontend in development mode
- `pnpm build` - Build all projects
- `pnpm lint` - Lint all projects

## Technologies

- **Backend**: NestJS (TypeScript)
- **Frontend**: Next.js 14 with App Router (TypeScript, Tailwind CSS)
- **Package Manager**: pnpm workspaces
- **Infrastructure**: AWS CDK (optional)

