# Tensor Flow 3D — Interactive Layout Engine

An interactive, high-performance 3D visualization platform built with **Next.js**, **Three.js (CSS3DRenderer)**, and **@tweenjs/tween.js**. Operates in dynamic 3D space, rendering structured records across Table, Sphere, Double Helix, and Grid layouts.

---

## Technical Stack & Architecture

- **Framework**: Next.js 16 (App Router) & React 19
- **Rendering Engine**: Three.js `CSS3DRenderer`
- **Animation System**: `@tweenjs/tween.js` (Explicit `TWEEN.Group` memory scoping)
- **Authentication**: NextAuth.js (Google OAuth & Local Development Bypass)
- **Data Pipeline**: Google Sheets API v4 with fallback mock dataset

---

## Environment Setup (`.env.local`)

To run locally with Google Sheets integration and OAuth, create a `.env.local` file in the project root:

```ini
# Google OAuth Credentials (Optional for production auth)
GOOGLE_OAUTH_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_OAUTH_CLIENT_SECRET="your-client-secret"

# Google Service Account (Spreadsheet Read API)
GOOGLE_SERVICE_ACCOUNT_EMAIL="your-service-account@project.iam.gserviceaccount.com"
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour-key\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEET_ID="your-spreadsheet-id"

# NextAuth Configuration
NEXTAUTH_SECRET="f3b2d1c0e9a87d6c5b4a3f2e1d0c9b8a"
NEXTAUTH_URL="http://localhost:3000"

# Node Runtime Options
NODE_OPTIONS="--no-deprecation"
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to launch the application.

### 3. Production Build & Test
```bash
npm run build
npm run start
```

---

## Visual Layout Math & Config

Layout parameters (tile dimensions, grid rows/cols, sphere radius, helix vertical pitch) are centralized in [`src/config/visualConfig.ts`](src/config/visualConfig.ts):

- **Table**: 20×10 grid centered around the origin.
- **Sphere**: Uniform Fibonacci spiral projection ($R=800$).
- **Double Helix**: Intertwined dual-strand helix with 180° phase shift and expanded vertical pitch ($55\text{px}$) for distinct strand clarity.
- **Grid**: $5 \times 4 \times 10$ matrix volume ($R_x=400, R_y=400, R_z=1000$).
- **Max Tiles**: Hard-capped at 200 items (`maxTiles: 200`) to guarantee matrix index safety and frame rate stability.
