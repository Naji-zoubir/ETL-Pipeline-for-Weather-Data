const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'data', 'weather.db');

function initializeDatabase() {
  const db = new Database(dbPath);
  
  // Create weather_data table
  db.exec(`
    CREATE TABLE IF NOT EXISTS weather_data (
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
    )
  `);

  // Create etl_runs table to track pipeline executions
  db.exec(`
    CREATE TABLE IF NOT EXISTS etl_runs (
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
    )
  `);

  // Create indexes for better query performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_weather_date ON weather_data(date);
    CREATE INDEX IF NOT EXISTS idx_weather_station ON weather_data(station);
    CREATE INDEX IF NOT EXISTS idx_weather_date_station ON weather_data(date, station);
    CREATE INDEX IF NOT EXISTS idx_etl_runs_run_id ON etl_runs(run_id);
  `);

  console.log('Database initialized successfully!');
  return db;
}

// Initialize the database
const db = initializeDatabase();

// Close the connection
db.close();