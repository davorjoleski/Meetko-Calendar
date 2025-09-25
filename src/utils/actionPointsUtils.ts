import { supabase } from '../integrations/supabase/client'
import type { ActionPointInsert, PriorityLevel } from '../integrations/supabase/types'

// Helper function to get user_id from employee_id
export const getUserIdFromEmployeeId = async (employeeId: string): Promise<string | null> => {
  console.log('🔄 Mapping employee to user, employeeId:', employeeId);
  try {
    // Get the employee's email
    const { data: employeeUser, error: employeeError } = await supabase
      .from('employees')
      .select('email')
      .eq('id', employeeId)
      .single();

    if (employeeError || !employeeUser) {
      console.error('❌ Error fetching employee:', employeeError);
      return null;
    }

    console.log('📧 Found employee email:', employeeUser.email);

    // Get the corresponding user_id
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('email', employeeUser.email)
      .single();

    if (userError || !userData) {
      console.warn('⚠️ No user found for employee email:', employeeUser.email);
      return null;
    }

    console.log('👤 Mapped to user ID:', userData.id);
    return userData.id;
  } catch (error) {
    console.error('❌ Error mapping employee to user:', error);
    return null;
  }
}

interface TopicData {
  id?: string
  topic: string
  notes?: string
  priority?: 'low' | 'medium' | 'high' | 'critical'
  urgency?: 'low' | 'medium' | 'high' | 'critical'
  status?: 'pending' | 'completed' | 'cancelled'
}

interface CreateActionPointsFromMeetingData {
  meetingId: string
  topics?: TopicData[]
  actionItems?: string
  followUp?: string
  status: 'healthy' | 'action_needed' | 'critical'
  assignedById: string
  createdById: string
  ownerId: string // Employee ID - the person responsible for completing the action points
}

export const createActionPointsFromMeetingData = async ({
  meetingId,
  topics = [],
  actionItems,
  followUp,
  status,
  assignedById,
  createdById,
  ownerId,
}: CreateActionPointsFromMeetingData): Promise<void> => {
  console.log('🚀 createActionPointsFromMeetingData called with ownerId:', ownerId);
  
  // If ownerId is an employee ID (not a user ID), convert it using the database function
  let resolvedOwnerId = ownerId;
  
  if (ownerId) {
    // Check if this looks like an employee ID by trying to resolve it
    console.log('🔄 Resolving owner ID using database function...');
    const { data: resolvedOwner, error: resolveError } = await supabase
      .rpc('get_user_id_from_employee_id' as any, { employee_uuid: ownerId });
    
    if (resolveError) {
      console.error('❌ Error resolving owner ID:', resolveError);
      resolvedOwnerId = null; // Fallback to null if resolution fails
    } else {
      resolvedOwnerId = resolvedOwner as string | null;
      console.log('✅ Resolved owner ID:', resolvedOwnerId);
    }
  }

  const actionPointsToCreate: ActionPointInsert[] = []

  // Convert topics to action points
  topics.forEach((topic) => {
    if (topic.topic.trim()) {
      actionPointsToCreate.push({
        meeting_id: meetingId,
        title: topic.topic.trim(),
        description: topic.notes || undefined,
        owner_id: resolvedOwnerId || assignedById,
        assigned_by_id: assignedById,
        created_by_id: createdById,
        priority: (topic.priority as PriorityLevel) || 'medium',
        urgency: (topic.urgency as PriorityLevel) || 'medium',
        status: topic.status === 'completed' ? 'completed' : 'pending',
        completion_percentage: topic.status === 'completed' ? 100 : 0,
        completed_at: topic.status === 'completed' ? new Date().toISOString() : undefined,
        comments: undefined,
        tags: ['meeting-topic'],
      })
    }
  })

  // Convert action items to action points
  if (status === 'action_needed' && actionItems?.trim()) {
    actionPointsToCreate.push({
      meeting_id: meetingId,
      title: 'Action Required',
      description: actionItems.trim(),
      owner_id: resolvedOwnerId,
      assigned_by_id: assignedById,
      created_by_id: createdById,
      priority: 'high',
      urgency: 'high',
      status: 'pending',
      completion_percentage: 0,
      tags: ['action-needed'],
    })
  }

  // Convert follow-up to action point
  if (followUp?.trim()) {
    actionPointsToCreate.push({
      meeting_id: meetingId,
      title: 'Follow-up Required',
      description: followUp.trim(),
      owner_id: resolvedOwnerId,
      assigned_by_id: assignedById,
      created_by_id: createdById,
      priority: 'medium',
      urgency: 'medium',
      status: 'pending',
      completion_percentage: 0,
      tags: ['follow-up'],
    })
  }

  // Insert all action points
  if (actionPointsToCreate.length > 0) {
    console.log('🚀 About to insert action points:', JSON.stringify(actionPointsToCreate, null, 2));
    const { data, error } = await supabase
      .from('action_points')
      .insert(actionPointsToCreate)
      .select()

    if (error) {
      console.error('❌ Error creating action points:', error)
      console.error('❌ Failed action points data:', JSON.stringify(actionPointsToCreate, null, 2));
      throw error
    } else {
      console.log('✅ Successfully created action points:', data);
    }
  } else {
    console.log('ℹ️ No action points to create (actionPointsToCreate.length = 0)');
  }
}

// Utility to get legacy action points for backward compatibility
export const getLegacyActionPointsForMeeting = async (meetingId: string) => {
  const { data: actionPoints, error } = await supabase
    .from('action_points')
    .select('*')
    .eq('meeting_id', meetingId)

  if (error) {
    console.error('Error fetching action points:', error)
    return []
  }

  // Convert to legacy format for backward compatibility
  return actionPoints.map(ap => ({
    id: ap.id,
    type: (Array.isArray(ap.tags) && ap.tags.includes('meeting-topic')) ? 'topic' : 'action_item',
    description: ap.description || ap.title,
    notes: ap.comments || '',
    priority: ap.priority || 'medium',
    urgency: ap.urgency || 'medium',
    status: ap.status || 'pending',
    created_at: ap.created_at,
    completed_at: ap.completed_at,
  }))
}

// Convert action points back to topics format for editing
export const convertActionPointsToTopics = (actionPoints: any[]): TopicData[] => {
  console.log('🔄 Converting action points to topics:', actionPoints);
  const converted = actionPoints.map(ap => ({
    id: ap.id, // Keep the action point ID for updates
    topic: ap.title || '',
    notes: ap.description || '',
    priority: (ap.priority as 'low' | 'medium' | 'high' | 'critical') || 'medium',
    urgency: (ap.urgency as 'low' | 'medium' | 'high' | 'critical') || 'medium',
    status: ap.status === 'completed' ? 'completed' as const : ap.status === 'cancelled' ? 'cancelled' as const : 'pending' as const,
  }));
  console.log('✅ Converted topics result:', converted);
  return converted;
}

// Update existing action points from topics data
export const updateActionPointsFromTopics = async ({
  meetingId,
  topics = [],
  assignedById,
  updatedById,
  employeeId,
}: {
  meetingId: string
  topics: TopicData[]
  assignedById: string
  updatedById: string
  employeeId?: string // Optional employee ID for new action points
}): Promise<void> => {
  // Get existing action points for this meeting
  const { data: existingActionPoints, error: fetchError } = await supabase
    .from('action_points')
    .select('id, title')
    .eq('meeting_id', meetingId)

  if (fetchError) {
    console.error('Error fetching existing action points:', fetchError)
    throw fetchError
  }

  const existingActionPointsMap = new Map(existingActionPoints?.map(ap => [ap.id, ap]) || [])
  const actionPointsToUpdate: Array<{ id: string; updates: any }> = []
  const actionPointsToCreate: ActionPointInsert[] = []
  const processedActionPointIds = new Set<string>()

  // Process topics
  topics.forEach((topic) => {
    if (topic.topic.trim()) {
      if (topic.id && existingActionPointsMap.has(topic.id)) {
        // Update existing action point
        actionPointsToUpdate.push({
          id: topic.id,
          updates: {
            title: topic.topic.trim(),
            description: topic.notes || undefined,
            priority: (topic.priority as PriorityLevel) || 'medium',
            urgency: (topic.urgency as PriorityLevel) || 'medium',
            status: topic.status === 'completed' ? 'completed' : topic.status === 'cancelled' ? 'cancelled' : 'pending',
            completion_percentage: topic.status === 'completed' ? 100 : 0,
            completed_at: topic.status === 'completed' ? new Date().toISOString() : null,
            cancelled_at: topic.status === 'cancelled' ? new Date().toISOString() : null,
            comments: undefined,
            last_updated_by_id: updatedById,
          }
        })
        processedActionPointIds.add(topic.id)
      } else {
        // Create new action point (owner_id will be set by the calling function if needed)
        actionPointsToCreate.push({
          meeting_id: meetingId,
          title: topic.topic.trim(),
          description: topic.notes || undefined,
          owner_id: assignedById, // Fallback to assigned_by_id
          assigned_by_id: assignedById,
          created_by_id: updatedById,
          last_updated_by_id: updatedById,
          priority: (topic.priority as PriorityLevel) || 'medium',
          urgency: (topic.urgency as PriorityLevel) || 'medium',
          status: topic.status === 'completed' ? 'completed' : topic.status === 'cancelled' ? 'cancelled' : 'pending',
          completion_percentage: topic.status === 'completed' ? 100 : 0,
          completed_at: topic.status === 'completed' ? new Date().toISOString() : null,
          cancelled_at: topic.status === 'cancelled' ? new Date().toISOString() : null,
          comments: undefined,
          tags: ['meeting-topic'],
        })
      }
    }
  })

  // Update existing action points
  for (const { id, updates } of actionPointsToUpdate) {
    const { error } = await supabase
      .from('action_points')
      .update(updates)
      .eq('id', id)

    if (error) {
      console.error('Error updating action point:', error)
      throw error
    }
  }

  // Create new action points
  if (actionPointsToCreate.length > 0) {
    // Get owner user ID if employee ID is provided
    let ownerUserId = null;
    if (employeeId) {
      ownerUserId = await getUserIdFromEmployeeId(employeeId);
    }

    // Set owner_id for all new action points
    const actionPointsWithOwner = actionPointsToCreate.map(ap => ({
      ...ap,
      owner_id: ownerUserId || ap.assigned_by_id,
    }));

    const { error } = await supabase
      .from('action_points')
      .insert(actionPointsWithOwner)

    if (error) {
      console.error('Error creating action points:', error)
      throw error
    }
  }

  // Delete action points that were removed (not in the topics list anymore)
  const actionPointsToDelete = existingActionPoints?.filter(ap => !processedActionPointIds.has(ap.id)) || []
  
  if (actionPointsToDelete.length > 0) {
    const { error } = await supabase
      .from('action_points')
      .delete()
      .in('id', actionPointsToDelete.map(ap => ap.id))

    if (error) {
      console.error('Error deleting removed action points:', error)
      throw error
    }
  }
}

// Helper to check if meeting has pending action points
export const hasPendingActionPoints = async (meetingId: string): Promise<boolean> => {
  const { data, error } = await supabase
    .from('action_points')
    .select('id')
    .eq('meeting_id', meetingId)
    .in('status', ['pending', 'in_progress'])
    .limit(1)

  if (error) {
    console.error('Error checking pending action points:', error)
    return false
  }

  return (data?.length || 0) > 0
}
