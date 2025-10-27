'use client';

import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Thermometer, Droplets, Wind, Gauge } from 'lucide-react';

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

export function WeatherChart() {
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [selectedStation, setSelectedStation] = useState<string>('all');
  const [selectedMetric, setSelectedMetric] = useState<string>('temperature');
  const [loading, setLoading] = useState(true);

  const fetchWeatherData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/weather?limit=1000');
      const data = await response.json();
      if (data.success) {
        setWeatherData(data.data);
      }
    } catch (error) {
      console.error('Error fetching weather data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherData();
  }, []);

  // Get unique stations for filter
  const stations = Array.from(new Set(weatherData.map(d => d.station)));

  // Filter data based on selected station
  const filteredData = selectedStation === 'all' 
    ? weatherData 
    : weatherData.filter(d => d.station === selectedStation);

  // Aggregate data by date for chart
  const chartData = filteredData.reduce((acc: any[], record) => {
    const existingDate = acc.find(item => item.date === record.date);
    
    if (existingDate) {
      // Average the values for multiple stations on the same date
      if (record.temperature !== undefined && record.temperature !== null) {
        existingDate.temperature = (existingDate.temperature || 0) + record.temperature;
        existingDate.tempCount = (existingDate.tempCount || 0) + 1;
      }
      if (record.humidity !== undefined && record.humidity !== null) {
        existingDate.humidity = (existingDate.humidity || 0) + record.humidity;
        existingDate.humidityCount = (existingDate.humidityCount || 0) + 1;
      }
      if (record.precipitation !== undefined && record.precipitation !== null) {
        existingDate.precipitation = (existingDate.precipitation || 0) + record.precipitation;
        existingDate.precipCount = (existingDate.precipCount || 0) + 1;
      }
      if (record.wind_speed !== undefined && record.wind_speed !== null) {
        existingDate.wind_speed = (existingDate.wind_speed || 0) + record.wind_speed;
        existingDate.windCount = (existingDate.windCount || 0) + 1;
      }
    } else {
      acc.push({
        date: record.date,
        temperature: record.temperature !== undefined && record.temperature !== null ? record.temperature : null,
        tempCount: record.temperature !== undefined && record.temperature !== null ? 1 : 0,
        humidity: record.humidity !== undefined && record.humidity !== null ? record.humidity : null,
        humidityCount: record.humidity !== undefined && record.humidity !== null ? 1 : 0,
        precipitation: record.precipitation !== undefined && record.precipitation !== null ? record.precipitation : null,
        precipCount: record.precipitation !== undefined && record.precipitation !== null ? 1 : 0,
        wind_speed: record.wind_speed !== undefined && record.wind_speed !== null ? record.wind_speed : null,
        windCount: record.wind_speed !== undefined && record.wind_speed !== null ? 1 : 0,
      });
    }
    
    return acc;
  }, []).map((item: any) => {
    // Calculate averages
    return {
      date: item.date,
      temperature: item.tempCount > 0 ? item.temperature / item.tempCount : null,
      humidity: item.humidityCount > 0 ? item.humidity / item.humidityCount : null,
      precipitation: item.precipCount > 0 ? item.precipitation / item.precipCount : null,
      wind_speed: item.windCount > 0 ? item.wind_speed / item.windCount : null,
    };
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const metricConfig = {
    temperature: { 
      label: 'Temperature (°F)', 
      color: '#ef4444', 
      icon: Thermometer,
      format: (value: number) => `${value.toFixed(1)}°F`
    },
    humidity: { 
      label: 'Humidity (%)', 
      color: '#3b82f6', 
      icon: Droplets,
      format: (value: number) => `${value.toFixed(1)}%`
    },
    precipitation: { 
      label: 'Precipitation (in)', 
      color: '#06b6d4', 
      icon: Droplets,
      format: (value: number) => `${value.toFixed(2)}"`
    },
    wind_speed: { 
      label: 'Wind Speed (mph)', 
      color: '#10b981', 
      icon: Wind,
      format: (value: number) => `${value.toFixed(1)} mph`
    }
  };

  const currentMetric = metricConfig[selectedMetric as keyof typeof metricConfig];
  const MetricIcon = currentMetric.icon;

  if (loading) {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Loading weather data...</CardTitle>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MetricIcon className="h-5 w-5" />
            Weather Analytics
          </CardTitle>
          <CardDescription>
            Visualize weather trends and patterns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Station</label>
              <Select value={selectedStation} onValueChange={setSelectedStation}>
                <SelectTrigger>
                  <SelectValue placeholder="Select station" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stations</SelectItem>
                  {stations.map(station => (
                    <SelectItem key={station} value={station}>{station}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Metric</label>
              <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                <SelectTrigger>
                  <SelectValue placeholder="Select metric" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(metricConfig).map(([key, config]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        <config.icon className="h-4 w-4" />
                        {config.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Line Chart */}
      <Card>
        <CardHeader>
          <CardTitle>{currentMetric.label} Over Time</CardTitle>
          <CardDescription>
            {selectedStation === 'all' ? 'All stations' : selectedStation} • {chartData.length} data points
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip 
                  formatter={(value: number) => [currentMetric.format(value), currentMetric.label]}
                  labelFormatter={(label) => `Date: ${label}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey={selectedMetric}
                  stroke={currentMetric.color}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  connectNulls={false}
                  name={currentMetric.label}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        {['temperature', 'humidity', 'precipitation', 'wind_speed'].map((metric) => {
          const config = metricConfig[metric as keyof typeof metricConfig];
          const values = chartData.map(d => d[metric as keyof typeof chartData]).filter(v => v !== null && v !== undefined) as number[];
          
          if (values.length === 0) return null;
          
          const min = Math.min(...values);
          const max = Math.max(...values);
          const avg = values.reduce((a, b) => a + b, 0) / values.length;
          
          return (
            <Card key={metric}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{config.label}</CardTitle>
                <config.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <div className="text-lg font-bold">{config.format(avg)}</div>
                  <div className="text-xs text-muted-foreground">
                    Min: {config.format(min)} • Max: {config.format(max)}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}