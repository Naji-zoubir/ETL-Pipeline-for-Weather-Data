import { NextRequest, NextResponse } from 'next/server';
import { WeatherETLPipeline } from '@/lib/etl-pipeline';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { csvFilePath } = body;

    const pipeline = new WeatherETLPipeline();
    const result = await pipeline.run(csvFilePath);

    return NextResponse.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('ETL execution error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const pipeline = new WeatherETLPipeline();
    const runHistory = pipeline.getRunHistory();

    return NextResponse.json({
      success: true,
      data: runHistory
    });
  } catch (error) {
    console.error('Error fetching ETL history:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    );
  }
}