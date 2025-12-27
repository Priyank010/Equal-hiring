/**
 * Persistence Layer
 * 
 * Goal: Store executions so the dashboard can read them
 * 
 * Why this is perfect:
 * - Zero infra
 * - Easy to explain
 * - No distractions
 */

import { XRayExecution } from './types'

const executions: XRayExecution[] = []

export function saveExecution(execution: XRayExecution) {
  executions.push(execution)
}

export function getExecutions() {
  return executions
}

export function getExecutionById(id: string) {
  return executions.find(e => e.id === id)
}

