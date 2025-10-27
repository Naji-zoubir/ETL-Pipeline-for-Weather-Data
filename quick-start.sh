#!/bin/bash

echo "🚀 Weather ETL Pipeline - Quick Start Script"
echo "=========================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
else
    echo "✅ Dependencies already installed"
fi

# Initialize database if it doesn't exist
if [ ! -f "data/weather.db" ]; then
    echo "🗄️ Initializing database..."
    node init-db.js
else
    echo "✅ Database already exists"
fi

# Check if sample data exists
if [ ! -f "data/raw/weather_data_sample.csv" ]; then
    echo "❌ Sample data file not found. Please ensure data/raw/weather_data_sample.csv exists."
    exit 1
fi

echo "✅ Sample data found"

echo ""
echo "🎯 Setup complete! You can now:"
echo "1. Start the development server: npm run dev"
echo "2. Open http://localhost:3000 in your browser"
echo "3. Click 'Run ETL Pipeline' to process the weather data"
echo "4. Explore the dashboard tabs for analytics and data browsing"
echo ""
echo "📚 For detailed step-by-step execution, run the Jupyter notebook:"
echo "   jupyter notebook notebooks/weather_etl_pipeline.ipynb"
echo ""
echo "🌟 Happy data engineering!"