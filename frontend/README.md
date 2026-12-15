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
- **Monaco Editor** â€“ Code editor integration (planned for the coding workspace).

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

## 8. Current Development Status

The frontend foundation includes:

- Authentication page interfaces.
- Student, Teacher, and Admin layouts.
- Role-based route organization.
- Shared UI and form components.
- Teacher Problem Bank listing interface.
- Authentication validation tests.
- Responsive styling using the Lavender Dusk design system.

**Development limitations:**

- Authentication forms are not yet connected to backend APIs.
- Backend data integration is pending.
- Coding execution and AI evaluation workflows are not yet integrated.
- Some dashboard and workflow pages currently use placeholder content.

## 9. Development Notes

- Follow the project's root `AGENTS.md` instructions.
- Keep frontend and backend responsibilities separate.
- Use the agreed API contract for future integration.
- Do not add sample data or fake successful responses to represent unfinished backend functionality.
