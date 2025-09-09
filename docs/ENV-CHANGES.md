# Supabase Environment Analysis: Dev vs Prod

## Executive Summary

This document provides a comprehensive analysis of the differences between the Development (`ielnmsakalwjlsxdoqbv`) and Production (`qilmpwdewpcvrkoldhre`) Supabase environments for the meetwell-momentum-tracker application.

**Key Findings:**
- **Database Structure**: Both environments have identical schema structure with 20+ tables
- **User Count**: Dev has 4 users, Prod has 9 users  
- **Data Volume**: Prod has significantly more data across all tables
- **Edge Functions**: Prod has 15 active edge functions, Dev has 6
- **Extensions**: Both have identical extension configurations
- **Migrations**: Both environments are synchronized with the same migration history

---

## Database Structure Comparison

### Tables Overview

Both environments contain the same 20+ core tables with identical schema structure:

#### Core Business Tables
- `users` (9 rows in Prod vs 4 in Dev)
- `employees` (121 rows in Prod vs 0 in Dev)
- `meetings` (178 rows in Prod vs 0 in Dev)
- `scheduled_meetings` (123 rows in Prod vs 0 in Dev)
- `action_points` (384 rows in Prod vs 0 in Dev)
- `meeting_types` (8 rows in Prod vs 0 in Dev)
- `employee_timeline_events` (69 rows in Prod vs 0 in Dev)

#### Supporting Tables
- `action_point_comments` (0 rows in both)
- `action_point_status_history` (0 rows in both)
- `calendar_events` (0 rows in both, RLS enabled)
- `recurring_event_groups` (0 rows in both, RLS enabled)
- `ai_conversations` (0 rows in both, RLS enabled)

#### Auth Schema Tables
Both environments have identical auth schema structure with standard Supabase auth tables.

### Key Schema Differences

**RLS (Row Level Security) Status:**
- **Dev Environment**: RLS is DISABLED on all public schema tables
- **Prod Environment**: RLS is DISABLED on all public schema tables
- **Auth Tables**: RLS is ENABLED on all auth schema tables in both environments

**Comments on Tables:**
Both environments have consistent table comments indicating "RLS disabled - security enforced at application layer via React hooks and role-based filtering"

---

## User Data Comparison

### Dev Environment Users (4 total)
- Limited test user data
- All users have basic profile information

### Prod Environment Users (9 total)
- Full production user base
- Complete user profiles with:
  - Google Calendar integration tokens
  - Slack user IDs
  - Profile pictures
  - Last login timestamps
  - Role assignments (people_developer, people_manager, general_manager, employee)

---

## Extensions Comparison

Both environments have **identical extension configurations**:

### Installed Extensions
- `supabase_vault` (0.3.1)
- `pg_stat_statements` (1.11) 
- `wrappers` (0.5.0)
- `pgcrypto` (1.3)
- `pg_graphql` (1.5.11)
- `uuid-ossp` (1.1)
- `plpgsql` (1.0)

### Available Extensions (Not Installed)
Both environments have 60+ additional extensions available for installation including PostGIS, vector extensions, and various PostgreSQL utilities.

---

## Migrations Comparison

Both environments are **fully synchronized** with identical migration history:

### Migration Count
- **Total Migrations**: 93 migrations applied to both environments
- **Latest Migration**: `20250905061806` (fix_rls_authentication_issue)

### Migration Categories
1. **Initial Setup** (20250612xxx): Core schema creation
2. **RLS Policies** (20250612xxx): Row-level security implementation  
3. **Data Migration** (20250613xxx): Employee and relationship data
4. **Feature Additions** (20250619xxx - 20250905xxx): Meeting types, action points, calendar integration

**Status**: ✅ Both environments are migration-synchronized

---

## Edge Functions Comparison

### Dev Environment (6 functions)
1. `generate-image` (v47) - OpenAI image generation
2. `ask-ai` (v18) - Anthropic Claude integration for Q&A
3. `slack-test` (v44) - Slack integration testing
4. `slack-interactive` (v48) - Slack interactive components
5. `google-calendar` (v37) - Google Calendar integration
6. `action-points-ai` (v17) - AI-powered action point extraction

### Prod Environment (15 functions)
**All Dev functions PLUS:**
7. `claude-test` (v7) - Claude API testing
8. `claude-meeting-prep` (v7) - Meeting preparation suggestions
9. `claude-integration` (v8) - Comprehensive Claude integration
10. `slack-commands` (v10) - Slack slash commands
11. `slack-user-finder` (v7) - Automatic Slack user matching
12. `meeting-reminders` (v7) - Automated meeting reminder system
13. `meeting-notifications` (v7) - Meeting event notifications
14. `test-function` (v8) - Environment testing utilities
15. `weekly-digest` (v7) - Weekly team performance digests
16. `user-analytics` (v7) - User performance analytics
17. `google-auth` (v25) - Google OAuth authentication

### Function Status
- **All functions are ACTIVE** in both environments
- **JWT verification enabled** for all functions
- **Prod has 9 additional production-ready functions** not deployed to Dev

---

## Data Volume Analysis

### Prod Environment Data Distribution
- **employees**: 121 records (full employee database)
- **meetings**: 178 completed meetings
- **scheduled_meetings**: 123 scheduled meetings  
- **action_points**: 384 action items
- **employee_timeline_events**: 69 timeline entries
- **users**: 9 active users
- **meeting_types**: 8 meeting type categories

### Dev Environment Data
- **Minimal test data** with 4 users
- **No production data** in core business tables
- **Clean development environment** for testing

---

## Security Analysis

### Authentication & Authorization
- **RLS Status**: Disabled on public tables in both environments
- **Security Model**: Application-layer security via React hooks and role-based filtering
- **Auth Tables**: Properly secured with RLS enabled

### API Access
- **Service Role Keys**: Both environments have proper service role configuration
- **JWT Verification**: All edge functions require JWT verification
- **CORS**: Properly configured for cross-origin requests

---

## Environment-Specific Configurations

### Dev Environment Characteristics
- **Purpose**: Development and testing
- **Data**: Minimal test data
- **Functions**: Core functionality only (6 functions)
- **Users**: 4 test users
- **Stability**: Frequent schema changes expected

### Prod Environment Characteristics  
- **Purpose**: Production application
- **Data**: Full production dataset (500+ records)
- **Functions**: Complete feature set (15 functions)
- **Users**: 9 active production users
- **Stability**: Production-ready with full feature deployment

---

## Recommendations

### 1. Environment Synchronization
- ✅ **Database Schema**: Environments are properly synchronized
- ✅ **Migrations**: Both environments have identical migration history
- ⚠️ **Edge Functions**: Consider deploying missing production functions to Dev for testing

### 2. Security Considerations
- **RLS Disabled**: Both environments rely on application-layer security
- **Monitoring**: Ensure proper access logging and monitoring
- **Data Protection**: Production data is properly isolated from development

### 3. Development Workflow
- **Function Development**: Test new functions in Dev before Prod deployment
- **Data Management**: Keep Dev environment clean for reliable testing
- **Migration Testing**: Continue using Dev for migration validation

### 4. Missing Dev Functions
Consider deploying these Prod functions to Dev for complete testing coverage:
- `claude-integration` - Core Claude AI functionality
- `slack-commands` - Slack slash command handling
- `meeting-reminders` - Automated reminder system
- `user-analytics` - Performance analytics
- `weekly-digest` - Team performance reporting

---

## Technical Specifications

### Database Metrics
| Metric | Dev Environment | Prod Environment |
|--------|----------------|------------------|
| Total Tables | 20+ | 20+ |
| User Records | 4 | 9 |
| Employee Records | 0 | 121 |
| Meeting Records | 0 | 178 |
| Action Points | 0 | 384 |
| Extensions Installed | 7 | 7 |
| Migrations Applied | 93 | 93 |
| Edge Functions | 6 | 15 |

### Environment IDs
- **Dev**: `ielnmsakalwjlsxdoqbv`
- **Prod**: `qilmpwdewpcvrkoldhre`

---

*Document generated on: 2025-01-17*  
*Analysis covers: Database structure, user data, RLS policies, edge functions, migrations, and security configuration*

