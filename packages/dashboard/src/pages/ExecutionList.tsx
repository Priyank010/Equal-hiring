import { useState } from 'react'
import { getExecutions } from '../../../xray-sdk/src/store'
import { XRayExecution } from '../../../xray-sdk/src/types'
import { runEnhancedDemo } from '../utils/demo'

interface ExecutionListProps {
  onSelect: (id: string) => void
}

export function ExecutionList({ onSelect }: ExecutionListProps) {
  const [executions, setExecutions] = useState<XRayExecution[]>(getExecutions())

  const handleRunDemo = () => {
    runEnhancedDemo()
    setExecutions([...getExecutions()])
  }

  const formatDuration = (execution: XRayExecution) => {
    if (!execution.finishedAt) return 'In progress...'
    return `${execution.finishedAt - execution.startedAt}ms`
  }

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString()
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: '0 0 8px 0' }}>🔍 X-Ray Executions</h1>
          <p style={{ color: '#666', margin: 0 }}>
            {executions.length} execution{executions.length !== 1 ? 's' : ''} captured
          </p>
        </div>
        <button
          onClick={handleRunDemo}
          style={{
            background: '#0066cc',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold'
          }}
        >
          ▶ Run Enhanced Demo
        </button>
      </div>

      {executions.length === 0 ? (
        <div style={{
          padding: '60px',
          textAlign: 'center',
          background: '#f5f5f5',
          borderRadius: '8px',
          marginTop: '20px',
          border: '2px dashed #ddd'
        }}>
          <h2 style={{ color: '#555', marginTop: 0 }}>No executions yet</h2>
          <p style={{ color: '#666', marginBottom: '20px' }}>Run the demo to see X-Ray in action!</p>
          <button
            onClick={handleRunDemo}
            style={{
              background: '#0066cc',
              color: 'white',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Run Enhanced Demo Now
          </button>
        </div>
      ) : (
        <div>
          {executions.slice().reverse().map(e => (
            <div
              key={e.id}
              onClick={() => onSelect(e.id)}
              style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '16px',
                marginBottom: '12px',
                background: '#fff',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                cursor: 'pointer',
                transition: 'transform 0.1s ease, box-shadow 0.1s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none'
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ margin: '0 0 8px 0', color: '#0066cc' }}>{e.name}</h3>
                <span style={{ fontSize: '20px', color: '#ccc' }}>›</span>
              </div>
              <div style={{ fontSize: '14px', color: '#666' }}>
                <div style={{ display: 'flex', gap: '16px', marginBottom: '8px' }}>
                  <span>📝 <strong>{e.steps.length}</strong> steps</span>
                  <span>⏱️ <strong>{formatDuration(e)}</strong></span>
                  <span>static <strong>{e.finishedAt ? 'Completed' : 'Running'}</strong></span>
                </div>
                <div style={{ color: '#888' }}>
                  {formatTime(e.startedAt)}
                </div>
                <div style={{
                  fontSize: '11px',
                  color: '#aaa',
                  marginTop: '8px',
                  fontFamily: 'monospace'
                }}>
                  ID: {e.id}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
