# CodeVerdict - Frontend

## 1. Project Overview

CodeVerdict is an AI-assisted online coding assessment and evaluation platform designed for students, teachers, and administrators.

The frontend provides role-based interfaces for authentication, problem management, coding assessments, and other platform workflows.

## 2. Technology Stack

- **React 19** â€“ Building the user interface.
- **TypeScript** â€“ Type-safe application development.
- **Vite** â€“ Frontend development server and build tool.
- **Tailwind CSS 4** â€“ Styling and responsive layouts.
- **React Router 7** â€“ Client-side routing.
- **Monaco Editor** â€“ Code editor for student solutions and teacher references.

## 3. Prerequisites

Make sure the following are installed:

- Node.js (24 recommended)
- npm
- Git

## 4. Installation

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

## 5. Run the Development Server

Start the frontend development server:

```bash
npm run dev
```

Vite will display the local development URL in the terminal.

Open that URL in your browser.

## 6. Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Runs TypeScript checks and creates a production build |
| `npm run lint` | Runs ESLint |
| `npm run preview` | Previews the production build |

## 7. Project Structure

```text
frontend/
|-- public/
|-- src/
|   |-- components/
|   |-- layouts/
|   |-- pages/
|   |   |-- auth/
|   |   |-- admin/
|   |   |-- student/
|   |   |-- teacher/
|   |   |-- errors/
|   |-- routes/
|   |-- App.tsx
|   |-- App.css
|   |-- index.css
|-- tests/
|-- package.json
|-- vite.config.ts
```

## 8. Workspace behavior and verification

- AUTH-01/02. Login and protected routes wait for the session response. A valid deep link stays in place. Tabs share the browser session and recheck `/me` on a change signal, return to visibility or restoration from the back-forward cache. The signal carries no account data. Server authorization remains authoritative.
- UI-01 and STU-01. The navy and teal workspace includes parent links, in-memory filters scoped to the mounted account, action notifications and local timestamps. Queued operations can still fail. Use the status panels for the latest outcome.
- SUB-02. Both assessment views estimate remaining time from the server sample and deadline using elapsed monotonic time. Amber begins at five minutes and red at one minute. Expiry and automatic submission remain server responsibilities.
- EDU-01. Teacher assignment still accepts IDs. A searchable picker needs a Teacher-authorized directory of eligible students with ID, name and email. The Admin account list is outside this scope.

From this directory run `node --test --test-isolation=none tests/*.test.ts`, `npm run lint` and `npm run build`. These checks do not verify browser rendering, session cookies, Monaco loading or real-time grading. For an isolated browser review check direct route reloads, session changes between tabs, navigation with unsaved edits, narrow screens, reduced motion and deadline transitions with disposable fixtures.

### Delivery evidence (2026-12-31)

- The final local run passed **184 frontend tests**, `tsc -b`, ESLint, the production build and `git diff --check`. Vite reported only the existing non-blocking 625.18 kB JavaScript chunk and Tailwind timing warnings.
- Manual HTTPS acceptance on `https://localhost:5175` verified same-page refresh and session restoration for Admin, Teacher and Student, plus visible Back links and breadcrumbs. Teacher problem creation displayed a success notification.
- Earlier release-candidate end-to-end evidence remains separate from this UI-polish verification: it covered the disposable HTTPS workflow, seeded execution, Run/Submit and released-result journeys on the accepted backend fixture. It is not evidence that the latest UI-polish source completed those live workflows.
- Latest Student live countdown, draft persistence, Run/Submit notifications and released-results acceptance remain blocked because no eligible active assessment was available on the 5175 backend. That backend also lacks the verification-status `GET` endpoint expected by the latest Teacher frontend.
- Port 5176 is a static-only visual preview. It does not provide authenticated API workflows and must not be treated as live acceptance evidence. Searchable Student selection remains deferred because no authorized Student directory endpoint is available to Teachers.
- No security bypasses, mock authentication, mock API responses, backend modifications or production data changes were introduced by the UI-polish work.

## 9. Development Notes

- Follow the project's root `AGENTS.md` instructions.
- Keep frontend and backend responsibilities separate.
- Use the agreed API contract for future integration.
- Do not add sample data or fake successful responses to represent unfinished backend functionality.
