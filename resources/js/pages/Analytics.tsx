import React, { useEffect, useState } from 'react';
import { Card, Typography, Row, Col, Statistic, Space, Spin, Progress, Tag, List } from 'antd';
import {
    BarChartOutlined, BankOutlined, SafetyCertificateOutlined,
    ExclamationCircleOutlined, FileProtectOutlined, LineChartOutlined,
} from '@ant-design/icons';
import { dashboardApi, aiApi } from '@/services/api';
import { colors } from '@/theme/themeConfig';

const { Title, Text } = Typography;

const tierColors: Record<string, string> = { critical: colors.error, high: colors.warning, medium: colors.accent, low: colors.secondary };

const Analytics: React.FC = () => {
    const [data, setData] = useState<any>(null);
    const [analytics, setAnalytics] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            dashboardApi.getStats(),
            aiApi.portfolioAnalytics().catch(() => ({ data: null })),
        ]).then(([dashRes, aiRes]) => {
            setData(dashRes.data);
            setAnalytics(aiRes.data);
        }).catch(console.error)
        .finally(() => setLoading(false));
    }, []);

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}><Spin size="large" /></div>;
    if (!data) return null;

    const s = data.summary;
    const dist = analytics?.distribution || {};

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
                <Col>
                    <Title level={4} style={{ margin: 0 }}>Analytics & Reporting</Title>
                    <Text style={{ color: colors.textSecondary }}>Executive dashboards, heatmaps, and portfolio risk views</Text>
                </Col>
            </Row>

            {/* KPI Row */}
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                {[
                    { title: 'Total Vendors', value: s.total_vendors, icon: <BankOutlined />, color: colors.primary },
                    { title: 'Average Risk Score', value: s.avg_risk_score, icon: <SafetyCertificateOutlined />, color: s.avg_risk_score > 65 ? colors.error : s.avg_risk_score > 40 ? colors.warning : colors.secondary, precision: 1 },
                    { title: 'Open Issues', value: s.open_issues, icon: <ExclamationCircleOutlined />, color: colors.warning },
                    { title: 'Active Contracts', value: s.active_contracts, icon: <FileProtectOutlined />, color: colors.info },
                ].map((card, i) => (
                    <Col xs={24} sm={12} lg={6} key={i}>
                        <Card><Statistic title={card.title} value={card.value} precision={card.precision} prefix={card.icon} valueStyle={{ color: card.color }} /></Card>
                    </Col>
                ))}
            </Row>

            {/* Risk Distribution */}
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                <Col xs={24} lg={12}>
                    <Card title={<Space><SafetyCertificateOutlined />Risk Tier Distribution</Space>}>
                        {data.vendors_by_tier.map((item: any) => {
                            const pct = s.total_vendors ? Math.round((item.count / s.total_vendors) * 100) : 0;
                            return (
                                <div key={item.tier} style={{ display: 'flex', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <div style={{ width: 80 }}><Tag color={item.tier === 'Critical' ? 'red' : item.tier === 'High' ? 'orange' : item.tier === 'Medium' ? 'gold' : 'green'}>{item.tier}</Tag></div>
                                    <div style={{ flex: 1, margin: '0 12px' }}><Progress percent={pct} strokeColor={item.color} showInfo={false} /></div>
                                    <Text strong style={{ width: 60, textAlign: 'right', fontFamily: "'Roboto Mono', monospace" }}>{item.count} ({pct}%)</Text>
                                </div>
                            );
                        })}
                    </Card>
                </Col>
                <Col xs={24} lg={12}>
                    <Card title={<Space><LineChartOutlined />Risk Score Trend</Space>}>
                        {analytics?.trend?.length > 0 ? (
                            <div style={{ padding: '10px 0' }}>
                                {analytics.trend.map((t: any, i: number) => {
                                    const barWidth = Math.max(5, (t.avg_score / 100) * 100);
                                    const barColor = t.avg_score >= 65 ? colors.error : t.avg_score >= 40 ? colors.warning : colors.secondary;
                                    return (
                                        <div key={i} style={{ display: 'flex', alignItems: 'center', padding: '6px 0' }}>
                                            <Text style={{ width: 80, fontSize: 12 }}>{t.period}</Text>
                                            <div style={{ flex: 1, margin: '0 12px' }}>
                                                <div style={{ height: 20, background: `${barColor}20`, borderRadius: 4, position: 'relative' }}>
                                                    <div style={{ width: `${barWidth}%`, height: '100%', background: barColor, borderRadius: 4, transition: 'width 0.5s' }} />
                                                </div>
                                            </div>
                                            <Text style={{ fontFamily: "'Roboto Mono', monospace", width: 40, textAlign: 'right' }}>{t.avg_score}</Text>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', padding: 40 }}>
                                <Text type="secondary">Trend data will appear as assessments accumulate.</Text>
                            </div>
                        )}
                    </Card>
                </Col>
            </Row>

            {/* Heatmap */}
            <Card title="Risk Portfolio Heatmap" style={{ marginBottom: 20 }}>
                <Row gutter={16}>
                    <Col xs={24} lg={16}>
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
                            <div style={{ width: 60, textAlign: 'right', paddingRight: 8 }}>
                                {['Very High', 'High', 'Medium', 'Low', 'Very Low'].map((label, i) => (
                                    <div key={i} style={{ height: 50, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 11, color: colors.textSecondary }}>{label}</div>
                                ))}
                            </div>
                            <div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 50px)', gap: 2 }}>
                                    {[5, 4, 3, 2, 1].map(impact =>
                                        [1, 2, 3, 4, 5].map(likelihood => {
                                            const score = impact * likelihood;
                                            const bg = score >= 20 ? colors.error : score >= 12 ? colors.warning : score >= 6 ? colors.accent : colors.secondary;
                                            const vendorCount = data.vendors_by_tier?.[Math.min(3, Math.floor((score - 1) / 6))]?.count || 0;
                                            const cellCount = vendorCount > 0 ? Math.ceil(vendorCount * (score / 25)) : 0;
                                            return (
                                                <div key={`${impact}-${likelihood}`} style={{
                                                    width: 50, height: 50, borderRadius: 4,
                                                    background: `${bg}${cellCount > 0 ? 'CC' : '22'}`,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    color: cellCount > 0 ? '#fff' : bg, fontWeight: 600,
                                                    fontFamily: "'Roboto Mono', monospace", fontSize: 14, cursor: 'pointer',
                                                }}>{cellCount > 0 ? cellCount : ''}</div>
                                            );
                                        })
                                    )}
                                </div>
                                <div style={{ textAlign: 'center', marginTop: 8 }}>
                                    <Text style={{ color: colors.textSecondary, fontSize: 11 }}>Likelihood →</Text>
                                </div>
                            </div>
                        </div>
                    </Col>
                    <Col xs={24} lg={8}>
                        <Card size="small" title="Legend" style={{ marginTop: 8 }}>
                            {[
                                { label: 'Critical (Score ≥ 20)', color: colors.error },
                                { label: 'High (Score 12–19)', color: colors.warning },
                                { label: 'Medium (Score 6–11)', color: colors.accent },
                                { label: 'Low (Score 1–5)', color: colors.secondary },
                            ].map(item => (
                                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
                                    <div style={{ width: 16, height: 16, borderRadius: 3, background: item.color }} />
                                    <Text style={{ fontSize: 12 }}>{item.label}</Text>
                                </div>
                            ))}
                        </Card>
                    </Col>
                </Row>
            </Card>

            {/* Distributions */}
            <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                    <Card title="Vendors by Type">
                        {data.vendors_by_type?.map((item: any) => (
                            <div key={item.type} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                                <Text>{String(item.type).replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}</Text>
                                <Text strong style={{ fontFamily: "'Roboto Mono', monospace" }}>{item.count}</Text>
                            </div>
                        ))}
                    </Card>
                </Col>
                <Col xs={24} lg={12}>
                    <Card title="Vendors by Status">
                        {data.vendors_by_status?.map((item: any) => (
                            <div key={item.status} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                                <Text>{String(item.status).replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}</Text>
                                <Text strong style={{ fontFamily: "'Roboto Mono', monospace" }}>{item.count}</Text>
                            </div>
                        ))}
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default Analytics;
