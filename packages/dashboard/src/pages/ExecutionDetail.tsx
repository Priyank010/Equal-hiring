/**
 * Execution Detail Page
 * 
 * Shows all steps in a single execution
 */

import { XRayExecution } from '../../../xray-sdk/src/types'
import { StepCard } from '../components/StepCard'

export function ExecutionDetail({ execution }: { execution: XRayExecution }) {
  const duration = execution.finishedAt 
    ? execution.finishedAt - execution.startedAt 
    : null

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ margin: '0 0 8px 0' }}>
          🔍 {execution.name}
        </h1>
        <div style={{ fontSize: '14px', color: '#666' }}>
          <div>📝 {execution.steps.length} steps</div>
          {duration && <div>⏱️ Total duration: {duration}ms</div>}
          <div>🕐 Started: {new Date(execution.startedAt).toLocaleString()}</div>
          {execution.finishedAt && (
            <div>✅ Finished: {new Date(execution.finishedAt).toLocaleString()}</div>
          )}
        </div>
      </div>

      <h2 style={{ marginBottom: '16px' }}>Steps</h2>
      {execution.steps.map((step, index) => (
        <div key={step.id}>
          <div style={{ 
            fontSize: '12px', 
            color: '#999', 
            marginBottom: '8px',
            fontWeight: 'bold'
          }}>
            STEP {index + 1} of {execution.steps.length}
          </div>
          <StepCard step={step} />
        </div>
      ))}
    </div>
  )
}

