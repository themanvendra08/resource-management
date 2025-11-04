# Resource Management SaaS

A comprehensive SaaS application for managing projects, tasks, and employees built with Next.js, shadcn/ui, and NextAuth.js.

## Features

- **Authentication**: Email/password and OAuth (Google, GitHub) authentication
- **Multi-role System**: Admin, Project Manager, and Employee roles with role-based access control
- **Project Management**: Create, edit, and manage projects with timelines, budgets, and status tracking
- **Task Management**: Create tasks, assign to employees, track progress, and manage dependencies
- **Employee Management**: Manage team members, skills, availability, and assignments
- **Assignment System**: Assign employees to projects with role and allocation tracking
- **Dashboard**: Overview with analytics, charts, and recent activity
- **Timeline View**: Visual timeline of projects and tasks
- **Reports**: Analytics and reporting with charts and metrics
- **Settings**: User profile and admin settings

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI Components**: shadcn/ui
- **Authentication**: NextAuth.js v5
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form + Zod validation
- **State Management**: Zustand
- **Charts**: Recharts
- **Data Tables**: TanStack Table
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd resouce-management
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file in the root directory:
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Optional: OAuth providers
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Default Accounts

The application comes with seed data. You can use these accounts to log in:

- **Admin**: 
  - Email: `admin@example.com`
  - Password: `admin123`

- **Project Manager**: 
  - Email: `pm@example.com`
  - Password: `pm123`

- **Employee**: 
  - Email: `employee@example.com`
  - Password: `emp123`

## Project Structure

```
app/
├── (auth)/              # Authentication pages
│   ├── login/
│   └── register/
├── (dashboard)/         # Dashboard pages
│   ├── dashboard/
│   ├── projects/
│   ├── tasks/
│   ├── employees/
│   ├── timeline/
│   ├── reports/
│   └── settings/
├── api/                 # API routes
│   ├── auth/
│   ├── projects/
│   ├── tasks/
│   ├── employees/
│   ├── assignments/
│   └── analytics/
└── layout.tsx

components/
├── ui/                  # shadcn/ui components
├── dashboard/           # Dashboard components
├── projects/            # Project components
├── tasks/              # Task components
├── employees/          # Employee components
├── timeline/           # Timeline components
└── shared/             # Shared components

lib/
├── auth.ts             # NextAuth configuration
├── db.ts               # Mock data store
├── types.ts            # TypeScript types
├── validations.ts      # Zod schemas
└── permissions.ts      # Permission helpers
```

## Data Storage

This is a frontend-only application with mock data. All data is stored in:
- **In-memory**: During runtime
- **localStorage**: For persistence across page refreshes

Data is automatically seeded on first load if no data exists.

## Role-Based Access

- **Admin**: Full access to all features
- **Project Manager**: Can create/edit projects, assign tasks, view assigned employees
- **Employee**: Can view assigned projects/tasks, update task status, view own schedule

## Features in Detail

### Projects
- Create projects with name, description, timeline, budget
- Assign project managers
- Track project status (Planning, Active, On Hold, Completed, Cancelled)
- View project details with tasks and team members

### Tasks
- Create tasks linked to projects
- Assign tasks to employees
- Set priority (Low, Medium, High, Urgent)
- Track status (Todo, In Progress, Review, Done)
- Set due dates and estimated hours
- Track dependencies

### Employees
- Manage employee profiles
- Track skills and departments
- Set availability and working hours
- View current assignments and utilization

### Assignments
- Assign employees to projects
- Set role and allocation percentage
- Detect conflicts and capacity warnings

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Adding New Components

Use shadcn/ui CLI to add new components:
```bash
npx shadcn@latest add [component-name]
```

## Notes

- All API routes are mock implementations for frontend-only development
- Data persists in localStorage for development
- OAuth providers require environment variables (Google, GitHub client IDs/secrets)
- Role-based UI rendering throughout the application
- Responsive design for mobile/tablet/desktop
- Form validation using Zod schemas

## License

MIT
