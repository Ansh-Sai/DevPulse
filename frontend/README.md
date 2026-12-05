# DevPulse Frontend

React + TypeScript + Vite frontend. The app's existing pages and components are retained, with API configuration adjusted to work with the included backend and a restrained warm-charcoal/copper brand accent.

## Setup

```bash
npm install
```

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=http://localhost:4000/api/v1
VITE_WS_URL=
VITE_USE_MOCK_DATA=false
```

Start the backend first, then:

```bash
npm run dev
```

## Build

```bash
npm run build
```

For mock/demo data only, set `VITE_USE_MOCK_DATA=true`.
