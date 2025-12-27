/**
 * Advanced Demo Examples
 * 
 * Different use cases showing X-Ray's versatility
 */

import { XRay } from '../../xray-sdk/src'

// Example 1: LLM Reasoning Chain
export function demoLLMReasoning() {
  const xray = new XRay('llm_sentiment_analysis')

  xray.step('preprocess_text', {
    input: { 
      text: 'This product exceeded my expectations! Highly recommend.' 
    },
    output: { 
      cleanedText: 'product exceeded expectations highly recommend',
      wordCount: 6
    },
    reasoning: 'Removed punctuation and stop words for better analysis'
  })

  xray.step('llm_classification', {
    input: { text: 'product exceeded expectations highly recommend' },
    output: { 
      sentiment: 'positive',
      confidence: 0.94,
      keywords: ['exceeded', 'recommend']
    },
    reasoning: 'High confidence positive sentiment due to strong positive keywords',
    metadata: {
      model: 'gpt-4',
      temperature: 0.1,
      tokens_used: 45,
      latency_ms: 234
    }
  })

  xray.step('post_process', {
    input: { sentiment: 'positive', confidence: 0.94 },
    output: { 
      final_label: 'positive',
      action: 'display_prominently'
    },
    reasoning: 'Confidence above 0.9 threshold - can display publicly',
    metadata: {
      confidence_threshold: 0.9,
      passed_moderation: true
    }
  })

  return xray.end()
}

// Example 2: Fraud Detection Pipeline
export function demoFraudDetection() {
  const xray = new XRay('fraud_detection_transaction_5678')

  xray.step('load_transaction', {
    input: { transactionId: '5678' },
    output: {
      amount: 450.00,
      location: 'New York, US',
      userId: 'user_123',
      merchantId: 'merchant_456'
    },
    reasoning: 'Loaded transaction details from database'
  })

  xray.step('user_history_check', {
    input: { userId: 'user_123' },
    output: {
      avgTransactionAmount: 200,
      transactionCount: 45,
      accountAge_days: 365
    },
    reasoning: 'Retrieved user transaction history for pattern analysis'
  })

  xray.step('risk_scoring', {
    input: {
      currentAmount: 450,
      avgAmount: 200,
      location: 'New York, US'
    },
    output: {
      risk_score: 0.35,
      risk_level: 'low'
    },
    reasoning: 'Amount 2.25x average but within normal range, verified location',
    metadata: {
      risk_factors: {
        amount_deviation: 0.25,
        location_suspicious: 0.0,
        time_of_day: 0.1
      },
      rules_evaluated: ['amount_threshold', 'geo_check', 'velocity_check']
    }
  })

  xray.step('decision', {
    input: { risk_score: 0.35 },
    output: {
      approved: true,
      requires_2fa: false
    },
    reasoning: 'Risk score below 0.5 threshold - auto-approve without additional verification',
    metadata: {
      decision_threshold: 0.5,
      approval_confidence: 0.88
    }
  })

  return xray.end()
}

// Example 3: Recommendation System
export function demoRecommendationEngine() {
  const xray = new XRay('product_recommendations_user_789')

  xray.step('user_profile_load', {
    input: { userId: '789' },
    output: {
      interests: ['electronics', 'gaming', 'books'],
      recent_views: ['laptop_123', 'keyboard_456'],
      purchase_history: ['mouse_789']
    },
    reasoning: 'Loaded user profile with interests and behavior data'
  })

  xray.step('candidate_generation', {
    input: { 
      interests: ['electronics', 'gaming', 'books'],
      limit: 50 
    },
    output: {
      candidates: [
        { id: 'prod_1', category: 'gaming', score: 0.89 },
        { id: 'prod_2', category: 'electronics', score: 0.85 },
        { id: 'prod_3', category: 'books', score: 0.78 }
      ]
    },
    reasoning: 'Generated candidates using collaborative filtering on user interests',
    metadata: {
      algorithm: 'collaborative_filtering',
      total_candidates_before_filter: 500
    }
  })

  xray.step('ranking', {
    input: { 
      candidates: 3,
      user_recent_views: ['laptop_123', 'keyboard_456']
    },
    output: {
      ranked: [
        { id: 'prod_1', final_score: 0.92, reason: 'High relevance + recent view similarity' },
        { id: 'prod_2', final_score: 0.87, reason: 'High category match' },
        { id: 'prod_3', final_score: 0.75, reason: 'Interest match only' }
      ]
    },
    reasoning: 'Applied ranking model with weights: relevance(0.6) + recency(0.3) + popularity(0.1)',
    metadata: {
      ranking_model: 'xgboost_v2',
      feature_weights: {
        relevance: 0.6,
        recency: 0.3,
        popularity: 0.1
      }
    }
  })

  xray.step('diversity_filter', {
    input: { ranked_items: 3 },
    output: {
      final_recommendations: ['prod_1', 'prod_2', 'prod_3']
    },
    reasoning: 'All items from different subcategories - good diversity maintained',
    metadata: {
      diversity_score: 0.95,
      category_distribution: { gaming: 1, electronics: 1, books: 1 }
    }
  })

  return xray.end()
}

// Run all demos
console.log('🚀 Running X-Ray Advanced Demos...\n')

console.log('1️⃣ LLM Sentiment Analysis')
const llmResult = demoLLMReasoning()
console.log(`   ✅ ${llmResult.name} - ${llmResult.steps.length} steps\n`)

console.log('2️⃣ Fraud Detection Pipeline')
const fraudResult = demoFraudDetection()
console.log(`   ✅ ${fraudResult.name} - ${fraudResult.steps.length} steps\n`)

console.log('3️⃣ Recommendation Engine')
const recoResult = demoRecommendationEngine()
console.log(`   ✅ ${recoResult.name} - ${recoResult.steps.length} steps\n`)

console.log('📊 Summary:')
console.log(`   Total executions: 3`)
console.log(`   Total steps traced: ${llmResult.steps.length + fraudResult.steps.length + recoResult.steps.length}`)
console.log(`\n🔍 Open the dashboard to inspect these executions!`)

