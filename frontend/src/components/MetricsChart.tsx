import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { MetricsChartProps, ChartDataPoint } from '../types';

const MetricsChart: React.FC<MetricsChartProps> = ({ metrics, type, title, color }) => {
    const data: ChartDataPoint[] = useMemo(() => {
        if (type === 'cpu') {
            return metrics
                .filter(m => m.cpu_usage !== null)
                .map(m => ({ 
                    time: new Date(m.created_at).toLocaleTimeString(), 
                    value: m.cpu_usage as number 
                }));
        } else if (type === 'ram') {
            return metrics
                .filter(m => m.ram_total !== null && m.ram_used !== null)
                .map(m => ({ 
                    time: new Date(m.created_at).toLocaleTimeString(), 
                    value: ((m.ram_used as number) / (m.ram_total as number)) * 100 
                }));
        } else if (type === 'disk') {
            return metrics
                .filter(m => m.disk_total !== null && m.disk_used !== null)
                .map(m => ({ 
                    time: new Date(m.created_at).toLocaleTimeString(), 
                    value: ((m.disk_used as number) / (m.disk_total as number)) * 100 
                }));
        }
        return [];
    }, [metrics, type]);

    const getCurrentValue = (): number => {
        if (data.length === 0) return 0;
        return data[data.length - 1].value;
    };

    const getAverageValue = (): number => {
        if (data.length === 0) return 0;
        const sum = data.reduce((acc, curr) => acc + curr.value, 0);
        return sum / data.length;
    };

    if (data.length === 0) {
        return (
            <div style={{ 
                marginBottom: '30px', 
                background: 'white', 
                padding: '40px', 
                borderRadius: '10px', 
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                textAlign: 'center',
                color: '#999'
            }}>
                📊 Aucune donnée disponible pour {title.toLowerCase()}
            </div>
        );
    }

    return (
        <div style={{ 
            marginBottom: '30px', 
            background: 'white', 
            padding: '20px', 
            borderRadius: '10px', 
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)' 
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h4 style={{ margin: 0 }}>{title}</h4>
                <div style={{ display: 'flex', gap: '15px', fontSize: '12px' }}>
                    <span>📈 Actuel: <strong style={{ color }}>{getCurrentValue().toFixed(1)}%</strong></span>
                    <span>📊 Moyenne: <strong>{getAverageValue().toFixed(1)}%</strong></span>
                </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis 
                        dataKey="time" 
                        interval="preserveStartEnd" 
                        tick={{ fontSize: 11 }}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                    />
                    <YAxis 
                        domain={[0, 100]} 
                        tick={{ fontSize: 11 }}
                        label={{ value: 'Pourcentage (%)', angle: -90, position: 'insideLeft', style: { fontSize: 11 } }}
                    />
                    <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
                        formatter={(value) => {
                            const numericValue = typeof value === 'number' ? value : Number(value || 0);
                            return [`${numericValue.toFixed(1)}%`, title];
                        }}
                    />
                    <Line 
                        type="monotone" 
                        dataKey="value" 
                        stroke={color} 
                        strokeWidth={2} 
                        dot={false}
                        activeDot={{ r: 6, fill: color }}
                    />
                </LineChart>
            </ResponsiveContainer>
            <div style={{ 
                marginTop: '10px', 
                fontSize: '11px', 
                color: '#999', 
                textAlign: 'center',
                borderTop: '1px solid #eee',
                paddingTop: '10px'
            }}>
                Dernières 30 mesures • Mise à jour toutes les 30 secondes
            </div>
        </div>
    );
};

export default MetricsChart;
