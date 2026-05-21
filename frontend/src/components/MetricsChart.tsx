import React, { useMemo } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ActivityIcon } from './Icons';
import type { MetricsChartProps, ChartDataPoint } from '../types';

const MetricsChart: React.FC<MetricsChartProps> = ({ metrics, type, title, color }) => {
    const data: ChartDataPoint[] = useMemo(() => {
        if (type === 'cpu') {
            return metrics
                .filter((metric) => metric.cpu_usage !== null)
                .map((metric) => ({
                    time: new Date(metric.created_at).toLocaleTimeString(),
                    value: metric.cpu_usage as number
                }));
        }

        if (type === 'ram') {
            return metrics
                .filter((metric) => metric.ram_total !== null && metric.ram_used !== null)
                .map((metric) => ({
                    time: new Date(metric.created_at).toLocaleTimeString(),
                    value: ((metric.ram_used as number) / (metric.ram_total as number)) * 100
                }));
        }

        return metrics
            .filter((metric) => metric.disk_total !== null && metric.disk_used !== null)
            .map((metric) => ({
                time: new Date(metric.created_at).toLocaleTimeString(),
                value: ((metric.disk_used as number) / (metric.disk_total as number)) * 100
            }));
    }, [metrics, type]);

    const currentValue = data.length === 0 ? 0 : data[data.length - 1].value;
    const averageValue = data.length === 0 ? 0 : data.reduce((sum, item) => sum + item.value, 0) / data.length;

    if (data.length === 0) {
        return (
            <div className="chart-card chart-card--empty">
                <ActivityIcon className="empty-state__icon" />
                <p>Aucune donnée disponible pour {title.toLowerCase()}</p>
            </div>
        );
    }

    return (
        <div className="chart-card">
            <div className="chart-card__header">
                <div>
                    <p className="app-eyebrow">Telemetry</p>
                    <h4>{title}</h4>
                </div>
                <div className="chart-card__stats">
                    <span>Actuel <strong style={{ color }}>{currentValue.toFixed(1)}%</strong></span>
                    <span>Moyenne <strong>{averageValue.toFixed(1)}%</strong></span>
                </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.16)" />
                    <XAxis dataKey="time" interval="preserveStartEnd" tick={{ fontSize: 11, fill: '#8ba3bf' }} angle={-45} textAnchor="end" height={60} />
                    <YAxis
                        domain={[0, 100]}
                        tick={{ fontSize: 11, fill: '#8ba3bf' }}
                        label={{ value: 'Pourcentage (%)', angle: -90, position: 'insideLeft', style: { fontSize: 11, fill: '#8ba3bf' } }}
                    />
                    <Tooltip
                        contentStyle={{ borderRadius: '14px', border: '1px solid rgba(90,117,149,0.28)', background: '#101926', boxShadow: '0 18px 48px rgba(3, 8, 18, 0.55)' }}
                        formatter={(value) => {
                            const numericValue = typeof value === 'number' ? value : Number(value || 0);
                            return [`${numericValue.toFixed(1)}%`, title];
                        }}
                    />
                    <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} activeDot={{ r: 6, fill: color }} />
                </LineChart>
            </ResponsiveContainer>
            <div className="chart-card__footer">
                Dernières 30 mesures · rafraîchissement toutes les 30 secondes
            </div>
        </div>
    );
};

export default MetricsChart;
