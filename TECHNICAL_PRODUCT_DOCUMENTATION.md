# MeetKo - Technical Product Documentation

## Executive Summary

**MeetKo** is a comprehensive HR and People Management application built with modern web technologies. It's designed to streamline one-on-one meetings, employee wellness tracking, and people development processes within organizations. The application provides role-based access control, real-time data synchronization, and AI-powered insights for HR professionals and managers.

## Application Overview

### Core Purpose
MeetKo serves as a centralized platform for:
- Managing 1-on-1 meetings between managers and employees
- Tracking employee mood and wellness metrics
- Scheduling and organizing team interactions
- Providing data-driven insights for people development
- Facilitating AI-powered HR analytics

### Key Value Propositions
1. **Streamlined Meeting Management**: Comprehensive 1-on-1 meeting tracking with mood scoring
2. **Role-Based Dashboards**: Customized interfaces for different organizational roles
3. **Real-Time Analytics**: Live data synchronization and reporting
4. **AI-Powered Insights**: Intelligent analysis of HR data and trends
5. **Integration Capabilities**: Slack and Google Calendar integration

## Technical Architecture

### Technology Stack

#### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite (NOT Gatsby)
- **UI Library**: Radix UI + shadcn/ui components
- **Styling**: Tailwind CSS with custom design system
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: React Router DOM
- **Charts**: Recharts for data visualization

#### Backend & Database
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Custom user switching system (no OAuth)
- **Real-time**: Supabase real-time subscriptions
- **Edge Functions**: Deno-based serverless functions
- **AI Integration**: Anthropic Claude API

#### Development Tools
- **Package Manager**: npm (NOT bun)
- **Linting**: ESLint with TypeScript rules
- **Development Server**: Vite dev server on port 8080

### Database Schema

The application uses 8 main database tables:

#### Core Tables
1. **users** - System users with roles and authentication
2. **employees** - Employee profiles and organizational data
3. **meetings** - Completed 1-on-1 meetings with outcomes
4. **scheduled_meetings** - Future meeting scheduling
5. **employee_timeline_events** - Employee lifecycle events
6. **events** - General organizational events

#### Key Relationships
- Users can be managers of multiple employees
- Employees have dedicated people developers
- Meetings link managers, employees, and scheduled meetings
- Timeline events track employee journey milestones

### User Roles & Permissions

#### 1. People Developer
- **Scope**: HR professionals caring for 30-50 employees
- **Permissions**:
  - Can see only their own meetings
  - Can create 1-on-1 meetings with ANY employee (not limited to assigned)
  - Full access to /employees page with all employee information
  - Can view employee mood, status, and last meeting data
- **Dashboard Features**: People care table, mood charts, scheduled meetings

#### 2. People Manager
- **Scope**: Team leaders managing 5-20 people
- **Permissions**:
  - Can see only their team members
  - Cannot see all employees in organization
  - Can create 1-on-1 meetings with their team members only
- **Dashboard Features**: Team table, recent meetings

#### 3. General Manager
- **Scope**: Top-level management with complete access
- **Permissions**:
  - Complete database access (all raw data)
  - Can function as People Manager if they have a team
  - Can create 1-on-1 meetings with everyone
  - Access to system settings and configuration
- **Dashboard Features**: Company-wide analytics, meeting compliance, all employee access

#### 4. Employee
- **Scope**: Regular employees with limited access
- **Permissions**:
  - Can see only their own meetings (regardless of who conducted them)
  - Can view raw data from their meetings
  - Currently read-only access
- **Dashboard Features**: Personal meetings, mood tracking

## Core Features & Functionality

### 1. Dashboard System

#### Role-Based Dashboards
Each user role receives a customized dashboard with relevant metrics and actions:

- **Responsive Design**: Adapts to different screen sizes
- **Real-Time Updates**: Live data synchronization
- **Interactive Components**: Clickable metrics and drill-down capabilities
- **Visual Analytics**: Charts and progress indicators

#### Key Dashboard Components
- **Metric Cards**: Key performance indicators
- **Recent Meetings**: Latest meeting summaries
- **Mood Charts**: Employee wellness visualization
- **Team Tables**: Employee status and information
- **Scheduled Meetings**: Upcoming meeting overview

### 2. Meeting Management

#### 1-on-1 Meeting Features
- **Meeting Recording**: Comprehensive meeting documentation
- **Mood Scoring**: 1-10 scale employee mood tracking
- **Action Items**: Task assignment and follow-up tracking
- **Status Management**: Meeting outcome categorization
- **Meeting Types**: Different meeting categories and purposes

#### Scheduling System
- **Calendar Integration**: Google Calendar synchronization
- **Reminder System**: Automated meeting reminders
- **Recurring Meetings**: Scheduled regular check-ins
- **Meeting Templates**: Pre-configured meeting structures

#### Meeting Data Structure
```typescript
interface Meeting {
  id: string
  date: string
  summary: string
  mood_score: number (1-10)
  status: 'completed' | 'cancelled' | 'rescheduled'
  agenda: string
  action_points: ActionItem[]
  followups: FollowUp[]
  manager_id: string
  employee_id: string
}
```

### 3. Employee Management

#### Employee Profiles
- **Personal Information**: Names, contact details, demographics
- **Organizational Data**: Department, position, manager relationships
- **Status Tracking**: Employment status and lifecycle events
- **Integration Fields**: Slack and Google Calendar connections

#### Employee Analytics
- **Performance Metrics**: Meeting frequency and outcomes
- **Mood Trends**: Historical wellness tracking
- **Timeline Events**: Career milestone tracking
- **Relationship Mapping**: Manager and people developer assignments

### 4. Reporting & Analytics

#### Weekly Reports
- **Executive Summaries**: High-level organizational health
- **Employee Status Tracking**: Wellness and engagement metrics
- **Trend Analysis**: Week-over-week comparisons
- **Action Item Tracking**: Outstanding tasks and follow-ups

#### Real-Time Metrics
- Meeting compliance rates
- Average mood scores
- Employee engagement levels
- Department-wise analytics

### 5. Integration Capabilities

#### Slack Integration
- **OAuth Authentication**: Secure Slack workspace connection
- **User Mapping**: Employee-to-Slack user correlation
- **Notification System**: Meeting reminders and updates
- **Status Synchronization**: Real-time status updates

#### Google Calendar Integration
- **Calendar Sync**: Two-way meeting synchronization
- **Event Creation**: Automatic meeting scheduling
- **Reminder Management**: Integrated notification system
- **Conflict Detection**: Schedule overlap prevention

## User Interface Design

### Design System
- **Component Library**: shadcn/ui with Radix UI primitives
- **Color Scheme**: Professional blue/gray palette with accent colors
- **Typography**: Modern, readable font stack
- **Responsive Design**: Mobile-first approach with desktop optimization

### Key UI Components
- **Sidebar Navigation**: Collapsible role-based menu
- **Data Tables**: Sortable, filterable employee and meeting lists
- **Modal Dialogs**: Meeting creation and editing interfaces
- **Chart Visualizations**: Mood trends and analytics displays
- **Form Controls**: Comprehensive input handling and validation

### User Experience Features
- **User Switching**: Development feature for role testing
- **Loading States**: Skeleton loaders and progress indicators
- **Error Handling**: Graceful error messages and recovery
- **Accessibility**: ARIA labels and keyboard navigation support

## Security & Data Protection

### Authentication System
- **Custom User Management**: Internal user switching system
- **Role-Based Access Control**: Granular permission management
- **Session Management**: Secure user state handling
- **Development Tools**: User impersonation for testing

### Data Security
- **Row Level Security**: Database-level access control
- **API Security**: Supabase service role key protection
- **Input Validation**: Client and server-side data validation
- **Audit Trails**: Meeting and action tracking

## Performance & Scalability

### Optimization Strategies
- **Query Optimization**: Efficient database queries with joins
- **Caching Strategy**: TanStack Query for smart data caching
- **Code Splitting**: React lazy loading for route-based splitting
- **Bundle Optimization**: Vite build optimization

### Real-Time Features
- **Live Data Sync**: Supabase real-time subscriptions
- **Optimistic Updates**: Immediate UI feedback
- **Background Sync**: Automatic data refresh
- **Conflict Resolution**: Concurrent update handling

## Development & Deployment

### Development Environment
- **Local Setup**: npm run dev on port 8080
- **Hot Reloading**: Vite development server
- **TypeScript**: Full type safety throughout application
- **ESLint**: Code quality and consistency enforcement

### Project Structure
```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components (shadcn/ui)
│   ├── dashboard/      # Dashboard-specific components
│   ├── employees/      # Employee management components
│   ├── meetings/       # Meeting-related components
│   └── layout/         # Layout and navigation components
├── hooks/              # Custom React hooks
├── pages/              # Route components
├── integrations/       # External service integrations
└── lib/                # Utility functions
```

### Database Management
- **Migrations**: Supabase migration system
- **Schema Evolution**: Version-controlled database changes
- **Data Seeding**: Development data population
- **Backup Strategy**: Automated database backups

## API & Integration Points

### Supabase Functions
1. **google-calendar**: Calendar synchronization
2. **slack-interactive**: Slack webhook handling

### External APIs
- **Google Calendar API**: Meeting scheduling and synchronization
- **Slack API**: Team communication integration

## Monitoring & Analytics

### Application Monitoring
- **Error Tracking**: Client-side error reporting
- **Performance Metrics**: Page load and query performance
- **User Analytics**: Feature usage and engagement tracking
- **Health Checks**: System availability monitoring

### Business Intelligence
- **Meeting Analytics**: Frequency, outcomes, and trends
- **Employee Wellness**: Mood tracking and analysis
- **Organizational Health**: Department and team metrics
- **Predictive Insights**: AI-powered trend forecasting

## Future Roadmap & Enhancements

### Planned Features
1. **Enhanced Analytics**: Advanced reporting dashboards
2. **Mobile Application**: Native mobile app development
3. **Advanced AI**: More sophisticated HR insights
4. **Integration Expansion**: Additional third-party services
5. **Workflow Automation**: Automated HR processes

### Technical Improvements
- **Performance Optimization**: Further query and rendering improvements
- **Security Enhancements**: Advanced authentication options
- **Scalability**: Multi-tenant architecture support
- **API Development**: Public API for third-party integrations

## Conclusion

MeetKo represents a comprehensive, modern approach to HR and people management technology. Built with cutting-edge web technologies and designed around user-centric principles, it provides organizations with the tools needed to foster employee development, track wellness, and maintain effective communication channels.

The application's role-based architecture ensures that each user receives relevant information and capabilities while maintaining data security and privacy. With its AI-powered insights, real-time synchronization, and extensive integration capabilities, MeetKo is positioned to scale with growing organizations and evolving HR needs.

---

**Document Version**: 1.0  
**Last Updated**: December 2024  
**Application Version**: Current Production Build  
**Database Project ID**: qilmpwdewpcvrkoldhre 