import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { ActionPoint, Followup } from "@/integrations/supabase/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Utility functions for managing action_points and followups JSON data

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export const createActionPoint = (
  description: string,
  assignee?: string,
  due_date?: string,
  priority: 'low' | 'medium' | 'high' = 'medium'
): ActionPoint => ({
  id: generateId(),
  description,
  assignee,
  due_date,
  status: 'pending',
  created_at: new Date().toISOString(),
  priority,
})

export const createFollowup = (
  description: string,
  priority: 'low' | 'medium' | 'high' = 'medium',
  due_date?: string,
  assigned_to?: string,
  notes?: string
): Followup => ({
  id: generateId(),
  description,
  priority,
  due_date,
  status: 'pending',
  notes,
  created_at: new Date().toISOString(),
  assigned_to,
})

export const updateActionPointStatus = (
  actionPoints: ActionPoint[],
  id: string,
  status: 'pending' | 'completed' | 'overdue'
): ActionPoint[] => {
  return actionPoints.map(ap => 
    ap.id === id ? { ...ap, status } : ap
  )
}

export const updateFollowupStatus = (
  followups: Followup[],
  id: string,
  status: 'pending' | 'completed' | 'cancelled'
): Followup[] => {
  return followups.map(fu => 
    fu.id === id ? { ...fu, status } : fu
  )
}

export const removeActionPoint = (
  actionPoints: ActionPoint[],
  id: string
): ActionPoint[] => {
  return actionPoints.filter(ap => ap.id !== id)
}

export const removeFollowup = (
  followups: Followup[],
  id: string
): Followup[] => {
  return followups.filter(fu => fu.id !== id)
}

export const getActionPointsByStatus = (
  actionPoints: ActionPoint[],
  status: 'pending' | 'completed' | 'overdue'
): ActionPoint[] => {
  return actionPoints.filter(ap => ap.status === status)
}

export const getFollowupsByStatus = (
  followups: Followup[],
  status: 'pending' | 'completed' | 'cancelled'
): Followup[] => {
  return followups.filter(fu => fu.status === status)
}
