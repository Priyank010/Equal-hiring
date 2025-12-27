/**
 * Shared Business Logic - Can be used by both demo and dashboard
 * Contains all the real algorithms
 */

export interface Product {
  asin: string
  title: string
  category: string
  price: number
  rating: number
  reviews: number
  brand?: string
  capacity_oz?: number
  material?: string
  features?: string[]
  description?: string
}

export interface FilterResult {
  passed: boolean
  detail: string
  actual_value?: any
  threshold?: any
}

export interface CandidateEvaluation {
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

export interface RankedCandidate {
  asin: string
  title: string
  metrics: {
    price: number
    rating: number
    reviews: number
  }
  score_breakdown: {
    review_count_score: number
    rating_score: number
    price_proximity_score: number
    weighted_contributions: {
      from_reviews: number
      from_rating: number
      from_price: number
    }
  }
  total_score: number
}

// ============================================================================
// STEP 1: KEYWORD GENERATION
// ============================================================================

export function generateKeywords(product: Product): string[] {
  const keywords: string[] = []
  const title = product.title.toLowerCase()
  
  // Extract material keywords
  const materials = ['stainless steel', 'steel', 'titanium', 'plastic', 'tritan']
  materials.forEach(mat => {
    if (title.includes(mat) || product.material?.toLowerCase().includes(mat)) {
      keywords.push(mat)
    }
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

// ============================================================================
// STEP 2: SEARCH WITH SCORING
// ============================================================================

export function searchProducts(keywords: string[], products: Product[], limit: number = 50): (Product & { relevance_score: number })[] {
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

// ============================================================================
// STEP 3: APPLY FILTERS
// ============================================================================

export function applyFilters(candidates: Product[], reference: Product): CandidateEvaluation[] {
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
          ? `$${candidate.price.toFixed(2)} is below minimum threshold of $${priceMin.toFixed(2)}`
          : `$${candidate.price.toFixed(2)} exceeds maximum threshold of $${priceMax.toFixed(2)}`,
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
        ? `Rating ${candidate.rating}★ meets minimum threshold of ${minRating}★`
        : `Rating ${candidate.rating}★ below minimum threshold of ${minRating}★`,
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
        ? `${candidate.reviews} reviews exceeds minimum of ${minReviews}`
        : `${candidate.reviews} reviews below minimum of ${minReviews}`,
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
        ? `Category matches target (Water Bottles)`
        : `Category does not match target`,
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

// ============================================================================
// STEP 4: RELEVANCE CHECK
// ============================================================================

export function checkRelevance(candidates: CandidateEvaluation[]): Array<{
  asin: string
  title: string
  is_competitor: boolean
  confidence: number
  reason: string
}> {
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
      reason = 'Identified as accessory/replacement part (not a direct competitor)'
    } else if (!isBottle) {
      reason = 'Does not appear to be a water bottle product'
    } else {
      reason = 'Confirmed as direct competitor - same product type'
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

// ============================================================================
// STEP 5: RANK & SELECT
// ============================================================================

export function rankCandidates(
  competitors: Array<{ asin: string }>, 
  qualifiedEvals: CandidateEvaluation[]
): RankedCandidate[] {
  const weights = {
    reviews: 0.50,  // 50% weight on review count
    rating: 0.30,   // 30% weight on rating
    price: 0.20     // 20% weight on price proximity
  }
  
  // Get the actual product data for confirmed competitors
  const competitorProducts = competitors
    .map(comp => qualifiedEvals.find(e => e.asin === comp.asin))
    .filter(Boolean) as CandidateEvaluation[]
  
  // Calculate normalized scores
  const maxReviews = Math.max(...competitorProducts.map(c => c.metrics.reviews))
  const maxRating = 5.0
  
  // Get reference price from first competitor's filter threshold
  const referencePrice = competitorProducts[0]?.filter_results.price_range.threshold?.min! * 2 || 30
  
  const rankedCompetitors = competitorProducts.map(competitor => {
    // Normalize review count (0-1)
    const reviewScore = competitor.metrics.reviews / maxReviews
    
    // Normalize rating (scale 3.8-5.0 to 0-1)
    const ratingScore = (competitor.metrics.rating - 3.8) / (maxRating - 3.8)
    
    // Price proximity score
    const priceDiff = Math.abs(competitor.metrics.price - referencePrice)
    const maxPriceDiff = referencePrice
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

