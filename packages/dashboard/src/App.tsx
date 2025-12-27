import React, { useState } from 'react'
import productsData from '../../../data/products.json'

// ============================================================================
// X-Ray SDK (Inline)
// ============================================================================

interface XRayExecution {
  id: string
  name: string
  startedAt: number
  finishedAt?: number
  steps: any[]
}

class XRay {
  private execution: XRayExecution

  constructor(name: string) {
    this.execution = {
      id: crypto.randomUUID(),
      name,
      startedAt: Date.now(),
      steps: []
    }
  }

  step(name: string, data: any) {
    const step = {
      id: crypto.randomUUID(),
      name,
      ...data
    }
    this.execution.steps.push(step)
  }

  end(): XRayExecution {
    this.execution.finishedAt = Date.now()
    executions.push(this.execution)
    return this.execution
  }
}

// In-memory store
const executions: XRayExecution[] = []

function getExecutions() {
  return executions
}

// ============================================================================
// Business Logic (Inline)
// ============================================================================

interface Product {
  asin: string
  title: string
  category: string
  price: number
  rating: number
  reviews: number
  capacity_oz?: number
  material?: string
  features?: string[]
  description?: string
}

function generateKeywords(product: Product): string[] {
  const keywords: string[] = []
  const title = product.title.toLowerCase()
  
  // Extract materials
  const materials = ['stainless steel', 'steel', 'titanium', 'plastic', 'tritan']
  materials.forEach(mat => {
    if (title.includes(mat) || product.material?.toLowerCase().includes(mat)) {
      keywords.push(mat)
    }
  })
  
  // Extract capacity
  if (product.capacity_oz) {
    keywords.push(`${product.capacity_oz}oz`)
    keywords.push('water bottle')
  }
  
  // Extract features
  const features = ['insulated', 'vacuum', 'leak proof', 'wide mouth']
  features.forEach(feature => {
    if (title.includes(feature) || product.features?.includes(feature)) {
      keywords.push(feature)
    }
  })
  
  // Add category
  if (product.category?.includes('Water Bottles')) {
    keywords.push('water bottle')
  }
  
  return Array.from(new Set(keywords))
}

function searchProducts(keywords: string[], products: Product[]): (Product & { relevance_score: number })[] {
  const scored = products.map(p => {
    let score = 0
    const title = p.title.toLowerCase()
    const desc = (p.description || '').toLowerCase()
    
    keywords.forEach(kw => {
      if (title.includes(kw.toLowerCase())) score += 10
      if (desc.includes(kw.toLowerCase())) score += 3
    })
    
    if (p.category?.includes('Water Bottles')) score += 5
    if (p.capacity_oz === 32) score += 8
    if (p.material?.toLowerCase().includes('steel')) score += 7
    
    return { ...p, relevance_score: score }
  })
  
  return scored
    .filter(p => p.relevance_score > 0)
    .sort((a, b) => b.relevance_score - a.relevance_score)
    .slice(0, 10)
}

function applyFilters(candidates: Product[], reference: Product) {
  const priceMin = reference.price * 0.5
  const priceMax = reference.price * 2.0
  const minRating = 3.8
  const minReviews = 100
  
  return candidates.map(c => {
    const priceOk = c.price >= priceMin && c.price <= priceMax
    const ratingOk = c.rating >= minRating
    const reviewsOk = c.reviews >= minReviews
    const categoryOk = c.category?.includes('Water Bottles')
    
    return {
      asin: c.asin,
      title: c.title,
      metrics: { price: c.price, rating: c.rating, reviews: c.reviews },
      filter_results: {
        price_range: { 
          passed: priceOk, 
          detail: priceOk ? `$${c.price} in range` : `$${c.price} out of range $${priceMin.toFixed(2)}-$${priceMax.toFixed(2)}`
        },
        min_rating: { 
          passed: ratingOk, 
          detail: `${c.rating}★ ${ratingOk ? '≥' : '<'} 3.8★`
        },
        min_reviews: { 
          passed: reviewsOk, 
          detail: `${c.reviews} ${reviewsOk ? '≥' : '<'} 100`
        },
        category_match: { 
          passed: categoryOk, 
          detail: categoryOk ? 'matches' : 'wrong category'
        }
      },
      qualified: priceOk && ratingOk && reviewsOk && categoryOk,
      failure_reasons: [
        ...(!priceOk ? ['price'] : []),
        ...(!ratingOk ? ['rating'] : []),
        ...(!reviewsOk ? ['reviews'] : []),
        ...(!categoryOk ? ['category'] : [])
      ]
    }
  })
}

function checkRelevance(candidates: any[]) {
  return candidates.map(c => {
    const title = c.title.toLowerCase()
    const isAccessory = ['cleaning', 'brush', 'replacement', 'lid', 'carrier'].some(kw => title.includes(kw))
    const isBottle = ['bottle', 'flask', 'tumbler'].some(kw => title.includes(kw))
    const isCompetitor = !isAccessory && isBottle
    
    return {
      asin: c.asin,
      title: c.title,
      is_competitor: isCompetitor,
      confidence: isCompetitor ? 0.92 : 0.95,
      reason: isAccessory ? 'Accessory/replacement part' : isBottle ? 'Confirmed competitor' : 'Not a bottle'
    }
  })
}

function rankCandidates(competitors: any[], qualified: any[]) {
  const comps = competitors.map(c => qualified.find((e: any) => e.asin === c.asin)).filter(Boolean)
  const maxReviews = Math.max(...comps.map((c: any) => c.metrics.reviews))
  
  return comps.map((c: any) => {
    const reviewScore = c.metrics.reviews / maxReviews
    const ratingScore = (c.metrics.rating - 3.8) / (5.0 - 3.8)
    const priceDiff = Math.abs(c.metrics.price - (qualified[0]?.filter_results.price_range.detail.match(/\d+\.\d+/)?.[0] || 30))
    const priceScore = Math.max(0, 1 - (priceDiff / 30))
    const totalScore = (reviewScore * 0.5) + (ratingScore * 0.3) + (priceScore * 0.2)
    
    return {
      ...c,
      score_breakdown: {
        review_count_score: parseFloat(reviewScore.toFixed(3)),
        rating_score: parseFloat(ratingScore.toFixed(3)),
        price_proximity_score: parseFloat(priceScore.toFixed(3)),
        weighted_contributions: {
          from_reviews: parseFloat((reviewScore * 0.5).toFixed(3)),
          from_rating: parseFloat((ratingScore * 0.3).toFixed(3)),
          from_price: parseFloat((priceScore * 0.2).toFixed(3))
        }
      },
      total_score: parseFloat(totalScore.toFixed(3))
    }
  }).sort((a: any, b: any) => b.total_score - a.total_score)
}

// ============================================================================
// React Component
// ============================================================================

export default function App() {
  const [products] = useState<Product[]>(productsData as Product[])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [execList, setExecList] = useState<XRayExecution[]>([])

  const runCompetitorSelection = (referenceProduct: Product) => {
    setIsProcessing(true)

    setTimeout(() => {
      const xray = new XRay(`competitor_selection_${referenceProduct.asin}`)

      // Step 1: Keywords
      const keywords = generateKeywords(referenceProduct)
      xray.step('keyword_generation', {
        input: { title: referenceProduct.title, capacity: referenceProduct.capacity_oz },
        output: { keywords, count: keywords.length },
        reasoning: `Extracted ${keywords.length} keywords: ${keywords.join(', ')}`
      })

      // Step 2: Search
      const searchResults = searchProducts(keywords, products)
      xray.step('candidate_search', {
        input: { keywords, database_size: products.length },
        output: { 
          matches: searchResults.length,
          candidates: searchResults.map(p => ({ title: p.title, score: p.relevance_score }))
        },
        reasoning: `Searched ${products.length} products, found ${searchResults.length} relevant matches`
      })

      // Step 3: Filters
      const evaluated = applyFilters(searchResults, referenceProduct)
      const qualified = evaluated.filter((e: any) => e.qualified)
      
      xray.step('apply_filters', {
        input: { candidates: evaluated.length },
        output: { passed: qualified.length, failed: evaluated.length - qualified.length },
        reasoning: `${qualified.length} of ${evaluated.length} passed all filters`,
        metadata: { evaluations: evaluated }
      })

      // Step 4: Relevance
      const relevance = checkRelevance(qualified)
      const competitors = relevance.filter((r: any) => r.is_competitor)
      
      xray.step('llm_relevance_evaluation', {
        input: { candidates: qualified.length },
        output: { competitors: competitors.length, removed: qualified.length - competitors.length },
        reasoning: `Confirmed ${competitors.length} competitors, removed ${qualified.length - competitors.length} accessories`
      })

      // Step 5: Rank
      const ranked = rankCandidates(competitors, qualified)
      const winner = ranked[0]
      
      if (winner) {
        xray.step('rank_and_select', {
          input: { candidates: competitors.length },
          output: {
            selected: {
              title: winner.title,
              price: winner.metrics.price,
              rating: winner.metrics.rating,
              score: winner.total_score
            }
          },
          reasoning: `Selected "${winner.title}" with score ${winner.total_score}`,
          metadata: { all_ranked: ranked }
        })
      }

      xray.end()
      setExecList(getExecutions())
      setIsProcessing(false)
    }, 100)
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '1400px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '8px' }}>🔍 X-Ray Competitor Selection - Live Demo</h1>
      <p style={{ color: '#666', marginBottom: '24px' }}>
        Select a reference product to find competitors using real algorithms
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '400px 1fr', gap: '24px' }}>
        {/* Product Selector */}
        <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', height: 'fit-content', position: 'sticky', top: '20px' }}>
          <h3 style={{ marginTop: 0 }}>Select Reference Product</h3>
          <div style={{ maxHeight: '600px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {products
              .filter(p => p.category?.includes('Water Bottles'))
              .map(product => (
              <button
                key={product.asin}
                onClick={() => {
                  setSelectedProduct(product)
                  runCompetitorSelection(product)
                }}
                disabled={isProcessing}
                style={{
                  padding: '12px',
                  textAlign: 'left',
                  border: selectedProduct?.asin === product.asin ? '2px solid #0066cc' : '1px solid #ddd',
                  borderRadius: '6px',
                  background: selectedProduct?.asin === product.asin ? '#e3f2fd' : 'white',
                  cursor: isProcessing ? 'not-allowed' : 'pointer',
                  opacity: isProcessing ? 0.6 : 1
                }}
              >
                <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '4px' }}>
                  {product.title.length > 50 ? product.title.substring(0, 50) + '...' : product.title}
                </div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  ${product.price} • {product.rating}★ • {product.reviews} reviews
                </div>
              </button>
            ))}
          </div>
          
          {isProcessing && (
            <div style={{ marginTop: '16px', padding: '12px', background: '#fff3cd', borderRadius: '6px', textAlign: 'center' }}>
              ⚡ Processing with real algorithms...
            </div>
          )}
        </div>

        {/* Results */}
        <div>
          <h3>Execution Results ({execList.length})</h3>

          {execList.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center', background: 'white', borderRadius: '8px', border: '2px dashed #ddd' }}>
              <h2 style={{ color: '#999' }}>No executions yet</h2>
              <p style={{ color: '#999' }}>Select a product to run the algorithm</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {execList.slice().reverse().map(execution => (
                <div key={execution.id} style={{ background: 'white', border: '1px solid #ddd', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                  <div style={{ marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #eee' }}>
                    <h4 style={{ margin: '0 0 8px 0' }}>{execution.name}</h4>
                    <div style={{ fontSize: '13px', color: '#666' }}>
                      {execution.steps.length} steps • {execution.finishedAt ? (execution.finishedAt - execution.startedAt) : 0}ms
                    </div>
                  </div>

                  {execution.steps.map((step: any, index: number) => (
                    <div key={step.id} style={{ marginBottom: '16px', padding: '16px', background: '#f8f9fa', borderRadius: '6px' }}>
                      <div style={{ fontWeight: 'bold', marginBottom: '8px', color: '#0066cc' }}>
                        Step {index + 1}: {step.name}
                      </div>
                      
                      {step.reasoning && (
                        <div style={{ marginBottom: '12px', padding: '8px 12px', background: '#fffbf0', borderLeft: '3px solid #ffcc00', borderRadius: '4px', fontSize: '14px' }}>
                          💡 {step.reasoning}
                        </div>
                      )}

                      <details style={{ fontSize: '13px' }}>
                        <summary style={{ cursor: 'pointer', fontWeight: 'bold', marginBottom: '8px' }}>
                          View Details
                        </summary>
                        
                        {step.input && (
                          <div style={{ marginBottom: '8px' }}>
                            <strong style={{ color: '#0066cc' }}>Input:</strong>
                            <pre style={{ background: 'white', padding: '8px', borderRadius: '4px', fontSize: '12px', overflow: 'auto', maxHeight: '200px' }}>
                              {JSON.stringify(step.input, null, 2)}
                            </pre>
                          </div>
                        )}

                        {step.output && (
                          <div style={{ marginBottom: '8px' }}>
                            <strong style={{ color: '#00aa00' }}>Output:</strong>
                            <pre style={{ background: 'white', padding: '8px', borderRadius: '4px', fontSize: '12px', overflow: 'auto', maxHeight: '200px' }}>
                              {JSON.stringify(step.output, null, 2)}
                            </pre>
                          </div>
                        )}

                        {step.metadata && (
                          <div>
                            <strong style={{ color: '#666' }}>Metadata:</strong>
                            <pre style={{ background: 'white', padding: '8px', borderRadius: '4px', fontSize: '12px', overflow: 'auto', maxHeight: '200px' }}>
                              {JSON.stringify(step.metadata, null, 2)}
                            </pre>
                          </div>
                        )}
                      </details>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
