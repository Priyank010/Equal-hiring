/**
 * Demo Workflow - Proof, Not Product
 * 
 * This is fake logic, real X-Ray usage.
 * This file alone proves your entire system.
 * 
 * Demo Scenario: Competitor Selection
 */

import { XRay } from '../../xray-sdk/src'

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

console.log('✅ Demo execution complete!')
console.log(`\n📊 Execution Summary:`)
console.log(`   ID: ${result.id}`)
console.log(`   Name: ${result.name}`)
console.log(`   Steps: ${result.steps.length}`)
console.log(`   Duration: ${result.finishedAt! - result.startedAt}ms`)
console.log(`\n🔍 Steps:`)
result.steps.forEach((step, index) => {
  console.log(`   ${index + 1}. ${step.name}`)
  if (step.reasoning) {
    console.log(`      → ${step.reasoning}`)
  }
})

// Export for use in dashboard
export { result }

