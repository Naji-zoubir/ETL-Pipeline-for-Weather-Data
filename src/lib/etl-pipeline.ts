import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import { getDatabase, WeatherData, ETLRun } from './database';
import { v4 as uuidv4 } from 'uuid';

export interface ETLResult {
  run_id: string;
  status: 'completed' | 'failed';
  records_processed: number;
  records_inserted: number;
  records_updated: number;
  errors?: string;
  duration: number;
}

export interface RawWeatherRecord {
  Date: string;
  Station: string;
  Temperature: string;
  Humidity: string;
  Precipitation: string;
  Wind_Speed: string;
  Wind_Direction: string;
  Pressure: string;
  Visibility: string;
  Weather_Condition: string;
}

export class WeatherETLPipeline {
  private db: any;
  private runId: string;

  constructor() {
    this.db = getDatabase();
    this.runId = uuidv4();
  }

  /**
   * Extract: Read CSV file and parse data
   */
  private async extract(filePath: string): Promise<RawWeatherRecord[]> {
    return new Promise((resolve, reject) => {
      const fileContent = fs.readFileSync(filePath, 'utf8');
      
      Papa.parse(fileContent, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          resolve(results.data as RawWeatherRecord[]);
        },
        error: (error) => {
          reject(new Error(`CSV parsing error: ${error.message}`));
        }
      });
    });
  }

  /**
   * Transform: Clean and standardize data
   */
  private transform(rawData: RawWeatherRecord[]): WeatherData[] {
    const transformedData: WeatherData[] = [];
    let errors: string[] = [];

    for (const record of rawData) {
      try {
        // Validate required fields
        if (!record.Date || !record.Station) {
          errors.push(`Missing required fields for record: ${JSON.stringify(record)}`);
          continue;
        }

        // Parse and validate date
        const date = this.standardizeDate(record.Date);
        if (!date) {
          errors.push(`Invalid date format: ${record.Date}`);
          continue;
        }

        // Clean and transform numeric fields
        const temperature = this.parseNumeric(record.Temperature);
        const humidity = this.parseNumeric(record.Humidity);
        const precipitation = this.parseNumeric(record.Precipitation);
        const windSpeed = this.parseNumeric(record.Wind_Speed);
        const windDirection = this.parseNumeric(record.Wind_Direction);
        const pressure = this.parseNumeric(record.Pressure);
        const visibility = this.parseNumeric(record.Visibility);

        // Validate ranges
        if (temperature !== null && (temperature < -100 || temperature > 150)) {
          errors.push(`Temperature out of range: ${temperature} for ${date}`);
          continue;
        }

        if (humidity !== null && (humidity < 0 || humidity > 100)) {
          errors.push(`Humidity out of range: ${humidity} for ${date}`);
          continue;
        }

        const weatherData: WeatherData = {
          date,
          station: record.Station.trim(),
          temperature,
          humidity,
          precipitation,
          wind_speed: windSpeed,
          wind_direction: windDirection,
          pressure,
          visibility,
          weather_condition: record.Weather_Condition?.trim() || null
        };

        transformedData.push(weatherData);
      } catch (error) {
        errors.push(`Error processing record: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    if (errors.length > 0) {
      console.warn(`Transformation warnings: ${errors.length} errors encountered`);
      errors.forEach(error => console.warn(`  - ${error}`));
    }

    return transformedData;
  }

  /**
   * Standardize date format
   */
  private standardizeDate(dateStr: string): string | null {
    if (!dateStr) return null;
    
    // Handle YYYY-MM-DD format
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      return null;
    }
    
    return date.toISOString().split('T')[0]; // Return YYYY-MM-DD
  }

  /**
   * Parse numeric values with error handling
   */
  private parseNumeric(value: string): number | null {
    if (!value || value.trim() === '') {
      return null;
    }
    
    const parsed = parseFloat(value);
    return isNaN(parsed) ? null : parsed;
  }

  /**
   * Load: Insert transformed data into database
   */
  private async load(data: WeatherData[]): Promise<{ inserted: number; updated: number }> {
    const insertStmt = this.db.prepare(`
      INSERT OR REPLACE INTO weather_data (
        date, station, temperature, humidity, precipitation, 
        wind_speed, wind_direction, pressure, visibility, weather_condition
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const transaction = this.db.transaction(() => {
      let inserted = 0;
      let updated = 0;

      for (const record of data) {
        try {
          // Check if record exists
          const existing = this.db.prepare(`
            SELECT id FROM weather_data WHERE date = ? AND station = ?
          `).get(record.date, record.station);

          if (existing) {
            updated++;
          } else {
            inserted++;
          }

          insertStmt.run(
            record.date,
            record.station,
            record.temperature,
            record.humidity,
            record.precipitation,
            record.wind_speed,
            record.wind_direction,
            record.pressure,
            record.visibility,
            record.weather_condition
          );
        } catch (error) {
          throw new Error(`Error inserting record for ${record.date} at ${record.station}: ${error}`);
        }
      }

      return { inserted, updated };
    });

    return transaction();
  }

  /**
   * Update ETL run status
   */
  private updateRunStatus(status: ETLRun['status'], endTime?: Date, errors?: string, stats?: { inserted: number; updated: number; processed: number }) {
    const updateStmt = this.db.prepare(`
      UPDATE etl_runs 
      SET status = ?, end_time = ?, errors = ?, 
          records_processed = ?, records_inserted = ?, records_updated = ?
      WHERE run_id = ?
    `);

    updateStmt.run(
      status,
      endTime?.toISOString() || null,
      errors || null,
      stats?.processed || 0,
      stats?.inserted || 0,
      stats?.updated || 0,
      this.runId
    );
  }

  /**
   * Run the complete ETL pipeline
   */
  async run(csvFilePath?: string): Promise<ETLResult> {
    const startTime = new Date();
    const filePath = csvFilePath || path.join(process.cwd(), 'data', 'raw', 'weather_data_sample.csv');

    // Initialize run tracking
    this.db.prepare(`
      INSERT INTO etl_runs (run_id, status, start_time)
      VALUES (?, ?, ?)
    `).run(this.runId, 'running', startTime.toISOString());

    try {
      console.log(`Starting ETL pipeline with run ID: ${this.runId}`);
      console.log(`Extracting data from: ${filePath}`);

      // Extract
      const rawData = await this.extract(filePath);
      console.log(`Extracted ${rawData.length} raw records`);

      // Transform
      const transformedData = this.transform(rawData);
      console.log(`Transformed ${transformedData.length} valid records`);

      // Load
      const loadStats = await this.load(transformedData);
      console.log(`Loaded data: ${loadStats.inserted} inserted, ${loadStats.updated} updated`);

      const endTime = new Date();
      const duration = endTime.getTime() - startTime.getTime();

      // Update run status
      this.updateRunStatus('completed', endTime, undefined, {
        processed: transformedData.length,
        inserted: loadStats.inserted,
        updated: loadStats.updated
      });

      return {
        run_id: this.runId,
        status: 'completed',
        records_processed: transformedData.length,
        records_inserted: loadStats.inserted,
        records_updated: loadStats.updated,
        duration
      };

    } catch (error) {
      const endTime = new Date();
      const duration = endTime.getTime() - startTime.getTime();
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      console.error(`ETL pipeline failed: ${errorMessage}`);

      // Update run status with error
      this.updateRunStatus('failed', endTime, errorMessage);

      return {
        run_id: this.runId,
        status: 'failed',
        records_processed: 0,
        records_inserted: 0,
        records_updated: 0,
        errors: errorMessage,
        duration
      };
    }
  }

  /**
   * Get ETL run history
   */
  getRunHistory(): ETLRun[] {
    return this.db.prepare(`
      SELECT * FROM etl_runs 
      ORDER BY created_at DESC 
      LIMIT 50
    `).all();
  }

  /**
   * Get weather data from database
   */
  getWeatherData(limit: number = 100, offset: number = 0): WeatherData[] {
    return this.db.prepare(`
      SELECT * FROM weather_data 
      ORDER BY date DESC, station 
      LIMIT ? OFFSET ?
    `).all(limit, offset);
  }

  /**
   * Get weather statistics
   */
  getWeatherStats(): any {
    const stats = this.db.prepare(`
      SELECT 
        COUNT(*) as total_records,
        COUNT(DISTINCT station) as unique_stations,
        COUNT(DISTINCT date) as unique_dates,
        MIN(temperature) as min_temp,
        MAX(temperature) as max_temp,
        AVG(temperature) as avg_temp,
        MIN(date) as earliest_date,
        MAX(date) as latest_date
      FROM weather_data
      WHERE temperature IS NOT NULL
    `).get();

    return stats;
  }
}