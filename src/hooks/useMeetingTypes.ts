import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import type { MeetingType } from '@/integrations/supabase/types'

export const useMeetingTypes = () => {
  return useQuery({
    queryKey: ['meeting-types'],
    queryFn: async (): Promise<MeetingType[]> => {
      const { data, error } = await supabase
        .from('meeting_types')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })

      if (error) throw error
      return data || []
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const useMeetingType = (id: string) => {
  return useQuery({
    queryKey: ['meeting-type', id],
    queryFn: async (): Promise<MeetingType | null> => {
      const { data, error } = await supabase
        .from('meeting_types')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
