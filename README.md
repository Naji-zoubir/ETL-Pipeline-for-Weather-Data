# Weather ETL Pipeline

A comprehensive Extract, Transform, Load (ETL) pipeline for processing weather data with real-time monitoring and visualization. This project demonstrates core data engineering skills including data ingestion, transformation, and database integration.

## 🚀 Features

- **Complete ETL Pipeline**: Extract data from CSV files, clean and transform it, then load into SQLite database
- **Data Quality Assurance**: Handle missing values, validate ranges, and standardize formats
- **Real-time Monitoring**: Web dashboard for pipeline execution and status tracking
- **Interactive Visualizations**: Temperature trends, weather patterns, and station comparisons
- **RESTful API**: Endpoints for ETL execution and data querying
- **Jupyter Notebook**: Step-by-step execution with detailed analysis
- **Export Functionality**: Download processed data as CSV

## 📋 Project Structure

```
weather-etl/
├── data/
│   ├── raw/                     # Raw CSV files
│   │   └── weather_data_sample.csv
│   ├── processed/               # Processed data files
│   └── weather.db              # SQLite database
├── src/
│   ├── app/
│   │   ├── api/                # API routes
│   │   │   ├── etl/           # ETL endpoints
│   │   │   └── weather/       # Weather data endpoints
│   │   └── page.tsx           # Main dashboard
│   ├── components/            # React components
│   │   ├── weather-chart.tsx
│   │   ├── etl-history.tsx
│   │   └── weather-data-table.tsx
│   └── lib/
│       ├── database.ts        # Database schema and setup
│       └── etl-pipeline.ts    # Core ETL logic
├── notebooks/
│   └── weather_etl_pipeline.ipynb  # Jupyter notebook
├── init-db.js                 # Database initialization
└── README.md
```

## 🛠️ Technology Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Node.js, better-sqlite3, Papaparse
- **Data Processing**: Custom ETL pipeline with validation and cleaning
- **Visualization**: Recharts, Matplotlib (in notebook)
- **Database**: SQLite with optimized indexes

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd weather-etl
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Initialize the database**
   ```bash
   node init-db.js
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open the application**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎯 Quick Start

### Running the ETL Pipeline

1. **Via Web Dashboard**: Click "Run ETL Pipeline" button on the main dashboard
2. **Via API**: 
   ```bash
   curl -X POST http://localhost:3000/api/etl \
     -H "Content-Type: application/json" \
     -d '{}'
   ```

### Using the Jupyter Notebook

1. Install Python dependencies:
   ```bash
   pip install pandas matplotlib seaborn jupyter
   ```

2. Start Jupyter:
   ```bash
   jupyter notebook notebooks/weather_etl_pipeline.ipynb
   ```

3. Run the cells step-by-step to see the ETL process in action

## 📊 Data Schema

### Weather Data Table
```sql
CREATE TABLE weather_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    station TEXT NOT NULL,
    temperature REAL,
    humidity REAL,
    precipitation REAL,
    wind_speed REAL,
    wind_direction INTEGER,
    pressure REAL,
    visibility REAL,
    weather_condition TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(date, station)
);
```

### ETL Runs Table
```sql
CREATE TABLE etl_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    run_id TEXT UNIQUE NOT NULL,
    status TEXT NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME,
    records_processed INTEGER DEFAULT 0,
    records_inserted INTEGER DEFAULT 0,
    records_updated INTEGER DEFAULT 0,
    errors TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🔧 ETL Pipeline Process

### 1. Extract
- Read CSV files using Papa Parse
- Handle different file formats and encodings
- Validate file structure and headers

### 2. Transform
- **Data Cleaning**: Remove duplicates, handle missing values
- **Validation**: Check numeric ranges (temperature: -100°F to 150°F, humidity: 0-100%, etc.)
- **Standardization**: Convert dates to ISO format, clean station names
- **Imputation**: Fill missing values using station-specific strategies

### 3. Load
- Insert or update records in SQLite database
- Track pipeline execution metrics
- Handle conflicts and errors gracefully

## 📈 API Endpoints

### ETL Operations
- `GET /api/etl` - Get ETL run history
- `POST /api/etl` - Run ETL pipeline

### Weather Data
- `GET /api/weather` - Get weather data with pagination and filtering
- `GET /api/weather/stats` - Get weather statistics

### Example API Response
```json
{
  "success": true,
  "data": {
    "run_id": "uuid-here",
    "status": "completed",
    "records_processed": 45,
    "records_inserted": 45,
    "records_updated": 0,
    "duration": 1234
  }
}
```

## 🎨 Dashboard Features

### Main Dashboard
- **Real-time Statistics**: Total records, stations, temperature averages
- **ETL Controls**: Run pipeline, view history, monitor status
- **Recent Activity**: Latest pipeline executions with metrics

### Analytics Tab
- **Temperature Trends**: Line charts showing temperature over time
- **Station Comparison**: Compare metrics across weather stations
- **Weather Patterns**: Distribution of weather conditions

### Data Browser
- **Search & Filter**: Find records by station, date, or condition
- **Pagination**: Navigate through large datasets
- **Export**: Download filtered data as CSV

### ETL History
- **Run Metrics**: Success rates, processing times, error tracking
- **Performance Analytics**: Throughput and efficiency metrics

## 🧪 Sample Data

The project includes sample weather data for three stations:
- **NYC-Central**: New York City weather station
- **BOS-Logan**: Boston Logan Airport station  
- **LAX-LAX**: Los Angeles International Airport station

Sample data includes:
- Temperature, humidity, precipitation
- Wind speed and direction
- Atmospheric pressure and visibility
- Weather conditions (Clear, Cloudy, Rain, etc.)

## 🔍 Data Quality Features

### Validation Rules
- Temperature: -100°F to 150°F
- Humidity: 0% to 100%
- Wind Speed: 0 to 200 mph
- Pressure: 800 to 1100 mb
- Visibility: 0 to 10 miles

### Missing Value Handling
- **Numeric fields**: Station-specific mean imputation
- **Precipitation**: Default to 0 (no rain)
- **Categorical fields**: Station-specific mode imputation

### Error Handling
- Comprehensive logging of all transformation steps
- Detailed error messages for debugging
- Graceful degradation for problematic records

## 📊 Performance Metrics

The pipeline tracks:
- **Processing Speed**: Records per second
- **Success Rate**: Percentage of successful runs
- **Data Quality**: Validation pass/fail rates
- **Database Performance**: Query execution times

## 🚀 Production Considerations

### Scalability
- Database indexes for optimal query performance
- Batch processing for large datasets
- Configurable memory limits

### Monitoring
- Real-time pipeline status tracking
- Error alerting and logging
- Performance metrics collection

### Security
- Input validation and sanitization
- SQL injection prevention
- Error message sanitization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Weather data inspired by NOAA and data.gov datasets
- Built with modern web technologies and best practices
- Designed for educational and production use

## 📞 Support

For questions or issues:
- Check the Jupyter notebook for detailed examples
- Review the API documentation
- Open an issue on GitHub

---

**Built with ❤️ for data engineering enthusiasts**