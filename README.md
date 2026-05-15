# 🛡️ FinSecure

A state-of-the-art **Financial Fraud Intelligence Network** designed to facilitate real-time sharing and detection of fraudulent activities across a collaborative network of financial institutions.

---

## 🌟 Overview

The **FinSecure** platform is a comprehensive system built to combat financial crime through collaboration and AI-driven insights. It enables institutions to share fraud patterns, maintain shared blacklists, and receive real-time alerts on emerging threats.

### Key Features
- **🚫 Global Blacklist:** Unified registry of high-risk entities (accounts, IPs, devices, etc.).
- **🧩 Fraud Pattern Recognition:** Collaborative database for sharing and tracking complex fraud schemes.
- **⚡ Real-time Threat Alerts:** Immediate notification system for anomalous activities and pattern matches.
- **🧠 AI Cluster Detection:** Intelligent grouping of suspicious actors into operational fraud rings.
- **📊 Institutional Network:** Secure platform for banks, fintechs, and payment processors to collaborate.

---

## 🏗️ Architecture & Stack

This project is organized as a high-performance **pnpm Monorepo** for optimal developer experience and modularity.

### 💻 Technologies
- **Frontend:** [React](https://react.dev/) + [Vite](https://vitejs.dev/) + [Tailwind CSS](https://tailwindcss.com/)
- **Backend:** [Node.js](https://nodejs.org/) (v24) + [Express 5](https://expressjs.com/)
- **Database:** [PostgreSQL](https://www.postgresql.org/) + [Drizzle ORM](https://orm.drizzle.team/)
- **API Spec:** [OpenAPI 3.1](https://www.openapis.org/) + [Orval](https://orval.dev/) (Client Generation)
- **Validation:** [Zod](https://zod.dev/)
- **State Management:** [TanStack Query](https://tanstack.com/query/latest)

### 📂 Repository Map
- `artifacts/ffin`: Primary React frontend application.
- `artifacts/api-server`: Core Express API server.
- `lib/api-spec`: Source of truth for API contracts (OpenAPI YAML).
- `lib/db`: Database schema definitions and migrations.
- `lib/api-client-react`: Automatically generated API hooks for the frontend.
- `lib/api-zod`: Shared validation schemas.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS recommended, v24 preferred)
- [pnpm](https://pnpm.io/) (v9+)
- [PostgreSQL](https://www.postgresql.org/)

### Setup & Installation
1.  **Clone the repository**
2.  **Install dependencies:**
    ```bash
    pnpm install
    ```
3.  **Environment Variables:** Create a `.env` file in the root (and in `artifacts/api-server`) with:
    ```env
    DATABASE_URL=postgresql://user:password@localhost:5432/fraud_intel
    ```

### Running the Application
| Task | Command |
| :--- | :--- |
| **Start Backend** | `pnpm --filter @workspace/api-server run dev` |
| **Start Frontend** | `pnpm --filter @workspace/ffin run dev` |
| **Typecheck All** | `pnpm run typecheck` |
| **Full Build** | `pnpm run build` |
| **Push DB Schema**| `pnpm --filter @workspace/db run push` |
| **Codegen API** | `pnpm --filter @workspace/api-spec run codegen` |

---

## 📜 License & Copyright

Copyright © 2026 **Fidel Mbeo**. All Rights Reserved.

See [ALL_RIGHTS_RESERVED.md](./ALL_RIGHTS_RESERVED.md) for full legal details.
