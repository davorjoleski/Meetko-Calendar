# Meetko - HR People Management Application

**Where Every Relationship Begins**

Meetko is a comprehensive HR People Management application designed to facilitate meaningful professional relationships through structured 1-on-1 meetings, employee development tracking, and team management.

## Features

- **Role-based Dashboards**: Tailored views for People Developers, People Managers, General Managers, and Employees
- **1-on-1 Meeting Management**: Schedule, conduct, and track one-on-one meetings with mood scoring and action items
- **Employee Management**: Comprehensive employee profiles with performance metrics and development tracking
- **Real-time Analytics**: Company mood tracking, meeting compliance metrics, and team insights
- **Action Item Tracking**: Follow-up on meeting outcomes and track completion
- **Slack Integration**: Automated notifications and survey collection
- **Google Calendar Integration**: Seamless meeting scheduling

## Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI Components**: Radix UI + shadcn/ui + Tailwind CSS
- **Database**: Supabase (PostgreSQL + Auth + Real-time)
- **State Management**: TanStack Query
- **Routing**: React Router DOM

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd meetwell-momentum-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit the `.env` file with your actual values:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_DEV_PASSWORD=your_development_password
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:8080`

### HTTPS Setup (Optional)

For Slack integration and other secure features, you may need HTTPS in development:

```bash
# Using mkcert (recommended)
brew install mkcert
./scripts/setup-https-mkcert.sh

# Or generate SSL certificates manually
npm run generate-ssl
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components (shadcn/ui)
│   ├── dashboard/      # Dashboard-specific components
│   ├── employees/      # Employee management components
│   ├── meetings/       # Meeting-related components
│   └── layout/         # Layout components
├── hooks/              # Custom React hooks
├── pages/              # Page components
├── integrations/       # External service integrations
│   └── supabase/       # Supabase client and types
└── lib/                # Utility functions
```

## User Roles

- **People Developer**: HR professionals managing 30-50 employees each
- **People Manager**: Team leaders managing 5-20 people
- **General Manager**: Top-level management with complete database access
- **Employee**: Regular employees with read-only access to their own data

## Database Schema

The application uses 6 main tables:
- `users` - User authentication and profiles
- `employees` - Employee information and relationships
- `meetings` - 1-on-1 meeting records
- `meeting_topics` - Meeting agenda topics
- `action_items` - Follow-up tasks from meetings
- `manager_employee_relationships` - Team structure mapping

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build in development mode
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

### Code Style

- TypeScript with strict mode
- Standard.js formatting rules
- Functional components with hooks
- Early returns for guard clauses
- Descriptive naming conventions

## Deployment

The application is designed to be deployed on modern hosting platforms that support:
- Node.js applications
- Environment variable configuration
- HTTPS/SSL certificates

Popular deployment options:
- Vercel
- Netlify
- AWS Amplify
- Heroku

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is proprietary software developed by Intertec.

## Support

For support and questions, please contact the development team at Intertec.
