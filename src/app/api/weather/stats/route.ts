import { NextResponse } from 'next/server';
import { WeatherETLPipeline } from '@/lib/etl-pipeline';

export async function GET() {
  try {
    const pipeline = new WeatherETLPipeline();
    const stats = pipeline.getWeatherStats();

    return NextResponse.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching weather statistics:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    );
  }
}