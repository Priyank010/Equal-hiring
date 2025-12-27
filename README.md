# 🚀 X-Ray System

A general-purpose decision tracing system for debugging multi-step algorithmic pipelines.

## 🌐 Live Demo

**Dashboard:** [View on Vercel](https://your-deployment-url.vercel.app)

## 📦 What is X-Ray?

X-Ray captures **WHY** decisions are made in multi-step systems:
- LLM reasoning chains
- Recommendation engines
- Fraud detection pipelines
- Any multi-step decision process

### Key Features
- ✅ Captures input, output, and **reasoning** at each step
- ✅ Real algorithms processing real data
- ✅ Interactive dashboard for visualization
- ✅ Domain-agnostic design
- ✅ Zero infrastructure required

## 🎯 Quick Demo

### Local Testing
```bash
# Test the functional demo
node test-functional.js

# Or run the dashboard locally
cd packages/dashboard
npm install
npm run dev
```

## 🏗️ Project Structure

```
xray-system/
├── packages/
│   ├── xray-sdk/          # Core SDK
│   │   └── src/
│   │       ├── types.ts   # Data model
│   │       ├── xray.ts    # SDK API
│   │       └── store.ts   # Storage
│   │
│   ├── dashboard/         # React UI (Deployed to Vercel)
│   │   └── src/
│   │       └── App.tsx    # Interactive dashboard
│   │
│   └── demo-app/          # CLI demos
│       └── src/
│           ├── runDemo.ts
│           └── runDemoFunctional.ts
│
├── data/                  # Sample product data
│   └── products.json
│
└── test-functional.js     # Standalone test
```

## 💻 Dashboard Features

The deployed dashboard includes:
- **Product Selector** - Choose reference products
- **Real-Time Processing** - Watch algorithms run
- **Step-by-Step Results** - See complete execution trace
- **Expandable Details** - View input/output/metadata
- **Live Filtering** - All processing happens in browser

### Algorithms Implemented:
1. **Keyword Extraction** - Pattern matching for materials, capacity, features
2. **Search Scoring** - Relevance algorithm with weighted factors
3. **Filter Evaluation** - Business rules with detailed pass/fail
4. **Relevance Check** - False positive detection
5. **Weighted Ranking** - 50% reviews, 30% rating, 20% price

## 🚀 Deployment

This project is configured for **Vercel** deployment:

```bash
# Deploy to Vercel
vercel

# Or deploy to production
vercel --prod
```

The `vercel.json` configuration automatically:
- Builds the dashboard
- Serves from `packages/dashboard/dist`
- Handles SPA routing

## 📝 Use Cases

### Competitor Selection (Demonstrated)
Find the best competitor product for benchmarking:
- Extract keywords from product title
- Search catalog with relevance scoring
- Apply business filters (price, rating, reviews)
- Remove accessories/false positives
- Rank by weighted algorithm

### Other Applications
- **LLM Reasoning** - Trace why an AI made a decision
- **Fraud Detection** - Debug risk scoring pipelines
- **Recommendations** - Understand ranking algorithms
- **A/B Testing** - Compare decision paths

## 🎯 Why X-Ray?

**Problem:** Multi-step systems are hard to debug. When output is wrong, you can't see WHY.

**Solution:** X-Ray captures reasoning at each step. Debug without re-running.

**vs Logging:** Structured steps with automatic correlation
**vs OpenTelemetry:** Focuses on WHY (decisions) not HOW (performance)
**vs Audit Logs:** Captures reasoning, not just state changes

## 📊 Example Output

```
Step 1: keyword_generation
💡 Extracted 4 keywords: steel, 32oz, water bottle, insulated

Step 2: candidate_search
💡 Searched 15 products, found 10 relevant matches

Step 3: apply_filters
💡 8 of 10 passed (price range, rating ≥3.8, reviews ≥100)
   ✓ HydroFlask 32oz - $44.99 in range, 4.5★ ≥ 3.8★
   ✗ Titanium Bottle - $89 out of range $15-$60

Step 4: llm_relevance_evaluation
💡 Confirmed 6 competitors, removed 2 accessories

Step 5: rank_and_select
💡 Selected "HydroFlask" with score 0.775
   Reviews: 1.000×0.5, Rating: 0.583×0.3, Price: 0.500×0.2
```

## 🛠️ Technology Stack

- **Frontend:** React + TypeScript + Vite
- **Processing:** All client-side (no backend needed)
- **Data:** JSON file with sample products
- **Hosting:** Vercel (configured)

## 📄 License

MIT

## 🤝 Contributing

This is a demonstration project for a technical interview. Feel free to use it as inspiration for your own decision tracing systems!

---

**Built to answer: "Why did my system make this decision?"** 🔍

