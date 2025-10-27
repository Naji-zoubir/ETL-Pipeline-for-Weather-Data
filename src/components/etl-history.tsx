'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  RefreshCw,
  Calendar,
  Database,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';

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

export function ETLHistory() {
  const [etlHistory, setEtlHistory] = useState<ETLRun[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchETLHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/etl');
      const data = await response.json();
      if (data.success) {
        setEtlHistory(data.data);
      }
    } catch (error) {
      console.error('Error fetching ETL history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchETLHistory();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'running':
        return <Clock className="h-5 w-5 text-blue-500 animate-spin" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      'completed': 'default',
      'failed': 'destructive',
      'running': 'secondary'
    };
    
    return (
      <Badge variant={variants[status] || 'outline'} className="flex items-center gap-1 w-fit">
        {getStatusIcon(status)}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const calculateDuration = (startTime: string, endTime?: string) => {
    const start = new Date(startTime);
    const end = endTime ? new Date(endTime) : new Date();
    const duration = (end.getTime() - start.getTime()) / 1000;
    
    if (duration < 60) {
      return `${duration.toFixed(1)}s`;
    } else if (duration < 3600) {
      return `${(duration / 60).toFixed(1)}m`;
    } else {
      return `${(duration / 3600).toFixed(1)}h`;
    }
  };

  const getSuccessRate = () => {
    if (etlHistory.length === 0) return 0;
    const completed = etlHistory.filter(run => run.status === 'completed').length;
    return (completed / etlHistory.length) * 100;
  };

  const getTotalRecordsProcessed = () => {
    return etlHistory.reduce((total, run) => total + (run.records_processed || 0), 0);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading ETL History...</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Runs</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{etlHistory.length}</div>
            <p className="text-xs text-muted-foreground">
              Pipeline executions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getSuccessRate().toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              {etlHistory.filter(r => r.status === 'completed').length} successful
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Records Processed</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTotalRecordsProcessed().toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Total records processed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed Runs</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{etlHistory.filter(r => r.status === 'failed').length}</div>
            <p className="text-xs text-muted-foreground">
              Pipeline failures
            </p>
          </CardContent>
        </Card>
      </div>

      {/* History Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>ETL Run History</CardTitle>
              <CardDescription>
                Complete history of pipeline executions with detailed metrics
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchETLHistory}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {etlHistory.length === 0 ? (
            <div className="text-center py-8">
              <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No ETL runs yet</h3>
              <p className="text-muted-foreground mb-4">
                Run the ETL pipeline to see execution history here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {etlHistory.map((run) => (
                <div key={run.run_id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getStatusBadge(run.status)}
                      <div>
                        <p className="font-medium">Run ID: {run.run_id}</p>
                        <p className="text-sm text-muted-foreground">
                          Started: {new Date(run.start_time).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {calculateDuration(run.start_time, run.end_time)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {run.end_time 
                          ? `Ended: ${new Date(run.end_time).toLocaleString()}`
                          : 'Still running...'
                        }
                      </p>
                    </div>
                  </div>

                  {/* Metrics */}
                  {(run.records_processed !== undefined || run.records_inserted !== undefined || run.records_updated !== undefined) && (
                    <div className="grid grid-cols-3 gap-4 pt-2 border-t">
                      <div className="text-center">
                        <p className="text-sm font-medium">{run.records_processed || 0}</p>
                        <p className="text-xs text-muted-foreground">Processed</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium">{run.records_inserted || 0}</p>
                        <p className="text-xs text-muted-foreground">Inserted</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium">{run.records_updated || 0}</p>
                        <p className="text-xs text-muted-foreground">Updated</p>
                      </div>
                    </div>
                  )}

                  {/* Error Message */}
                  {run.errors && (
                    <div className="bg-red-50 border border-red-200 rounded p-3">
                      <p className="text-sm text-red-800">
                        <strong>Error:</strong> {run.errors}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}