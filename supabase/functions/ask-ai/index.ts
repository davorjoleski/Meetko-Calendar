
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { question, userId } = await req.json()
    
    if (!question) {
      throw new Error('Question is required')
    }

    if (!userId) {
      throw new Error('User ID is required')
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    console.log('Processing question for user:', userId)

    // Verify user exists in your users table
    const { data: user, error: userError } = await supabaseClient
      .from('users')
      .select('id, full_name, role')
      .eq('id', userId)
      .single()

    if (userError || !user) {
      console.error('User verification error:', userError)
      throw new Error('User not found or invalid')
    }

    console.log('User verified:', user.full_name)

    // Fetch comprehensive database data for AI context
    const [employeesResult, meetingsResult, usersResult, timelineEventsResult, scheduledMeetingsResult] = await Promise.all([
      supabaseClient.from('employees').select('*').limit(100),
      supabaseClient.from('meetings').select('*').limit(100),
      supabaseClient.from('users').select('id, full_name, email, role, department, position').limit(100),
      supabaseClient.from('employee_timeline_events').select('*').limit(100),
      supabaseClient.from('scheduled_meetings').select('*').limit(100)
    ])

    // Get aggregated statistics
    const [employeeStats, meetingStats, scheduledStats] = await Promise.all([
      supabaseClient.from('employees').select('department, position, status, gender, city, country'),
      supabaseClient.from('meetings').select('mood_score, status, meeting_type, date'),
      supabaseClient.from('scheduled_meetings').select('scheduled_date, status, meeting_type')
    ])

    // Calculate some basic statistics
    const totalEmployees = employeesResult.data?.length || 0
    const totalMeetings = meetingsResult.data?.length || 0
    const totalScheduledMeetings = scheduledMeetingsResult.data?.length || 0
    const avgMoodScore = meetingStats.data?.reduce((sum, m) => sum + (m.mood_score || 0), 0) / (meetingStats.data?.length || 1)
    
    // Department breakdown
    const departmentCounts = employeeStats.data?.reduce((acc, emp) => {
      acc[emp.department || 'Unknown'] = (acc[emp.department || 'Unknown'] || 0) + 1
      return acc
    }, {} as Record<string, number>) || {}

    // Gender breakdown
    const genderCounts = employeeStats.data?.reduce((acc, emp) => {
      acc[emp.gender || 'Unknown'] = (acc[emp.gender || 'Unknown'] || 0) + 1
      return acc
    }, {} as Record<string, number>) || {}

    // Recent meetings
    const recentMeetings = meetingsResult.data?.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10) || []

    // Upcoming scheduled meetings (next 30 days)
    const now = new Date()
    const futureDate = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000)) // 30 days from now
    const upcomingScheduledMeetings = scheduledMeetingsResult.data?.filter(meeting => {
      const meetingDate = new Date(meeting.scheduled_date)
      return meetingDate >= now && meetingDate <= futureDate
    }).sort((a, b) => new Date(a.scheduled_date).getTime() - new Date(b.scheduled_date).getTime()) || []

    // Create comprehensive context for the AI
    const databaseContext = `
    You are an AI assistant specialized in HR data analysis for this company. You have access to real-time company data and should provide accurate, data-driven insights.

    CURRENT COMPANY DATA SUMMARY:
    - Total Employees: ${totalEmployees}
    - Total Meetings Recorded: ${totalMeetings}
    - Total Scheduled Meetings: ${totalScheduledMeetings}
    - Average Employee Mood Score: ${avgMoodScore.toFixed(1)}/10
    - Upcoming Scheduled Meetings (Next 30 days): ${upcomingScheduledMeetings.length}
    
    DEPARTMENT BREAKDOWN:
    ${Object.entries(departmentCounts).map(([dept, count]) => `- ${dept}: ${count} employees`).join('\n')}
    
    GENDER DISTRIBUTION:
    ${Object.entries(genderCounts).map(([gender, count]) => `- ${gender}: ${count} employees`).join('\n')}

    RECENT COMPLETED MEETINGS (Last 10):
    ${recentMeetings.map(m => `- ${new Date(m.date).toLocaleDateString()}: Mood ${m.mood_score}/10, Status: ${m.status}, Type: ${m.meeting_type}`).join('\n')}

    UPCOMING SCHEDULED MEETINGS (Next 30 days):
    ${upcomingScheduledMeetings.map(m => `- ${new Date(m.scheduled_date).toLocaleDateString()} at ${new Date(m.scheduled_date).toLocaleTimeString()}: Status: ${m.status}, Type: ${m.meeting_type}`).join('\n')}

    AVAILABLE DATA TABLES WITH SAMPLE DATA:

    1. EMPLOYEES TABLE (${totalEmployees} total records):
    ${JSON.stringify(employeesResult.data?.slice(0, 5) || [], null, 2)}

    2. COMPLETED MEETINGS TABLE (${totalMeetings} total records):
    ${JSON.stringify(meetingsResult.data?.slice(0, 3) || [], null, 2)}

    3. SCHEDULED MEETINGS TABLE (${totalScheduledMeetings} total records):
    ${JSON.stringify(scheduledMeetingsResult.data?.slice(0, 5) || [], null, 2)}

    4. USERS TABLE:
    ${JSON.stringify(usersResult.data?.slice(0, 3) || [], null, 2)}

    5. EMPLOYEE TIMELINE EVENTS TABLE:
    ${JSON.stringify(timelineEventsResult.data?.slice(0, 3) || [], null, 2)}

    INSTRUCTIONS:
    - Always provide specific, data-driven answers based on the actual data shown above
    - Include relevant statistics and numbers in your responses
    - If asked about trends, analyze the data patterns from the provided datasets
    - If asked about specific people, departments, or time periods, focus on that subset from the data above
    - For scheduled meetings questions, use the SCHEDULED MEETINGS data provided above
    - For completed meetings questions, use the COMPLETED MEETINGS data provided above
    - If you don't have enough data to answer accurately, say so and suggest what additional information would be helpful
    - Format your responses clearly with bullet points or sections when appropriate
    - Always be professional and maintain confidentiality regarding sensitive employee information
    - When referring to dates, always consider the current date context for "upcoming" or "recent" queries
    `

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': Deno.env.get('ANTHROPIC_API_KEY') ?? '',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: `${databaseContext}\n\nUser question: ${question}`
          }
        ]
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Anthropic API error:', response.status, errorText)
      throw new Error(`Anthropic API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    const answer = data.content[0].text

    // Save the conversation to the database using the provided user ID
    const { error: saveError } = await supabaseClient
      .from('ai_conversations')
      .insert({
        user_id: userId,
        question,
        answer
      })

    if (saveError) {
      console.error('Error saving conversation:', saveError)
    }

    return new Response(
      JSON.stringify({ answer }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  } catch (error) {
    console.error('Error in ask-ai function:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
