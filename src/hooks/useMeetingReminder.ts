import { useMutation } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'

interface MeetingReminderData {
  employeeName: string
  managerName: string
  meetingDate: string
  meetingTime: string
  agenda?: string
  lastMeetingDate?: string
}

interface SendMeetingReminderParams {
  slackUserId: string
  meetingData: MeetingReminderData
}

const sendMeetingReminder = async ({ slackUserId, meetingData }: SendMeetingReminderParams) => {
  const { data, error } = await supabase.functions.invoke('slack-test', {
    body: {
      action: 'send_meeting_reminder',
      slackUserId,
      meetingData
    }
  })

  if (error) {
    throw new Error(`Failed to send meeting reminder: ${error.message}`)
  }

  if (!data.success) {
    throw new Error(`Slack API error: ${data.error}`)
  }

  return data
}

export const useMeetingReminder = () => {
  return useMutation({
    mutationFn: sendMeetingReminder,
    mutationKey: ['send-meeting-reminder']
  })
} 