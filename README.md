# SiteMargin Frontend

React + TypeScript client for the SiteMargin platform, built with Vite.

## Stack

- React 19 + TypeScript
- Vite
- ESLint (flat config)
- Axios for API calls, React Router for navigation

## Layout

```
src/
├── api/          # axios client and typed API calls, one module per backend resource
├── App.tsx
└── main.tsx
```

## Local development

```bash
npm install
npm run dev
```

Set `VITE_API_BASE_URL` in a `.env` file (see `.env.example`) to point at the backend.

## Lint and build

```bash
npm run lint
npm run build
```
