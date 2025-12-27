/**
 * X-Ray SDK Core
 * 
 * Goal: Make decision tracing easy, structured, and unavoidable.
 */

import { XRayExecution, XRayStep } from './types'
import { saveExecution } from './store'

export class XRay {
  private execution: XRayExecution

  /**
   * Start a new execution trace
   * @param name - Meaningful execution identity (shows product thinking)
   */
  constructor(name: string) {
    this.execution = {
      id: crypto.randomUUID(),
      name,
      startedAt: Date.now(),
      steps: []
    }
  }

  /**
   * Record a step in the decision pipeline
   * 
   * Flexible schema with Partial<XRayStep> - no rigid contracts
   * General-purpose for any decision system
   * 
   * @param name - Step identifier
   * @param data - Step data (input, output, reasoning, metadata)
   */
  step(name: string, data: Partial<XRayStep>) {
    const step: XRayStep = {
      id: crypto.randomUUID(),
      name,
      ...data
    }

    this.execution.steps.push(step)
  }

  /**
   * Finalize execution
   * 
   * - Immutable after finish
   * - Persisted once
   * - Auditable
   */
  end() {
    this.execution.finishedAt = Date.now()
    saveExecution(this.execution)
    return this.execution
  }
}

