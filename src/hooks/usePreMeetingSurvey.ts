import { useMutation } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'

interface PreMeetingSurveyData {
  employeeName: string
  managerName: string
  meetingDate: string
  meetingId?: string
}

interface SendPreMeetingSurveyParams {
  slackUserId: string
  surveyData: PreMeetingSurveyData
}

const sendPreMeetingSurvey = async ({ slackUserId, surveyData }: SendPreMeetingSurveyParams) => {
  const { data, error } = await supabase.functions.invoke('slack-test', {
    body: {
      action: 'send_pre_meeting_survey',
      slackUserId,
      surveyData
    }
  })

  if (error) {
    throw new Error(`Failed to send pre-meeting survey: ${error.message}`)
  }

  if (!data.success) {
    throw new Error(`Slack API error: ${data.error}`)
  }

  return data
}

export const usePreMeetingSurvey = () => {
  return useMutation({
    mutationFn: sendPreMeetingSurvey,
    mutationKey: ['send-pre-meeting-survey']
  })
} 