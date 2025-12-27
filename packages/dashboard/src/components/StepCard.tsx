/**
 * Step Card Component
 * 
 * Displays individual step information
 * Simple, readable, debuggable
 */

import { XRayStep } from '../../../xray-sdk/src/types'

export function StepCard({ step }: { step: XRayStep }) {
  return (
    <div style={{ 
      border: '1px solid #ccc', 
      borderRadius: '8px',
      marginBottom: '16px',
      padding: '16px',
      background: '#fff'
    }}>
      <h3 style={{ margin: '0 0 12px 0', color: '#333' }}>
        {step.name}
      </h3>

      {step.input && (
        <div style={{ marginBottom: '12px' }}>
          <strong style={{ color: '#0066cc' }}>Input:</strong>
          <pre style={{ 
            background: '#f5f5f5', 
            padding: '12px', 
            borderRadius: '4px',
            overflow: 'auto',
            fontSize: '13px'
          }}>
            {JSON.stringify(step.input, null, 2)}
          </pre>
        </div>
      )}

      {step.output && (
        <div style={{ marginBottom: '12px' }}>
          <strong style={{ color: '#00aa00' }}>Output:</strong>
          <pre style={{ 
            background: '#f5f5f5', 
            padding: '12px', 
            borderRadius: '4px',
            overflow: 'auto',
            fontSize: '13px'
          }}>
            {JSON.stringify(step.output, null, 2)}
          </pre>
        </div>
      )}

      {step.reasoning && (
        <div style={{ 
          padding: '12px',
          background: '#fffbf0',
          borderLeft: '4px solid #ffcc00',
          borderRadius: '4px',
          marginBottom: '12px'
        }}>
          <strong style={{ color: '#996600' }}>💡 Reasoning:</strong>
          <p style={{ margin: '4px 0 0 0' }}>{step.reasoning}</p>
        </div>
      )}

      {step.metadata && (
        <div style={{ marginBottom: '12px' }}>
          <strong style={{ color: '#666' }}>Metadata:</strong>
          <pre style={{ 
            background: '#f5f5f5', 
            padding: '12px', 
            borderRadius: '4px',
            overflow: 'auto',
            fontSize: '13px'
          }}>
            {JSON.stringify(step.metadata, null, 2)}
          </pre>
        </div>
      )}

      <div style={{ 
        fontSize: '11px', 
        color: '#999',
        fontFamily: 'monospace',
        marginTop: '8px'
      }}>
        ID: {step.id}
      </div>
    </div>
  )
}

