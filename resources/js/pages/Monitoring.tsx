import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Space, Button, Typography, Row, Col, message } from 'antd';
import { RadarChartOutlined, ReloadOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { alertApi } from '@/services/api';
import { colors } from '@/theme/themeConfig';

const { Title, Text } = Typography;
const sevColors: Record<string, string> = { critical: 'red', high: 'orange', medium: 'gold', low: 'green', info: 'blue' };
const srcColors: Record<string, string> = { news: 'blue', regulatory: 'purple', financial: 'cyan', internal: 'default', cyber: 'red' };
const statusColors: Record<string, string> = { new: 'red', acknowledged: 'blue', investigating: 'orange', resolved: 'green', dismissed: 'default' };

const Monitoring: React.FC = () => {
    const [alerts, setAlerts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchAlerts = async (page = 1) => {
        setLoading(true);
        try { const res = await alertApi.list({ page: String(page) }); setAlerts(res.data || []); }
        catch (err) { console.error(err); } finally { setLoading(false); }
    };

    useEffect(() => { fetchAlerts(); }, []);

    const updateStatus = async (id: string, status: string) => {
        try {
            await alertApi.update(id, { status });
            message.success(`Alert ${status}`);
            fetchAlerts();
        } catch (err: any) { message.error(err.message); }
    };

    const columns = [
        { title: 'Alert', dataIndex: 'title', key: 'title', render: (t: string) => <Text strong style={{ fontSize: 13 }}>{t}</Text>, width: 280 },
        { title: 'Vendor', key: 'vendor', render: (_: any, r: any) => r.vendor?.legal_name || '—' },
        { title: 'Source', dataIndex: 'source', key: 'source', render: (s: string) => <Tag color={srcColors[s]}>{s?.toUpperCase()}</Tag> },
        { title: 'Severity', dataIndex: 'severity', key: 'severity', render: (s: string) => <Tag color={sevColors[s]}>{s?.toUpperCase()}</Tag> },
        { title: 'AI Confidence', dataIndex: 'ai_confidence_score', key: 'confidence', render: (s: number) => s ? <Text style={{ fontFamily: "'Roboto Mono', monospace" }}>{Number(s).toFixed(0)}%</Text> : '—' },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={statusColors[s]}>{s?.toUpperCase()}</Tag> },
        { title: 'Actions', key: 'actions', width: 200, render: (_: any, r: any) => (
            <Space size={4}>
                {(r.status === 'new' || r.status === 'active') && (
                    <Button size="small" icon={<CheckOutlined />} onClick={() => updateStatus(r.id, 'acknowledged')}>Acknowledge</Button>
                )}
                {r.status === 'acknowledged' && (
                    <Button size="small" type="primary" icon={<CheckOutlined />} onClick={() => updateStatus(r.id, 'resolved')}>Resolve</Button>
                )}
                {r.status !== 'resolved' && r.status !== 'dismissed' && (
                    <Button size="small" icon={<CloseOutlined />} onClick={() => updateStatus(r.id, 'dismissed')}>Dismiss</Button>
                )}
            </Space>
        )},
    ];

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
                <Col>
                    <Title level={4} style={{ margin: 0 }}>Continuous Monitoring</Title>
                    <Text style={{ color: colors.textSecondary }}>Real-time vendor risk signals and AI-powered alerts</Text>
                </Col>
                <Col>
                    <Button icon={<ReloadOutlined />} onClick={() => fetchAlerts()}>Refresh</Button>
                </Col>
            </Row>
            <Card bodyStyle={{ padding: 0 }}>
                <Table dataSource={alerts} columns={columns} loading={loading} rowKey="id" size="middle" scroll={{ x: 'max-content' }} />
            </Card>
        </div>
    );
};

export default Monitoring;
