#!/bin/bash

# Quick Deployment Script for Vercel

echo "🚀 X-Ray Dashboard - Vercel Deployment"
echo "======================================"
echo ""

# Check if git is initialized
if [ ! -d .git ]; then
    echo "📦 Initializing git repository..."
    git init
    git add .
    git commit -m "Initial commit - X-Ray Decision Tracing System"
    echo "✅ Git initialized"
    echo ""
    echo "⚠️  Next steps:"
    echo "   1. Create a repository on GitHub"
    echo "   2. Run: git remote add origin YOUR_GITHUB_URL"
    echo "   3. Run: git push -u origin main"
    echo "   4. Then run this script again"
    exit 0
fi

# Check if vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel
    echo "✅ Vercel CLI installed"
    echo ""
fi

# Deploy to Vercel
echo "🚀 Deploying to Vercel..."
echo ""
vercel --prod

echo ""
echo "✅ Deployment complete!"
echo "📱 Your dashboard is now live!"
echo ""
echo "🔗 Visit your dashboard at the URL shown above"
echo "📊 View deployment details: https://vercel.com/dashboard"

