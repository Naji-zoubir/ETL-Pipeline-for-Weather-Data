import { NextRequest, NextResponse } from 'next/server';
import { WeatherETLPipeline } from '@/lib/etl-pipeline';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');
    const station = searchParams.get('station');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const pipeline = new WeatherETLPipeline();
    
    // For now, use the basic getWeatherData method
    // In a real implementation, you'd add filtering to the database query
    let data = pipeline.getWeatherData(limit, offset);
    
    // Apply basic filtering (this would be better done in the SQL query)
    if (station) {
      data = data.filter(record => record.station.toLowerCase().includes(station.toLowerCase()));
    }
    
    if (startDate) {
      data = data.filter(record => record.date >= startDate);
    }
    
    if (endDate) {
      data = data.filter(record => record.date <= endDate);
    }

    return NextResponse.json({
      success: true,
      data,
      pagination: {
        limit,
        offset,
        total: data.length
      }
    });
  } catch (error) {
    console.error('Error fetching weather data:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    );
  }
}