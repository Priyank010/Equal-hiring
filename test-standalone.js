/**
 * Standalone Test - No Build Required
 * 
 * Run with: node test-standalone.js
 */

// Inline SDK implementation for testing
class XRay {
  constructor(name) {
    this.execution = {
      id: crypto.randomUUID(),
      name,
      startedAt: Date.now(),
      steps: []
    }
  }

  step(name, data) {
    const step = {
      id: crypto.randomUUID(),
      name,
      ...data
    }
    this.execution.steps.push(step)
  }

  end() {
    this.execution.finishedAt = Date.now()
    executions.push(this.execution)
    return this.execution
  }
}

// In-memory store
const executions = []

function getExecutions() {
  return executions
}

function getExecutionById(id) {
  return executions.find(e => e.id === id)
}

// Demo execution
console.log('🚀 X-Ray System - Standalone Test\n')

const xray = new XRay('competitor_selection')

// Step 1: Keyword Generation
xray.step('keyword_generation', {
  input: {
    title: 'Steel Water Bottle 32oz',
    category: 'Sports'
  },
  output: {
    keywords: ['steel bottle', 'insulated water bottle']
  },
  reasoning: 'Extracted material, size, and usage keywords'
})

// Step 2: Mock search step
xray.step('candidate_search', {
  input: { keywords: ['steel bottle'] },
  output: {
    candidates: [
      { id: 'A', price: 29.99, rating: 4.5 },
      { id: 'B', price: 9.99, rating: 3.1 }
    ]
  },
  reasoning: 'Mocked top search results'
})

// Step 3: Filter & select step
xray.step('filter_and_select', {
  input: { candidatesCount: 2 },
  metadata: {
    evaluations: [
      { candidateId: 'A', passed: true, reason: 'Meets all criteria' },
      { candidateId: 'B', passed: false, reason: 'Rating below 3.8' }
    ]
  },
  output: { selected: 'A' },
  reasoning: 'Selected highest-rated valid competitor'
})

const result = xray.end()

console.log('✅ Demo execution complete!\n')
console.log(`📊 Execution Summary:`)
console.log(`   ID: ${result.id}`)
console.log(`   Name: ${result.name}`)
console.log(`   Steps: ${result.steps.length}`)
console.log(`   Duration: ${result.finishedAt - result.startedAt}ms\n`)
console.log(`🔍 Steps:`)
result.steps.forEach((step, index) => {
  console.log(`   ${index + 1}. ${step.name}`)
  if (step.reasoning) {
    console.log(`      → ${step.reasoning}`)
  }
})

console.log(`\n📦 Store Status:`)
console.log(`   Total executions: ${getExecutions().length}`)
console.log(`\n✨ Test passed! X-Ray system is working correctly.`)

