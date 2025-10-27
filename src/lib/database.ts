import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'weather.db');

export function initializeDatabase() {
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

  return db;
}

export function getDatabase() {
  return new Database(dbPath);
}

export type WeatherData = {
  id?: number;
  date: string;
  station: string;
  temperature?: number;
  humidity?: number;
  precipitation?: number;
  wind_speed?: number;
  wind_direction?: number;
  pressure?: number;
  visibility?: number;
  weather_condition?: string;
  created_at?: string;
};

export type ETLRun = {
  id?: number;
  run_id: string;
  status: 'running' | 'completed' | 'failed';
  start_time: string;
  end_time?: string;
  records_processed?: number;
  records_inserted?: number;
  records_updated?: number;
  errors?: string;
  created_at?: string;
};