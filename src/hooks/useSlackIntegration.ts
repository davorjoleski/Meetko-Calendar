import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface SlackTestResponse {
  success: boolean;
  team?: string;
  user?: string;
  team_id?: string;
  user_id?: string;
  bot_id?: string;
  message?: string;
  channel?: string;
  ts?: string;
  error?: string;
}

interface SlackTestMessageParams {
  slackUserId: string;
  message?: string;
}

export const useTestSlackConnection = () => {
  return useMutation({
    mutationFn: async (): Promise<SlackTestResponse> => {
      const { data, error } = await supabase.functions.invoke('slack-test', {
        body: {
          action: 'test_connection'
        }
      });

      if (error) {
        throw new Error(error.message || 'Failed to test Slack connection');
      }

      return data;
    },
  });
};

export const useSendSlackTestMessage = () => {
  return useMutation({
    mutationFn: async ({ slackUserId, message }: SlackTestMessageParams): Promise<SlackTestResponse> => {
      const { data, error } = await supabase.functions.invoke('slack-test', {
        body: {
          action: 'send_test_message',
          slackUserId,
          message
        }
      });

      if (error) {
        throw new Error(error.message || 'Failed to send test message');
      }

      return data;
    },
  });
};

export const useUpdateUserSlackId = () => {
  return useMutation({
    mutationFn: async ({ userId, slackUserId, slackWorkspaceId }: {
      userId: string;
      slackUserId: string;
      slackWorkspaceId?: string;
    }) => {
      const { error } = await supabase
        .from('users')
        .update({
          slack_user_id: slackUserId,
          slack_workspace_id: slackWorkspaceId || null
        })
        .eq('id', userId);

      if (error) {
        throw error;
      }
    },
  });
};

export const useUpdateEmployeeSlackId = () => {
  return useMutation({
    mutationFn: async ({ employeeId, slackUserId, slackWorkspaceId }: {
      employeeId: string;
      slackUserId: string;
      slackWorkspaceId?: string;
    }) => {
      const { error } = await supabase
        .from('employees')
        .update({
          slack_user_id: slackUserId,
          slack_workspace_id: slackWorkspaceId || null
        })
        .eq('id', employeeId);

      if (error) {
        throw error;
      }
    },
  });
}; 