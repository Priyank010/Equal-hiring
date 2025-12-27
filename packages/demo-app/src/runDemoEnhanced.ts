/**
 * Enhanced Demo - Matches Assignment Requirements
 * 
 * Demonstrates X-Ray with rich candidate-by-candidate evaluations
 * following the assignment's example format
 */

import { XRay } from '../../xray-sdk/src'

console.log('🚀 X-Ray Enhanced Demo - Competitor Product Selection\n')

// Create X-Ray execution
const xray = new XRay('competitor_product_selection_enhanced')

// Reference product (the seller's product we're finding competitors for)
const referenceProduct = {
  asin: 'B0XYZ123',
  title: 'ProBrand Steel Bottle 32oz Insulated',
  price: 29.99,
  rating: 4.2,
  reviews: 1247,
  category: 'Sports & Outdoors'
}

// ============================================================================
// STEP 1: KEYWORD GENERATION (Simulated LLM)
// ============================================================================
xray.step('keyword_generation', {
  input: {
    product_title: referenceProduct.title,
    category: referenceProduct.category,
    model: 'gpt-4'
  },
  output: {
    keywords: [
      'stainless steel water bottle insulated',
      'vacuum insulated bottle 32oz',
      'sports water bottle steel'
    ],
    model: 'gpt-4',
    confidence: 0.92
  },
  reasoning: 'Extracted key product attributes: material (stainless steel), capacity (32oz), feature (insulated). Generated 3 search variations for comprehensive coverage.',
  metadata: {
    llm_model: 'gpt-4',
    temperature: 0.3,
    tokens_used: 87,
    processing_time_ms: 234
  }
})

// ============================================================================
// STEP 2: CANDIDATE SEARCH (Mock API)
// ============================================================================
const mockCandidates = [
  { asin: 'B0COMP01', title: 'HydroFlask 32oz Wide Mouth', price: 44.99, rating: 4.5, reviews: 8932 },
  { asin: 'B0COMP02', title: 'Yeti Rambler 26oz', price: 34.99, rating: 4.4, reviews: 5621 },
  { asin: 'B0COMP03', title: 'Generic Water Bottle', price: 8.99, rating: 3.2, reviews: 45 },
  { asin: 'B0COMP04', title: 'Bottle Cleaning Brush Set', price: 12.99, rating: 4.6, reviews: 3421 },
  { asin: 'B0COMP05', title: 'Replacement Lid for HydroFlask', price: 9.99, rating: 4.3, reviews: 892 },
  { asin: 'B0COMP06', title: 'Stanley Adventure Quencher 30oz', price: 35.00, rating: 4.3, reviews: 4102 },
  { asin: 'B0COMP07', title: 'Contigo Autoseal Bottle', price: 19.99, rating: 4.1, reviews: 2347 },
  { asin: 'B0COMP08', title: 'Premium Titanium Bottle', price: 89.00, rating: 4.8, reviews: 234 }
]

xray.step('candidate_search', {
  input: {
    keyword: 'stainless steel water bottle insulated',
    limit: 50,
    search_engine: 'mock_api'
  },
  output: {
    total_results: 2847,
    candidates_fetched: 8,
    candidates: mockCandidates
  },
  reasoning: 'Fetched top 8 results by relevance from mock API; 2,847 total matches found in catalog',
  metadata: {
    search_latency_ms: 145,
    api_version: 'v2.1',
    cache_hit: false
  }
})

// ============================================================================
// STEP 3: APPLY FILTERS (Business Rules)
// ============================================================================

// Calculate filter thresholds
const priceMin = referenceProduct.price * 0.5  // $14.99
const priceMax = referenceProduct.price * 2.0  // $59.98
const minRating = 3.8
const minReviews = 100

// Evaluate each candidate
const evaluations = mockCandidates.map(candidate => {
  const priceInRange = candidate.price >= priceMin && candidate.price <= priceMax
  const ratingPass = candidate.rating >= minRating
  const reviewsPass = candidate.reviews >= minReviews

  return {
    asin: candidate.asin,
    title: candidate.title,
    metrics: {
      price: candidate.price,
      rating: candidate.rating,
      reviews: candidate.reviews
    },
    filter_results: {
      price_range: {
        passed: priceInRange,
        detail: priceInRange 
          ? `$${candidate.price} is within $${priceMin.toFixed(2)}-$${priceMax.toFixed(2)}`
          : candidate.price < priceMin
            ? `$${candidate.price} is below minimum $${priceMin.toFixed(2)}`
            : `$${candidate.price} exceeds maximum $${priceMax.toFixed(2)}`
      },
      min_rating: {
        passed: ratingPass,
        detail: ratingPass
          ? `${candidate.rating}★ >= ${minRating}★ threshold`
          : `${candidate.rating}★ < ${minRating}★ threshold`
      },
      min_reviews: {
        passed: reviewsPass,
        detail: reviewsPass
          ? `${candidate.reviews} >= ${minReviews} minimum`
          : `${candidate.reviews} < ${minReviews} minimum`
      }
    },
    qualified: priceInRange && ratingPass && reviewsPass
  }
})

const passedCandidates = evaluations.filter(e => e.qualified)

xray.step('apply_filters', {
  input: {
    candidates_count: mockCandidates.length,
    reference_product: referenceProduct
  },
  metadata: {
    filters_applied: {
      price_range: {
        min: priceMin,
        max: priceMax,
        rule: '0.5x - 2x of reference price'
      },
      min_rating: {
        value: minRating,
        rule: 'Must be at least 3.8 stars'
      },
      min_reviews: {
        value: minReviews,
        rule: 'Must have at least 100 reviews'
      }
    },
    evaluations: evaluations
  },
  output: {
    total_evaluated: mockCandidates.length,
    passed: passedCandidates.length,
    failed: mockCandidates.length - passedCandidates.length,
    qualified_candidates: passedCandidates.map(e => ({
      asin: e.asin,
      title: e.title,
      metrics: e.metrics
    }))
  },
  reasoning: `Applied price, rating, and review count filters. ${passedCandidates.length} candidates passed all filters: ${passedCandidates.map(c => c.title).join(', ')}`
})

// ============================================================================
// STEP 4: LLM RELEVANCE EVALUATION (Remove false positives)
// ============================================================================

// Simulate LLM identifying accessories and non-competitors
const llmEvaluations = passedCandidates.map(candidate => {
  // Simple heuristic to simulate LLM (in real world, this would call GPT-4)
  const isAccessory = candidate.title.toLowerCase().includes('brush') ||
                      candidate.title.toLowerCase().includes('lid') ||
                      candidate.title.toLowerCase().includes('replacement')
  
  return {
    asin: candidate.asin,
    title: candidate.title,
    is_competitor: !isAccessory,
    confidence: isAccessory ? 0.97 : 0.93,
    reason: isAccessory 
      ? 'Identified as accessory/replacement part, not a direct competitor product'
      : 'Confirmed as direct competitor - same product category (insulated water bottle)'
  }
})

const confirmedCompetitors = llmEvaluations.filter(e => e.is_competitor)

xray.step('llm_relevance_evaluation', {
  input: {
    candidates_count: passedCandidates.length,
    reference_product: {
      asin: referenceProduct.asin,
      title: referenceProduct.title,
      category: referenceProduct.category
    },
    model: 'gpt-4'
  },
  metadata: {
    prompt_template: "Given the reference product '{title}', determine if each candidate is a true competitor (same product type) or a false positive (accessory, replacement part, bundle, etc.)",
    evaluations: llmEvaluations,
    model_config: {
      temperature: 0.1,
      max_tokens: 500
    }
  },
  output: {
    total_evaluated: passedCandidates.length,
    confirmed_competitors: confirmedCompetitors.length,
    false_positives_removed: passedCandidates.length - confirmedCompetitors.length
  },
  reasoning: `LLM identified and removed ${passedCandidates.length - confirmedCompetitors.length} false positives (accessories and replacement parts). ${confirmedCompetitors.length} confirmed competitors remain.`
})

// ============================================================================
// STEP 5: RANK & SELECT (Final decision)
// ============================================================================

// Score each confirmed competitor
const rankedCandidates = confirmedCompetitors.map(llmEval => {
  const candidate = passedCandidates.find(c => c.asin === llmEval.asin)!
  const metrics = candidate.metrics
  
  // Normalize scores (0-1)
  const maxReviews = Math.max(...confirmedCompetitors.map(c => 
    passedCandidates.find(p => p.asin === c.asin)!.metrics.reviews
  ))
  const reviewScore = metrics.reviews / maxReviews
  const ratingScore = (metrics.rating - 3.8) / (5.0 - 3.8) // normalize to 3.8-5.0 range
  const priceDiff = Math.abs(metrics.price - referenceProduct.price)
  const priceProximityScore = 1 - (priceDiff / referenceProduct.price)
  
  // Weighted total score
  const totalScore = (reviewScore * 0.5) + (ratingScore * 0.3) + (priceProximityScore * 0.2)
  
  return {
    asin: llmEval.asin,
    title: llmEval.title,
    metrics: metrics,
    score_breakdown: {
      review_count_score: parseFloat(reviewScore.toFixed(2)),
      rating_score: parseFloat(ratingScore.toFixed(2)),
      price_proximity_score: parseFloat(priceProximityScore.toFixed(2))
    },
    total_score: parseFloat(totalScore.toFixed(2))
  }
}).sort((a, b) => b.total_score - a.total_score)

const topCandidate = rankedCandidates[0]

xray.step('rank_and_select', {
  input: {
    candidates_count: confirmedCompetitors.length,
    reference_product: referenceProduct
  },
  metadata: {
    ranking_criteria: {
      primary: 'review_count (50% weight)',
      secondary: 'rating (30% weight)',
      tertiary: 'price_proximity (20% weight)'
    },
    ranked_candidates: rankedCandidates.slice(0, 3) // Top 3
  },
  output: {
    selected_competitor: {
      asin: topCandidate.asin,
      title: topCandidate.title,
      price: topCandidate.metrics.price,
      rating: topCandidate.metrics.rating,
      reviews: topCandidate.metrics.reviews
    },
    total_score: topCandidate.total_score,
    alternatives_considered: rankedCandidates.length - 1
  },
  reasoning: `Selected ${topCandidate.title} with highest overall score (${topCandidate.total_score}). Primary factor: top review count (${topCandidate.metrics.reviews}) with strong rating (${topCandidate.metrics.rating}★). This provides the most reliable competitive benchmark.`
})

// ============================================================================
// Finalize and display results
// ============================================================================
const result = xray.end()

console.log('✅ Enhanced demo execution complete!\n')
console.log(`📊 Execution Summary:`)
console.log(`   ID: ${result.id}`)
console.log(`   Name: ${result.name}`)
console.log(`   Steps: ${result.steps.length}`)
console.log(`   Duration: ${result.finishedAt! - result.startedAt}ms\n`)

console.log(`🔍 Pipeline Results:`)
console.log(`   Step 1: Generated ${result.steps[0].output.keywords.length} search keywords`)
console.log(`   Step 2: Retrieved ${result.steps[1].output.candidates_fetched} candidates from ${result.steps[1].output.total_results} total results`)
console.log(`   Step 3: ${result.steps[2].output.passed} passed filters (${result.steps[2].output.failed} failed)`)
console.log(`   Step 4: ${result.steps[3].output.confirmed_competitors} confirmed competitors (${result.steps[3].output.false_positives_removed} false positives removed)`)
console.log(`   Step 5: Selected "${result.steps[4].output.selected_competitor.title}" as best competitor\n`)

console.log(`🎯 Final Selection:`)
console.log(`   Product: ${topCandidate.title}`)
console.log(`   Price: $${topCandidate.metrics.price}`)
console.log(`   Rating: ${topCandidate.metrics.rating}★`)
console.log(`   Reviews: ${topCandidate.metrics.reviews}`)
console.log(`   Score: ${topCandidate.total_score}\n`)

console.log(`💡 Why this competitor?`)
console.log(`   ${result.steps[4].reasoning}\n`)

console.log(`📊 Open the dashboard to see full candidate-by-candidate evaluations!`)

// Export for dashboard
export { result }

