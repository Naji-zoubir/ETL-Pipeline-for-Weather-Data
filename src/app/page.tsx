'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Play, 
  RefreshCw, 
  Database, 
  TrendingUp, 
  Calendar,
  Thermometer,
  Droplets,
  Wind,
  Gauge,
  Eye,
  Cloud,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { WeatherChart } from '@/components/weather-chart';
import { ETLHistory } from '@/components/etl-history';
import { WeatherDataTable } from '@/components/weather-data-table';

interface ETLRun {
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
}

interface WeatherStats {
  total_records: number;
  unique_stations: number;
  unique_dates: number;
  min_temp: number;
  max_temp: number;
  avg_temp: number;
  earliest_date: string;
  latest_date: string;
}

export default function Home() {
  const [isRunningETL, setIsRunningETL] = useState(false);
  const [etlHistory, setEtlHistory] = useState<ETLRun[]>([]);
  const [weatherStats, setWeatherStats] = useState<WeatherStats | null>(null);
  const [lastETLResult, setLastETLResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  const fetchETLHistory = async () => {
    try {
      const response = await fetch('/api/etl');
      const data = await response.json();
      if (data.success) {
        setEtlHistory(data.data);
      }
    } catch (error) {
      console.error('Error fetching ETL history:', error);
    }
  };

  const fetchWeatherStats = async () => {
    try {
      const response = await fetch('/api/weather/stats');
      const data = await response.json();
      if (data.success) {
        setWeatherStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching weather stats:', error);
    }
  };

  const runETLPipeline = async () => {
    setIsRunningETL(true);
    try {
      const response = await fetch('/api/etl', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      const result = await response.json();
      setLastETLResult(result);
      
      if (result.success) {
        // Refresh data after successful ETL
        setTimeout(() => {
          fetchETLHistory();
          fetchWeatherStats();
        }, 1000);
      }
    } catch (error) {
      console.error('Error running ETL pipeline:', error);
      setLastETLResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      });
    } finally {
      setIsRunningETL(false);
    }
  };

  useEffect(() => {
    fetchETLHistory();
    fetchWeatherStats();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'running':
        return <Clock className="h-4 w-4 text-blue-500 animate-spin" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      'completed': 'default',
      'failed': 'destructive',
      'running': 'secondary'
    };
    
    return (
      <Badge variant={variants[status] || 'outline'} className="flex items-center gap-1">
        {getStatusIcon(status)}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Weather ETL Pipeline</h1>
            <p className="text-muted-foreground">
              Extract, Transform, and Load weather data with real-time monitoring
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={runETLPipeline}
              disabled={isRunningETL}
              className="flex items-center gap-2"
            >
              {isRunningETL ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Running ETL...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Run ETL Pipeline
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                fetchETLHistory();
                fetchWeatherStats();
              }}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Last ETL Result Alert */}
        {lastETLResult && (
          <Card className={lastETLResult.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                {lastETLResult.success ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
                <div>
                  <p className="font-medium">
                    ETL Pipeline {lastETLResult.success ? 'Completed' : 'Failed'}
                  </p>
                  {lastETLResult.success ? (
                    <p className="text-sm text-muted-foreground">
                      Processed {lastETLResult.data.records_processed} records, 
                      Inserted {lastETLResult.data.records_inserted}, 
                      Updated {lastETLResult.data.records_updated} 
                      ({(lastETLResult.data.duration / 1000).toFixed(2)}s)
                    </p>
                  ) : (
                    <p className="text-sm text-red-600">{lastETLResult.error}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="charts">Analytics</TabsTrigger>
            <TabsTrigger value="data">Data</TabsTrigger>
            <TabsTrigger value="history">ETL History</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-4">
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Records</CardTitle>
                  <Database className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {weatherStats?.total_records.toLocaleString() || '0'}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Weather measurements
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Weather Stations</CardTitle>
                  <Cloud className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {weatherStats?.unique_stations || '0'}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Active monitoring stations
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Temperature</CardTitle>
                  <Thermometer className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {weatherStats?.avg_temp ? `${weatherStats.avg_temp.toFixed(1)}°F` : 'N/A'}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Range: {weatherStats?.min_temp?.toFixed(1)}°F - {weatherStats?.max_temp?.toFixed(1)}°F
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Date Range</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-lg font-bold">
                    {weatherStats?.unique_dates || '0'} days
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {weatherStats?.earliest_date && weatherStats?.latest_date 
                      ? `${weatherStats.earliest_date} to ${weatherStats.latest_date}`
                      : 'No data'
                    }
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent ETL Runs */}
            <Card>
              <CardHeader>
                <CardTitle>Recent ETL Runs</CardTitle>
                <CardDescription>
                  Latest pipeline executions and their status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {etlHistory.slice(0, 5).map((run) => (
                    <div key={run.run_id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        {getStatusBadge(run.status)}
                        <div>
                          <p className="font-medium text-sm">Run ID: {run.run_id.substring(0, 8)}...</p>
                          <p className="text-xs text-muted-foreground">
                            Started: {new Date(run.start_time).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {run.records_processed || 0} records
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {run.end_time 
                            ? `${((new Date(run.end_time).getTime() - new Date(run.start_time).getTime()) / 1000).toFixed(1)}s`
                            : 'Running...'
                          }
                        </p>
                      </div>
                    </div>
                  ))}
                  {etlHistory.length === 0 && (
                    <p className="text-center text-muted-foreground py-4">
                      No ETL runs yet. Click "Run ETL Pipeline" to get started.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="charts" className="space-y-4">
            <WeatherChart />
          </TabsContent>

          <TabsContent value="data" className="space-y-4">
            <WeatherDataTable />
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <ETLHistory />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}