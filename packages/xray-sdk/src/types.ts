/**
 * X-Ray Data Model
 * 
 * Design principle: "Could I debug a bad decision without re-running the system?"
 * 
 * This model supports:
 * - LLM reasoning
 * - Rule engines
 * - Ranking logic
 * - Filters
 * - Fraud detection
 * - ML pipelines
 */

/**
 * One execution = one decision pipeline run
 * Time gives ordering & auditability
 */
export type XRayExecution = {
  id: string
  name: string
  startedAt: number
  finishedAt?: number
  steps: XRayStep[]
}

/**
 * The atomic unit of reasoning
 * 
 * - input/output → what changed
 * - reasoning → WHY it changed
 * - metadata → flexible, domain-specific info
 */
export type XRayStep = {
  id: string
  name: string

  input?: any
  output?: any

  reasoning?: string

  metadata?: Record<string, any>
}

/**
 * Optional: Candidate Evaluation
 * Can be attached inside metadata for evaluation tracking
 */
export type XRayEvaluation = {
  candidateId: string
  passed: boolean
  reason: string
}

