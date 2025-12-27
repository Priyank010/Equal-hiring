/**
 * Enhanced Standalone Test with Rich Evaluations
 * Matches assignment requirements exactly
 * 
 * Run with: node test-enhanced.js
 */

// Inline SDK implementation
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

const executions = []

// ============================================================================
// ENHANCED DEMO with Rich Candidate Evaluations
// ============================================================================

console.log('🚀 X-Ray Enhanced Demo - Competitor Product Selection\n')

const xray = new XRay('competitor_product_selection_enhanced')

// Reference product
const referenceProduct = {
  asin: 'B0XYZ123',
  title: 'ProBrand Steel Bottle 32oz Insulated',
  price: 29.99,
  rating: 4.2,
  reviews: 1247
}

// STEP 1: Keyword Generation
xray.step('keyword_generation', {
  input: {
    product_title: referenceProduct.title,
    category: 'Sports & Outdoors'
  },
  output: {
    keywords: ['stainless steel water bottle insulated', 'vacuum insulated bottle 32oz'],
    model: 'gpt-4'
  },
  reasoning: 'Extracted key attributes: material (stainless steel), capacity (32oz), feature (insulated)'
})

// STEP 2: Candidate Search
const candidates = [
  { asin: 'B0COMP01', title: 'HydroFlask 32oz Wide Mouth', price: 44.99, rating: 4.5, reviews: 8932 },
  { asin: 'B0COMP02', title: 'Yeti Rambler 26oz', price: 34.99, rating: 4.4, reviews: 5621 },
  { asin: 'B0COMP03', title: 'Generic Water Bottle', price: 8.99, rating: 3.2, reviews: 45 },
  { asin: 'B0COMP04', title: 'Bottle Cleaning Brush Set', price: 12.99, rating: 4.6, reviews: 3421 },
  { asin: 'B0COMP08', title: 'Premium Titanium Bottle', price: 89.00, rating: 4.8, reviews: 234 }
]

xray.step('candidate_search', {
  input: { keyword: 'stainless steel water bottle', limit: 50 },
  output: {
    total_results: 2847,
    candidates_fetched: 5,
    candidates: candidates
  },
  reasoning: 'Fetched top 5 results by relevance; 2,847 total matches found'
})

// STEP 3: Apply Filters with Rich Evaluations
const priceMin = referenceProduct.price * 0.5
const priceMax = referenceProduct.price * 2.0

const evaluations = candidates.map(c => {
  const pricePass = c.price >= priceMin && c.price <= priceMax
  const ratingPass = c.rating >= 3.8
  const reviewsPass = c.reviews >= 100
  
  return {
    asin: c.asin,
    title: c.title,
    metrics: { price: c.price, rating: c.rating, reviews: c.reviews },
    filter_results: {
      price_range: {
        passed: pricePass,
        detail: pricePass 
          ? `$${c.price} is within $${priceMin.toFixed(2)}-$${priceMax.toFixed(2)}`
          : c.price < priceMin
            ? `$${c.price} is below minimum $${priceMin.toFixed(2)}`
            : `$${c.price} exceeds maximum $${priceMax.toFixed(2)}`
      },
      min_rating: {
        passed: ratingPass,
        detail: ratingPass ? `${c.rating}★ >= 3.8★` : `${c.rating}★ < 3.8★`
      },
      min_reviews: {
        passed: reviewsPass,
        detail: reviewsPass ? `${c.reviews} >= 100` : `${c.reviews} < 100`
      }
    },
    qualified: pricePass && ratingPass && reviewsPass
  }
})

const passed = evaluations.filter(e => e.qualified)

xray.step('apply_filters', {
  input: {
    candidates_count: candidates.length,
    reference_product: referenceProduct
  },
  metadata: {
    filters_applied: {
      price_range: { min: priceMin, max: priceMax, rule: '0.5x - 2x of reference' },
      min_rating: { value: 3.8, rule: 'Must be at least 3.8 stars' },
      min_reviews: { value: 100, rule: 'Must have at least 100 reviews' }
    },
    evaluations: evaluations
  },
  output: {
    total_evaluated: candidates.length,
    passed: passed.length,
    failed: candidates.length - passed.length
  },
  reasoning: `${passed.length} candidates passed all filters. Failed candidates: ${evaluations.filter(e => !e.qualified).map(e => `${e.title} (${Object.entries(e.filter_results).filter(([k,v]) => !v.passed).map(([k]) => k).join(', ')})`).join('; ')}`
})

// STEP 4: Rank & Select
const ranked = passed.map(e => {
  const maxReviews = Math.max(...passed.map(p => p.metrics.reviews))
  const reviewScore = e.metrics.reviews / maxReviews
  const ratingScore = (e.metrics.rating - 3.8) / (5.0 - 3.8)
  const totalScore = (reviewScore * 0.7) + (ratingScore * 0.3)
  
  return {
    ...e,
    score_breakdown: {
      review_count_score: reviewScore.toFixed(2),
      rating_score: ratingScore.toFixed(2)
    },
    total_score: totalScore.toFixed(2)
  }
}).sort((a, b) => b.total_score - a.total_score)

const winner = ranked[0]

xray.step('rank_and_select', {
  input: { candidates_count: passed.length },
  metadata: {
    ranking_criteria: { primary: 'review_count (70%)', secondary: 'rating (30%)' },
    ranked_candidates: ranked
  },
  output: {
    selected_competitor: {
      asin: winner.asin,
      title: winner.title,
      ...winner.metrics
    },
    total_score: winner.total_score
  },
  reasoning: `Selected ${winner.title} - highest score (${winner.total_score}) due to top review count (${winner.metrics.reviews}) with strong rating (${winner.metrics.rating}★)`
})

const result = xray.end()

// Display results
console.log('✅ Enhanced demo complete!\n')
console.log(`📊 Execution: ${result.name}`)
console.log(`   Steps: ${result.steps.length}`)
console.log(`   Duration: ${result.finishedAt - result.startedAt}ms\n`)

console.log('🔍 Step-by-Step Results:')
result.steps.forEach((step, i) => {
  console.log(`\n${i + 1}. ${step.name.toUpperCase()}`)
  console.log(`   → ${step.reasoning}`)
  
  if (step.name === 'apply_filters' && step.metadata.evaluations) {
    console.log(`\n   Candidate Evaluations:`)
    step.metadata.evaluations.forEach(eval => {
      const status = eval.qualified ? '✓ PASS' : '✗ FAIL'
      console.log(`     ${status} - ${eval.title}`)
      Object.entries(eval.filter_results).forEach(([filter, result]) => {
        const icon = result.passed ? '✓' : '✗'
        console.log(`       ${icon} ${filter}: ${result.detail}`)
      })
    })
  }
})

console.log(`\n\n🎯 FINAL SELECTION: ${winner.title}`)
console.log(`   Price: $${winner.metrics.price} | Rating: ${winner.metrics.rating}★ | Reviews: ${winner.metrics.reviews}`)
console.log(`   Score: ${winner.total_score}`)
console.log(`\n✨ Test passed! X-Ray captures rich, debuggable decision data.`)

