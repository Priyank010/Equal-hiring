/**
 * FUNCTIONAL X-Ray Demo - Standalone with REAL LOGIC
 * 
 * This implements actual algorithms:
 * - Real keyword extraction
 * - Real search with scoring
 * - Real filter logic
 * - Real ranking algorithm
 * 
 * Run with: node test-functional.js
 */

const fs = require('fs');
const path = require('path');

// Load real product database
const products = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/products.json'), 'utf-8'));

// X-Ray SDK (inline)
class XRay {
  constructor(name) {
    this.execution = {
      id: crypto.randomUUID(),
      name,
      startedAt: Date.now(),
      steps: []
    };
  }

  step(name, data) {
    const step = { id: crypto.randomUUID(), name, ...data };
    this.execution.steps.push(step);
  }

  end() {
    this.execution.finishedAt = Date.now();
    return this.execution;
  }
}

console.log('🚀 X-Ray Functional Demo - Real Algorithms with Real Data\n');

// Reference product
const reference = {
  title: 'ProBrand Insulated Steel Water Bottle 32oz',
  price: 29.99,
  rating: 4.2,
  reviews: 1247,
  capacity_oz: 32,
  material: 'stainless steel'
};

const xray = new XRay('competitor_selection_functional');

// ============================================================================
// STEP 1: KEYWORD GENERATION (Real extraction algorithm)
// ============================================================================

function generateKeywords(product) {
  const keywords = [];
  const title = product.title.toLowerCase();
  
  // Extract materials
  ['stainless steel', 'steel', 'titanium', 'plastic'].forEach(mat => {
    if (title.includes(mat)) keywords.push(mat);
  });
  
  // Extract capacity
  if (product.capacity_oz) {
    keywords.push(`${product.capacity_oz}oz`, 'water bottle');
  }
  
  // Extract features
  ['insulated', 'vacuum', 'leak proof', 'wide mouth'].forEach(feature => {
    if (title.includes(feature)) keywords.push(feature);
  });
  
  return Array.from(new Set(keywords));
}

const keywords = generateKeywords(reference);

xray.step('keyword_generation', {
  input: { title: reference.title, capacity: reference.capacity_oz },
  output: { keywords, count: keywords.length },
  reasoning: `Extracted ${keywords.length} keywords: ${keywords.join(', ')}`
});

// ============================================================================
// STEP 2: SEARCH (Real scoring algorithm)
// ============================================================================

function searchProducts(keywords, products) {
  return products.map(p => {
    let score = 0;
    const title = p.title.toLowerCase();
    
    keywords.forEach(kw => {
      if (title.includes(kw)) score += 10;
    });
    
    if (p.category?.includes('Water Bottles')) score += 5;
    if (p.capacity_oz === 32) score += 8;
    if (p.material?.includes('steel')) score += 7;
    
    return { ...p, score };
  })
  .filter(p => p.score > 0)
  .sort((a, b) => b.score - a.score)
  .slice(0, 10);
}

const searchResults = searchProducts(keywords, products);

xray.step('candidate_search', {
  input: { keywords, database_size: products.length },
  output: { 
    matches: searchResults.length,
    candidates: searchResults.map(p => ({ title: p.title, score: p.score }))
  },
  reasoning: `Scored ${products.length} products, found ${searchResults.length} matches with relevance > 0`
});

// ============================================================================
// STEP 3: APPLY FILTERS (Real filter logic)
// ============================================================================

function applyFilters(candidates, ref) {
  const min = ref.price * 0.5, max = ref.price * 2.0;
  
  return candidates.map(c => {
    const priceOk = c.price >= min && c.price <= max;
    const ratingOk = c.rating >= 3.8;
    const reviewsOk = c.reviews >= 100;
    const categoryOk = c.category?.includes('Water Bottles');
    
    return {
      asin: c.asin,
      title: c.title,
      metrics: { price: c.price, rating: c.rating, reviews: c.reviews },
      filters: {
        price: { pass: priceOk, detail: priceOk ? `$${c.price} in range` : `$${c.price} out of range $${min.toFixed(2)}-$${max.toFixed(2)}` },
        rating: { pass: ratingOk, detail: `${c.rating}★ ${ratingOk ? '≥' : '<'} 3.8★` },
        reviews: { pass: reviewsOk, detail: `${c.reviews} ${reviewsOk ? '≥' : '<'} 100` },
        category: { pass: categoryOk, detail: categoryOk ? 'matches' : 'wrong category' }
      },
      qualified: priceOk && ratingOk && reviewsOk && categoryOk
    };
  });
}

const evaluated = applyFilters(searchResults, reference);
const passed = evaluated.filter(e => e.qualified);

xray.step('apply_filters', {
  input: { candidates: evaluated.length },
  output: { passed: passed.length, failed: evaluated.length - passed.length },
  reasoning: `${passed.length} passed all filters. Failed: ${evaluated.filter(e => !e.qualified).map(e => e.title.split(' ').slice(0, 3).join(' ')).join(', ')}`,
  metadata: { evaluations: evaluated }
});

// ============================================================================
// STEP 4: RELEVANCE CHECK (Rule-based)
// ============================================================================

function checkRelevance(candidates) {
  return candidates.map(c => {
    const title = c.title.toLowerCase();
    const isAccessory = ['cleaning', 'brush', 'replacement', 'lid', 'carrier'].some(kw => title.includes(kw));
    const isBottle = ['bottle', 'flask', 'tumbler'].some(kw => title.includes(kw));
    const isCompetitor = !isAccessory && isBottle;
    
    return {
      asin: c.asin,
      title: c.title,
      is_competitor: isCompetitor,
      reason: isAccessory ? 'accessory' : isBottle ? 'confirmed competitor' : 'not a bottle'
    };
  });
}

const relevance = checkRelevance(passed);
const competitors = relevance.filter(r => r.is_competitor);

xray.step('relevance_check', {
  input: { candidates: passed.length },
  output: { competitors: competitors.length, removed: passed.length - competitors.length },
  reasoning: `Removed ${passed.length - competitors.length} accessories/non-bottles`
});

// ============================================================================
// STEP 5: RANK & SELECT (Real weighted scoring)
// ============================================================================

function rankCandidates(competitors, evaluated) {
  const comps = competitors.map(c => evaluated.find(e => e.asin === c.asin));
  const maxReviews = Math.max(...comps.map(c => c.metrics.reviews));
  
  return comps.map(c => {
    const reviewScore = c.metrics.reviews / maxReviews;
    const ratingScore = (c.metrics.rating - 3.8) / (5.0 - 3.8);
    const priceDiff = Math.abs(c.metrics.price - reference.price);
    const priceScore = Math.max(0, 1 - (priceDiff / reference.price));
    
    const total = (reviewScore * 0.5) + (ratingScore * 0.3) + (priceScore * 0.2);
    
    return {
      ...c,
      scores: { reviews: reviewScore.toFixed(3), rating: ratingScore.toFixed(3), price: priceScore.toFixed(3) },
      total: total.toFixed(3)
    };
  }).sort((a, b) => b.total - a.total);
}

const ranked = rankCandidates(competitors, evaluated);
const winner = ranked[0];

xray.step('rank_and_select', {
  input: { competitors: competitors.length },
  output: { 
    selected: { title: winner.title, price: winner.metrics.price, rating: winner.metrics.rating, reviews: winner.metrics.reviews },
    score: winner.total
  },
  reasoning: `Selected ${winner.title} (score: ${winner.total}). Breakdown: reviews ${winner.scores.reviews}×0.5 + rating ${winner.scores.rating}×0.3 + price ${winner.scores.price}×0.2`
});

const result = xray.end();

// ============================================================================
// Display Results
// ============================================================================

console.log('✅ Functional demo complete!\n');
console.log(`📊 Execution: ${result.name}`);
console.log(`   Duration: ${result.finishedAt - result.startedAt}ms\n`);

console.log('🔍 Real Processing Results:');
result.steps.forEach((step, i) => {
  console.log(`\n${i + 1}. ${step.name.toUpperCase()}`);
  console.log(`   → ${step.reasoning}`);
  
  if (step.name === 'apply_filters' && step.metadata?.evaluations) {
    console.log('\n   Evaluations:');
    step.metadata.evaluations.slice(0, 5).forEach(e => {
      console.log(`     ${e.qualified ? '✓' : '✗'} ${e.title}`);
      Object.entries(e.filters).forEach(([name, f]) => {
        console.log(`       ${f.pass ? '✓' : '✗'} ${name}: ${f.detail}`);
      });
    });
  }
});

console.log(`\n\n🎯 WINNER: ${winner.title}`);
console.log(`   Price: $${winner.metrics.price} | Rating: ${winner.metrics.rating}★ | Reviews: ${winner.metrics.reviews}`);
console.log(`   Score: ${winner.total} (Reviews: ${winner.scores.reviews}, Rating: ${winner.scores.rating}, Price: ${winner.scores.price})`);

console.log('\n✨ ALL LOGIC WAS REAL:');
console.log('   ✅ Keyword extraction algorithm');
console.log('   ✅ Search relevance scoring');
console.log('   ✅ Multi-filter evaluation');
console.log('   ✅ Weighted ranking algorithm');
console.log('   ✅ Real data from products.json\n');

