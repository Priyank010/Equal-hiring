/**
 * FUNCTIONAL X-Ray Demo with Real Logic
 * 
 * This is NOT a mock demo - it implements:
 * - Real keyword extraction algorithm
 * - Real search/ranking algorithm
 * - Real filter logic with detailed evaluations
 * - Real scoring and selection
 * 
 * All processing is done on actual JSON data
 */

import { XRay } from '../../xray-sdk/src'
import * as fs from 'fs'
import * as path from 'path'

// Load real product database
const productsPath = path.join(__dirname, '../../data/products.json')
const allProducts = JSON.parse(fs.readFileSync(productsPath, 'utf-8'))

console.log('🚀 X-Ray Functional Demo - Real Logic with Real Data\n')

// ============================================================================
// REFERENCE PRODUCT (The seller's product we're finding competitors for)
// ============================================================================
const referenceProduct = {
  asin: 'B0SELLER',
  title: 'ProBrand Insulated Steel Water Bottle 32oz with Leak-Proof Lid',
  category: 'Sports & Outdoors > Water Bottles',
  price: 29.99,
  rating: 4.2,
  reviews: 1247,
  capacity_oz: 32,
  material: 'stainless steel',
  features: ['insulated', 'leak proof', 'wide mouth']
}

const xray = new XRay('competitor_selection_functional')

// ============================================================================
// STEP 1: KEYWORD GENERATION (Real NLP-style extraction)
// ============================================================================

function generateKeywords(product: any): string[] {
  const keywords: string[] = []
  const title = product.title.toLowerCase()
  
  // Extract material keywords
  const materials = ['stainless steel', 'steel', 'titanium', 'plastic', 'tritan']
  materials.forEach(mat => {
    if (title.includes(mat)) keywords.push(mat)
  })
  
  // Extract capacity keywords
  if (product.capacity_oz) {
    keywords.push(`${product.capacity_oz}oz`)
    keywords.push('water bottle')
  }
  
  // Extract feature keywords
  const importantFeatures = ['insulated', 'vacuum', 'leak proof', 'wide mouth']
  importantFeatures.forEach(feature => {
    if (title.includes(feature) || product.features?.includes(feature)) {
      keywords.push(feature)
    }
  })
  
  // Add category-based keywords
  if (product.category?.includes('Water Bottles')) {
    keywords.push('water bottle')
  }
  
  // Remove duplicates and return
  return Array.from(new Set(keywords))
}

const generatedKeywords = generateKeywords(referenceProduct)

xray.step('keyword_generation', {
  input: {
    product_title: referenceProduct.title,
    product_category: referenceProduct.category,
    capacity_oz: referenceProduct.capacity_oz,
    material: referenceProduct.material
  },
  output: {
    keywords: generatedKeywords,
    keyword_count: generatedKeywords.length,
    extraction_method: 'rule_based_nlp'
  },
  reasoning: `Extracted ${generatedKeywords.length} keywords using rule-based NLP: material terms (${generatedKeywords.filter(k => ['steel', 'stainless steel', 'titanium'].includes(k)).join(', ')}), capacity (${referenceProduct.capacity_oz}oz), and key features (${generatedKeywords.filter(k => ['insulated', 'leak proof'].includes(k)).join(', ')})`,
  metadata: {
    extraction_rules: {
      material_matching: true,
      capacity_extraction: true,
      feature_detection: true,
      category_analysis: true
    }
  }
})

// ============================================================================
// STEP 2: CANDIDATE SEARCH (Real search algorithm with scoring)
// ============================================================================

function searchProducts(keywords: string[], products: any[], limit: number = 50): any[] {
  // Calculate relevance score for each product
  const scoredProducts = products.map(product => {
    let score = 0
    const titleLower = product.title.toLowerCase()
    const descLower = (product.description || '').toLowerCase()
    
    // Score based on keyword matches in title (higher weight)
    keywords.forEach(keyword => {
      if (titleLower.includes(keyword.toLowerCase())) {
        score += 10
      }
      if (descLower.includes(keyword.toLowerCase())) {
        score += 3
      }
    })
    
    // Boost score for same category
    if (product.category?.includes('Water Bottles')) {
      score += 5
    }
    
    // Boost for similar capacity (within 20%)
    if (product.capacity_oz) {
      const capacityDiff = Math.abs(product.capacity_oz - 32) / 32
      if (capacityDiff <= 0.2) {
        score += 8
      }
    }
    
    // Boost for same material
    if (product.material?.toLowerCase().includes('stainless steel') || 
        product.material?.toLowerCase().includes('steel')) {
      score += 7
    }
    
    return { ...product, relevance_score: score }
  })
  
  // Sort by relevance and return top matches
  return scoredProducts
    .filter(p => p.relevance_score > 0)
    .sort((a, b) => b.relevance_score - a.relevance_score)
    .slice(0, limit)
}

const searchResults = searchProducts(generatedKeywords, allProducts, 50)

xray.step('candidate_search', {
  input: {
    keywords: generatedKeywords,
    search_database_size: allProducts.length,
    limit: 50
  },
  output: {
    total_matches: searchResults.length,
    candidates_retrieved: Math.min(searchResults.length, 10),
    candidates: searchResults.slice(0, 10).map(p => ({
      asin: p.asin,
      title: p.title,
      price: p.price,
      rating: p.rating,
      reviews: p.reviews,
      relevance_score: p.relevance_score
    })),
    avg_relevance_score: (searchResults.reduce((sum, p) => sum + p.relevance_score, 0) / searchResults.length).toFixed(2)
  },
  reasoning: `Real search algorithm scored ${searchResults.length} products based on: keyword matches in title/description (weighted 10:3), category match (+5 points), capacity similarity (+8 for ±20%), and material match (+7 points). Retrieved top ${Math.min(searchResults.length, 10)} candidates with average relevance score of ${(searchResults.reduce((sum, p) => sum + p.relevance_score, 0) / searchResults.length).toFixed(2)}`,
  metadata: {
    scoring_algorithm: {
      title_keyword_match: 10,
      description_keyword_match: 3,
      category_boost: 5,
      capacity_similarity_boost: 8,
      material_match_boost: 7
    },
    search_performance: {
      products_scanned: allProducts.length,
      products_matched: searchResults.length,
      match_rate: `${((searchResults.length / allProducts.length) * 100).toFixed(1)}%`
    }
  }
})

// ============================================================================
// STEP 3: APPLY FILTERS (Real filter logic with detailed evaluations)
// ============================================================================

interface FilterResult {
  passed: boolean
  detail: string
  actual_value?: any
  threshold?: any
}

interface CandidateEvaluation {
  asin: string
  title: string
  metrics: {
    price: number
    rating: number
    reviews: number
  }
  filter_results: {
    price_range: FilterResult
    min_rating: FilterResult
    min_reviews: FilterResult
    category_match: FilterResult
  }
  qualified: boolean
  failure_reasons: string[]
}

function applyFilters(candidates: any[], reference: any): CandidateEvaluation[] {
  const priceMin = reference.price * 0.5
  const priceMax = reference.price * 2.0
  const minRating = 3.8
  const minReviews = 100
  
  return candidates.map(candidate => {
    const filters: any = {}
    const failureReasons: string[] = []
    
    // Price range filter
    const priceInRange = candidate.price >= priceMin && candidate.price <= priceMax
    filters.price_range = {
      passed: priceInRange,
      detail: priceInRange
        ? `$${candidate.price.toFixed(2)} is within acceptable range ($${priceMin.toFixed(2)} - $${priceMax.toFixed(2)})`
        : candidate.price < priceMin
          ? `$${candidate.price.toFixed(2)} is below minimum threshold of $${priceMin.toFixed(2)} (${((priceMin - candidate.price) / priceMin * 100).toFixed(0)}% below)`
          : `$${candidate.price.toFixed(2)} exceeds maximum threshold of $${priceMax.toFixed(2)} (${((candidate.price - priceMax) / priceMax * 100).toFixed(0)}% over)`,
      actual_value: candidate.price,
      threshold: { min: priceMin, max: priceMax }
    }
    if (!priceInRange) {
      failureReasons.push(candidate.price < priceMin ? 'price_too_low' : 'price_too_high')
    }
    
    // Rating filter
    const ratingPass = candidate.rating >= minRating
    filters.min_rating = {
      passed: ratingPass,
      detail: ratingPass
        ? `Rating ${candidate.rating}★ meets minimum threshold of ${minRating}★ (${((candidate.rating - minRating) * 20).toFixed(0)}% above minimum)`
        : `Rating ${candidate.rating}★ below minimum threshold of ${minRating}★ (${((minRating - candidate.rating) / minRating * 100).toFixed(0)}% below)`,
      actual_value: candidate.rating,
      threshold: minRating
    }
    if (!ratingPass) {
      failureReasons.push('rating_too_low')
    }
    
    // Reviews filter
    const reviewsPass = candidate.reviews >= minReviews
    filters.min_reviews = {
      passed: reviewsPass,
      detail: reviewsPass
        ? `${candidate.reviews} reviews exceeds minimum of ${minReviews} (${((candidate.reviews - minReviews) / minReviews * 100).toFixed(0)}% above minimum)`
        : `${candidate.reviews} reviews below minimum of ${minReviews} (needs ${minReviews - candidate.reviews} more reviews)`,
      actual_value: candidate.reviews,
      threshold: minReviews
    }
    if (!reviewsPass) {
      failureReasons.push('insufficient_reviews')
    }
    
    // Category match filter
    const categoryMatch = candidate.category?.includes('Water Bottles') || false
    filters.category_match = {
      passed: categoryMatch,
      detail: categoryMatch
        ? `Category "${candidate.category}" matches target category (Water Bottles)`
        : `Category "${candidate.category}" does not match target (likely accessory or unrelated product)`,
      actual_value: candidate.category,
      threshold: 'Water Bottles'
    }
    if (!categoryMatch) {
      failureReasons.push('wrong_category')
    }
    
    const qualified = priceInRange && ratingPass && reviewsPass && categoryMatch
    
    return {
      asin: candidate.asin,
      title: candidate.title,
      metrics: {
        price: candidate.price,
        rating: candidate.rating,
        reviews: candidate.reviews
      },
      filter_results: filters,
      qualified,
      failure_reasons: failureReasons
    }
  })
}

const filterEvaluations = applyFilters(searchResults.slice(0, 10), referenceProduct)
const qualifiedCandidates = filterEvaluations.filter(e => e.qualified)
const failedCandidates = filterEvaluations.filter(e => !e.qualified)

// Analyze failure patterns
const failureAnalysis = {
  total_failed: failedCandidates.length,
  by_reason: {} as Record<string, number>
}

failedCandidates.forEach(candidate => {
  candidate.failure_reasons.forEach(reason => {
    failureAnalysis.by_reason[reason] = (failureAnalysis.by_reason[reason] || 0) + 1
  })
})

xray.step('apply_filters', {
  input: {
    candidates_count: filterEvaluations.length,
    reference_product: {
      title: referenceProduct.title,
      price: referenceProduct.price,
      rating: referenceProduct.rating,
      reviews: referenceProduct.reviews
    }
  },
  output: {
    total_evaluated: filterEvaluations.length,
    passed: qualifiedCandidates.length,
    failed: failedCandidates.length,
    pass_rate: `${((qualifiedCandidates.length / filterEvaluations.length) * 100).toFixed(1)}%`,
    qualified_candidates: qualifiedCandidates.map(c => ({
      asin: c.asin,
      title: c.title,
      metrics: c.metrics
    }))
  },
  reasoning: `Applied 4 filters to ${filterEvaluations.length} candidates: price range ($${(referenceProduct.price * 0.5).toFixed(2)}-$${(referenceProduct.price * 2).toFixed(2)}), minimum rating (≥3.8★), minimum reviews (≥100), and category match. ${qualifiedCandidates.length} candidates (${((qualifiedCandidates.length / filterEvaluations.length) * 100).toFixed(1)}%) passed all filters. Most common failure: ${Object.entries(failureAnalysis.by_reason).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'} (${Object.entries(failureAnalysis.by_reason).sort((a, b) => b[1] - a[1])[0]?.[1] || 0} candidates)`,
  metadata: {
    filters_applied: {
      price_range: {
        min: referenceProduct.price * 0.5,
        max: referenceProduct.price * 2.0,
        rule: '0.5x - 2x of reference price'
      },
      min_rating: {
        value: 3.8,
        rule: 'Minimum 3.8 stars for quality assurance'
      },
      min_reviews: {
        value: 100,
        rule: 'Minimum 100 reviews for statistical significance'
      },
      category_match: {
        required: 'Water Bottles',
        rule: 'Must be in same product category to be true competitor'
      }
    },
    evaluations: filterEvaluations,
    failure_analysis: failureAnalysis
  }
})

// ============================================================================
// STEP 4: LLM RELEVANCE CHECK (Simulated with rule-based heuristics)
// ============================================================================

function checkRelevance(candidates: CandidateEvaluation[]): any[] {
  return candidates.map(candidate => {
    const titleLower = candidate.title.toLowerCase()
    
    // Check for accessories/replacements
    const accessoryKeywords = ['cleaning', 'brush', 'replacement', 'lid', 'cap', 
                               'carrier', 'holder', 'strap', 'sleeve', 'cover']
    const isAccessory = accessoryKeywords.some(keyword => titleLower.includes(keyword))
    
    // Check for actual water bottles
    const bottleKeywords = ['bottle', 'flask', 'tumbler', 'canteen']
    const isBottle = bottleKeywords.some(keyword => titleLower.includes(keyword))
    
    const isCompetitor = !isAccessory && isBottle
    const confidence = isCompetitor ? 0.92 : 0.95
    
    let reason = ''
    if (isAccessory) {
      reason = 'Identified as accessory/replacement part (not a direct competitor product)'
    } else if (!isBottle) {
      reason = 'Does not appear to be a water bottle product'
    } else {
      reason = 'Confirmed as direct competitor - same product type (insulated water bottle)'
    }
    
    return {
      asin: candidate.asin,
      title: candidate.title,
      is_competitor: isCompetitor,
      confidence,
      reason
    }
  })
}

const relevanceEvaluations = checkRelevance(qualifiedCandidates)
const confirmedCompetitors = relevanceEvaluations.filter(e => e.is_competitor)
const falsePositives = relevanceEvaluations.filter(e => !e.is_competitor)

xray.step('llm_relevance_evaluation', {
  input: {
    candidates_count: qualifiedCandidates.length,
    reference_product: {
      asin: referenceProduct.asin,
      title: referenceProduct.title,
      category: referenceProduct.category
    },
    evaluation_method: 'rule_based_heuristics'
  },
  output: {
    total_evaluated: qualifiedCandidates.length,
    confirmed_competitors: confirmedCompetitors.length,
    false_positives_removed: falsePositives.length,
    false_positive_rate: `${((falsePositives.length / qualifiedCandidates.length) * 100).toFixed(1)}%`,
    avg_confidence: (relevanceEvaluations.reduce((sum, e) => sum + e.confidence, 0) / relevanceEvaluations.length).toFixed(3)
  },
  reasoning: `Analyzed ${qualifiedCandidates.length} qualified candidates using rule-based heuristics to identify accessories and non-competitor products. Detected ${falsePositives.length} false positives (${falsePositives.map(fp => fp.title.split(' ').slice(0, 4).join(' ') + '...').join('; ')}) by matching against accessory keywords (cleaning, brush, replacement, lid, carrier). ${confirmedCompetitors.length} products confirmed as direct competitors with average confidence of ${(relevanceEvaluations.reduce((sum, e) => sum + e.confidence, 0) / relevanceEvaluations.length).toFixed(1)}%`,
  metadata: {
    detection_rules: {
      accessory_keywords: ['cleaning', 'brush', 'replacement', 'lid', 'carrier', 'holder'],
      bottle_keywords: ['bottle', 'flask', 'tumbler', 'canteen'],
      confidence_threshold: 0.8
    },
    evaluations: relevanceEvaluations
  }
})

// ============================================================================
// STEP 5: RANK & SELECT (Real scoring algorithm)
// ============================================================================

function rankCandidates(competitors: any[], qualifiedEvals: CandidateEvaluation[]): any[] {
  const weights = {
    reviews: 0.50,  // 50% weight on review count (social proof)
    rating: 0.30,   // 30% weight on rating (quality)
    price: 0.20     // 20% weight on price proximity (comparability)
  }
  
  // Get the actual product data for confirmed competitors
  const competitorProducts = competitors.map(comp => 
    qualifiedEvals.find(e => e.asin === comp.asin)!
  )
  
  // Calculate normalized scores
  const maxReviews = Math.max(...competitorProducts.map(c => c.metrics.reviews))
  const maxRating = 5.0
  
  const rankedCompetitors = competitorProducts.map(competitor => {
    // Normalize review count (0-1)
    const reviewScore = competitor.metrics.reviews / maxReviews
    
    // Normalize rating (scale 3.8-5.0 to 0-1)
    const ratingScore = (competitor.metrics.rating - 3.8) / (maxRating - 3.8)
    
    // Price proximity score (closer to reference price = higher score)
    const priceDiff = Math.abs(competitor.metrics.price - referenceProduct.price)
    const maxPriceDiff = referenceProduct.price // 100% difference
    const priceProximityScore = Math.max(0, 1 - (priceDiff / maxPriceDiff))
    
    // Weighted total score
    const totalScore = (
      reviewScore * weights.reviews +
      ratingScore * weights.rating +
      priceProximityScore * weights.price
    )
    
    return {
      asin: competitor.asin,
      title: competitor.title,
      metrics: competitor.metrics,
      score_breakdown: {
        review_count_score: parseFloat(reviewScore.toFixed(3)),
        rating_score: parseFloat(ratingScore.toFixed(3)),
        price_proximity_score: parseFloat(priceProximityScore.toFixed(3)),
        weighted_contributions: {
          from_reviews: parseFloat((reviewScore * weights.reviews).toFixed(3)),
          from_rating: parseFloat((ratingScore * weights.rating).toFixed(3)),
          from_price: parseFloat((priceProximityScore * weights.price).toFixed(3))
        }
      },
      total_score: parseFloat(totalScore.toFixed(3))
    }
  })
  
  // Sort by total score (descending)
  return rankedCompetitors.sort((a, b) => b.total_score - a.total_score)
}

const rankedCandidates = rankCandidates(confirmedCompetitors, qualifiedCandidates)
const selectedCompetitor = rankedCandidates[0]

xray.step('rank_and_select', {
  input: {
    candidates_count: confirmedCompetitors.length,
    reference_product: {
      title: referenceProduct.title,
      price: referenceProduct.price,
      rating: referenceProduct.rating,
      reviews: referenceProduct.reviews
    }
  },
  output: {
    selected_competitor: {
      asin: selectedCompetitor.asin,
      title: selectedCompetitor.title,
      price: selectedCompetitor.metrics.price,
      rating: selectedCompetitor.metrics.rating,
      reviews: selectedCompetitor.metrics.reviews,
      total_score: selectedCompetitor.total_score
    },
    score_breakdown: selectedCompetitor.score_breakdown,
    alternatives_considered: rankedCandidates.length - 1,
    score_gap_to_second: rankedCandidates[1] 
      ? parseFloat((selectedCompetitor.total_score - rankedCandidates[1].total_score).toFixed(3))
      : null
  },
  reasoning: `Applied weighted scoring algorithm to ${confirmedCompetitors.length} confirmed competitors. Selected "${selectedCompetitor.title}" with score ${selectedCompetitor.total_score}. Primary factor: ${selectedCompetitor.score_breakdown.review_count_score > 0.8 ? `exceptional review count (${selectedCompetitor.metrics.reviews} reviews = ${(selectedCompetitor.score_breakdown.review_count_score * 100).toFixed(0)}% of maximum)` : `strong rating (${selectedCompetitor.metrics.rating}★)`}. Score breakdown: reviews contributed ${selectedCompetitor.score_breakdown.weighted_contributions.from_reviews} (50% weight), rating contributed ${selectedCompetitor.score_breakdown.weighted_contributions.from_rating} (30% weight), price proximity contributed ${selectedCompetitor.score_breakdown.weighted_contributions.from_price} (20% weight). ${rankedCandidates[1] ? `Runner-up "${rankedCandidates[1].title}" scored ${rankedCandidates[1].total_score}, ${((selectedCompetitor.total_score - rankedCandidates[1].total_score) * 100).toFixed(1)}% lower.` : ''}`,
  metadata: {
    ranking_algorithm: {
      weights: {
        review_count: '50%',
        rating: '30%',
        price_proximity: '20%'
      },
      normalization: {
        reviews: `0-${Math.max(...rankedCandidates.map(c => c.metrics.reviews))} → 0-1`,
        rating: '3.8-5.0 → 0-1',
        price: 'distance from reference → 0-1'
      }
    },
    all_ranked_candidates: rankedCandidates.slice(0, 5) // Top 5
  }
})

// ============================================================================
// Finalize and display comprehensive results
// ============================================================================
const result = xray.end()

console.log('✅ Functional demo complete with REAL LOGIC!\n')
console.log(`📊 Execution Summary:`)
console.log(`   ID: ${result.id}`)
console.log(`   Name: ${result.name}`)
console.log(`   Steps: ${result.steps.length}`)
console.log(`   Duration: ${result.finishedAt! - result.startedAt}ms\n`)

console.log(`🔍 Pipeline Results (Real Processing):`)
console.log(`   Step 1: Generated ${generatedKeywords.length} keywords using NLP extraction`)
console.log(`   Step 2: Searched ${allProducts.length} products, found ${searchResults.length} matches`)
console.log(`   Step 3: Filtered to ${qualifiedCandidates.length} qualified (${((qualifiedCandidates.length / filterEvaluations.length) * 100).toFixed(1)}% pass rate)`)
console.log(`   Step 4: Confirmed ${confirmedCompetitors.length} real competitors (removed ${falsePositives.length} accessories)`)
console.log(`   Step 5: Ranked using weighted algorithm, selected top competitor\n`)

console.log(`🎯 Final Selection (Computed):`)
console.log(`   Product: ${selectedCompetitor.title}`)
console.log(`   Price: $${selectedCompetitor.metrics.price}`)
console.log(`   Rating: ${selectedCompetitor.metrics.rating}★`)
console.log(`   Reviews: ${selectedCompetitor.metrics.reviews.toLocaleString()}`)
console.log(`   Total Score: ${selectedCompetitor.total_score} / 1.000`)
console.log(`   Score Breakdown:`)
console.log(`     - Reviews: ${selectedCompetitor.score_breakdown.review_count_score} × 50% = ${selectedCompetitor.score_breakdown.weighted_contributions.from_reviews}`)
console.log(`     - Rating: ${selectedCompetitor.score_breakdown.rating_score} × 30% = ${selectedCompetitor.score_breakdown.weighted_contributions.from_rating}`)
console.log(`     - Price: ${selectedCompetitor.score_breakdown.price_proximity_score} × 20% = ${selectedCompetitor.score_breakdown.weighted_contributions.from_price}\n`)

console.log(`💡 Why this competitor?`)
console.log(`   ${result.steps[4].reasoning}\n`)

console.log(`📊 All processing was REAL:`)
console.log(`   ✅ Actual keyword extraction algorithm`)
console.log(`   ✅ Actual search with relevance scoring`)
console.log(`   ✅ Actual filter logic with detailed evaluations`)
console.log(`   ✅ Actual ranking algorithm with weighted scoring`)
console.log(`   ✅ Real JSON data from products.json\n`)

console.log(`🔍 Open dashboard to see complete details of all processing steps!`)

export { result }

