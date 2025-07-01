# Development Database Setup Guide

## Overview

This guide explains how to set up and use the development database with anonymized data for the meetwell-momentum-tracker application.

## What's Been Set Up

### 1. Development Database (`meetko-dev-env`)
- **Project ID**: `ielnmsakalwjlsxdoqbv`
- **URL**: `https://ielnmsakalwjlsxdoqbv.supabase.co`
- **Purpose**: Safe development environment with anonymized data

### 2. Production Database (`hr-meeting-tracker`)
- **Project ID**: `qilmpwdewpcvrkoldhre`
- **URL**: `https://qilmpwdewpcvrkoldhre.supabase.co`
- **Purpose**: Live production data (SENSITIVE - HR data)

## Database Content

### Development Database Contains:

#### ✅ Real Data (Safe for Development):
- **Users**: All real users with authentication credentials
- **Employees**: Real employee information (names, departments, roles)
- **Relationships**: Real manager-employee relationships

#### 🔒 Anonymized Data (Privacy Protected):
- **Meetings**: 50 sample meetings with realistic but fake content
- **Meeting Summaries**: Generated professional meeting summaries
- **Personal Messages**: Anonymized or removed sensitive notes
- **Action Items**: Sample action items with realistic tasks
- **Scheduled Meetings**: 15 sample future meetings
- **Timeline Events**: Sample employee timeline events

### Data Statistics:
- **Users**: 9 (all real users can login)
- **Employees**: 22 (10 real + 12 sample employees)
- **Meetings**: 50 (all anonymized)
- **Scheduled Meetings**: 15 (sample data)
- **Timeline Events**: 8 (anonymized)

## Setup Instructions

### For Developers:

1. **Copy environment configuration:**
   ```bash
   cp env.development.example .env.local
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Login with real credentials:**
   - Use any of the existing user emails (e.g., `dimitar.siljanovski@intertec.io`)
   - Password: `Intertec123!@#`

### For Production Use:

1. **Copy production configuration:**
   ```bash
   cp env.production.example .env.production
   ```

2. **Deploy with production environment**

## Benefits of This Setup

### ✅ Security & Privacy:
- No sensitive HR meeting data exposed to developers
- Real authentication still works for testing
- Compliance with data protection regulations

### ✅ Development Experience:
- Realistic data structure and relationships
- All features work as expected
- Role-based access testing possible
- Performance testing with realistic data volume

### ✅ Team Collaboration:
- Multiple developers can work safely
- No risk of accidentally modifying production data
- Consistent development environment for all team members

## User Roles Available for Testing

### General Managers:
- `dimitar.siljanovski@intertec.io` - CEO
- `borche.ilioski@intertec.io` - COO

### People Developers (HR):
- `nikolina.spirovska@intertec.io` - People Development Specialist
- `bojana.milanova@intertec.io` - HR Specialist
- `aleksandra.veleva@intertec.io` - People Manager

### People Managers:
- `darko.cvetkovski@intertec.io` - CTO
- `igor.ginoski@intertec.io` - Team Lead
- `marija.vasileska@intertec.io` - Team Lead
- `aneta.pejchinoska@intertec.io` - Team Lead

## Sample Employees for Testing

The development database includes sample employees across different departments:
- Software Development (Developers, QA)
- Marketing
- Sales
- Human Resources

## Meeting Data Examples

All meeting data has been anonymized with:
- Professional but generic meeting summaries
- Sample action items and follow-ups
- Randomized mood scores (1-5)
- Realistic agendas and meeting types
- Sample personal notes (where applicable)

## Refresh Development Data

To refresh the development database with new anonymized data:

1. **Contact database administrator**
2. **Or run the anonymization scripts again**
3. **The process preserves user authentication**

## Environment Variables

### Development (.env.local):
```
VITE_SUPABASE_URL=https://ielnmsakalwjlsxdoqbv.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_ENVIRONMENT=development
```

### Production (.env.production):
```
VITE_SUPABASE_URL=https://qilmpwdewpcvrkoldhre.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_ENVIRONMENT=production
```

## Best Practices

### For Developers:
1. **Always use development database** for feature development
2. **Test role-based access** with different user accounts
3. **Don't worry about data corruption** - it's all sample data
4. **Report any missing test scenarios** for data generation

### For Team Leads:
1. **Onboard new developers** with development database access
2. **Review features** using development environment first
3. **Plan production deployments** carefully
4. **Monitor production database** access and usage

## Security Notes

### ⚠️ Important Reminders:
- **Development database** = Safe for all developers
- **Production database** = Sensitive HR data, restricted access
- **Never expose production credentials** in code or documentation
- **Use environment variables** for all database connections

## Support

For questions or issues with the development database setup:
1. Check this documentation first
2. Ask team members familiar with the setup
3. Contact the database administrator
4. Review Supabase project settings if needed

---

**Last Updated**: January 2025
**Database Version**: Development v1.0 