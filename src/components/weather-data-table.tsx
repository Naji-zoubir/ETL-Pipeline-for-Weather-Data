'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  Filter,
  Thermometer,
  Droplets,
  Wind,
  Gauge,
  Eye,
  Download
} from 'lucide-react';

interface WeatherData {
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
}

export function WeatherDataTable() {
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStation, setFilterStation] = useState('all');
  const [filterCondition, setFilterCondition] = useState('all');
  const pageSize = 20;

  const fetchWeatherData = async (page: number = 1) => {
    try {
      setLoading(true);
      const offset = (page - 1) * pageSize;
      const response = await fetch(`/api/weather?limit=${pageSize}&offset=${offset}`);
      const data = await response.json();
      if (data.success) {
        setWeatherData(data.data);
        setTotalRecords(data.pagination?.total || data.data.length);
      }
    } catch (error) {
      console.error('Error fetching weather data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherData(currentPage);
  }, [currentPage]);

  // Get unique stations and conditions for filters
  const stations = Array.from(new Set(weatherData.map(d => d.station)));
  const conditions = Array.from(new Set(weatherData.map(d => d.weather_condition).filter(Boolean)));

  // Filter data based on search and filters
  const filteredData = weatherData.filter(record => {
    const matchesSearch = searchTerm === '' || 
      record.station.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.weather_condition?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.date.includes(searchTerm);
    
    const matchesStation = filterStation === 'all' || record.station === filterStation;
    const matchesCondition = filterCondition === 'all' || record.weather_condition === filterCondition;
    
    return matchesSearch && matchesStation && matchesCondition;
  });

  const totalPages = Math.ceil(totalRecords / pageSize);

  const getConditionBadge = (condition?: string) => {
    if (!condition) return null;
    
    const colorMap: Record<string, string> = {
      'Clear': 'bg-yellow-100 text-yellow-800',
      'Sunny': 'bg-yellow-100 text-yellow-800',
      'Partly Cloudy': 'bg-gray-100 text-gray-800',
      'Cloudy': 'bg-gray-200 text-gray-800',
      'Light Rain': 'bg-blue-100 text-blue-800',
      'Rain': 'bg-blue-200 text-blue-800',
      'Light Snow': 'bg-cyan-100 text-cyan-800',
      'Snow': 'bg-cyan-200 text-cyan-800',
    };
    
    return (
      <Badge className={colorMap[condition] || 'bg-gray-100 text-gray-800'}>
        {condition}
      </Badge>
    );
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Station', 'Temperature (°F)', 'Humidity (%)', 'Precipitation (in)', 'Wind Speed (mph)', 'Wind Direction (°)', 'Pressure (mb)', 'Visibility (mi)', 'Condition'];
    const csvContent = [
      headers.join(','),
      ...filteredData.map(record => [
        record.date,
        record.station,
        record.temperature || '',
        record.humidity || '',
        record.precipitation || '',
        record.wind_speed || '',
        record.wind_direction || '',
        record.pressure || '',
        record.visibility || '',
        record.weather_condition || ''
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weather_data_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading && currentPage === 1) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading weather data...</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Weather Data Table</CardTitle>
          <CardDescription>
            Browse and search through processed weather measurements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by station, condition, or date..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            {/* Filters */}
            <div className="flex gap-2">
              <Select value={filterStation} onValueChange={setFilterStation}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Station" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stations</SelectItem>
                  {stations.map(station => (
                    <SelectItem key={station} value={station}>{station}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={filterCondition} onValueChange={setFilterCondition}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Conditions</SelectItem>
                  {conditions.map(condition => (
                    <SelectItem key={condition} value={condition || ''}>{condition}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                onClick={exportToCSV}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Station
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Temperature
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Humidity
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Precipitation
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Wind
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Pressure
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Condition
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      {loading ? 'Loading...' : 'No weather data found matching your criteria.'}
                    </td>
                  </tr>
                ) : (
                  filteredData.map((record, index) => (
                    <tr key={record.id || index} className="hover:bg-muted/25">
                      <td className="px-4 py-3 text-sm">
                        {new Date(record.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium">
                        {record.station}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {record.temperature !== undefined && record.temperature !== null ? (
                          <div className="flex items-center gap-1">
                            <Thermometer className="h-3 w-3 text-orange-500" />
                            {record.temperature.toFixed(1)}°F
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {record.humidity !== undefined && record.humidity !== null ? (
                          <div className="flex items-center gap-1">
                            <Droplets className="h-3 w-3 text-blue-500" />
                            {record.humidity.toFixed(1)}%
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {record.precipitation !== undefined && record.precipitation !== null ? (
                          `${record.precipitation.toFixed(2)}"`
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {record.wind_speed !== undefined && record.wind_speed !== null ? (
                          <div className="flex items-center gap-1">
                            <Wind className="h-3 w-3 text-gray-500" />
                            {record.wind_speed.toFixed(1)} mph
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {record.pressure !== undefined && record.pressure !== null ? (
                          <div className="flex items-center gap-1">
                            <Gauge className="h-3 w-3 text-purple-500" />
                            {record.pressure.toFixed(1)} mb
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {getConditionBadge(record.weather_condition)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalRecords)} of {totalRecords} records
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      )}
    </div>
  );
}