import React, { useEffect, useState } from 'react';
import { Card, Typography, Row, Col, Input, Space, Tag, List, Spin, Alert, Table, Button, message } from 'antd';
import {
    RobotOutlined, SearchOutlined, ThunderboltOutlined, FileSearchOutlined,
    BarChartOutlined, WarningOutlined, BulbOutlined, ExclamationCircleOutlined,
} from '@ant-design/icons';
import { aiApi } from '@/services/api';
import { colors } from '@/theme/themeConfig';

const { Title, Text, Paragraph } = Typography;

const sevColors: Record<string, string> = { critical: 'red', high: 'orange', medium: 'gold', low: 'green' };

const aiFeatures = [
    { icon: <ThunderboltOutlined style={{ fontSize: 32, color: colors.accent }} />, title: 'Vendor Risk Scoring', desc: 'AI analyses questionnaire responses, financial data, and news to generate composite risk scores.', model: 'Claude Sonnet' },
    { icon: <FileSearchOutlined style={{ fontSize: 32, color: colors.primary }} />, title: 'Contract Analysis', desc: 'Automatic clause extraction, CBN compliance verification, and risk identification.', model: 'GPT-4o' },
    { icon: <RobotOutlined style={{ fontSize: 32, color: colors.secondary }} />, title: 'Questionnaire Generation', desc: 'AI generates context-aware DD questionnaires based on vendor category and regulatory framework.', model: 'Claude Sonnet' },
    { icon: <BarChartOutlined style={{ fontSize: 32, color: colors.info }} />, title: 'Anomaly Detection', desc: 'Statistical baselines detect unusual patterns in vendor interactions and payment flows.', model: 'Local Ollama' },
];

const exampleQueries = [
    'Show high risk vendors',
    'Which contracts are expiring soon?',
    'What are the open issues?',
    'Show compliance status',
    'Give me a portfolio summary',
    'Show active monitoring alerts',
];

const AIIntelligence: React.FC = () => {
    const [queryText, setQueryText] = useState('');
    const [result, setResult] = useState<any>(null);
    const [querying, setQuerying] = useState(false);
    const [alerts, setAlerts] = useState<any[]>([]);
    const [alertsLoading, setAlertsLoading] = useState(true);

    useEffect(() => {
        aiApi.predictiveAlerts()
            .then(res => setAlerts(res.data || []))
            .catch(console.error)
            .finally(() => setAlertsLoading(false));
    }, []);

    const handleQuery = async (q?: string) => {
        const query = q || queryText;
        if (!query.trim()) return;
        setQuerying(true);
        setResult(null);
        try {
            const res = await aiApi.query(query);
            setResult(res.data);
        } catch (err: any) {
            message.error(err.message || 'Query failed');
        } finally { setQuerying(false); }
    };

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
                <Col>
                    <Title level={4} style={{ margin: 0 }}>AI Risk Intelligence</Title>
                    <Text style={{ color: colors.textSecondary }}>Powered by Laravel Prism — Multi-provider AI with fallback resilience</Text>
                </Col>
            </Row>

            {/* NL Query */}
            <Card style={{ marginBottom: 20, borderLeft: `3px solid ${colors.accent}` }}>
                <Title level={5} style={{ marginBottom: 12 }}>
                    <RobotOutlined style={{ color: colors.accent, marginRight: 8 }} />
                    Natural Language Risk Query
                </Title>
                <Input.Search
                    placeholder="Ask a question... e.g., 'Which critical vendors have unresolved issues?'"
                    enterButton="Ask AI"
                    size="large"
                    prefix={<SearchOutlined />}
                    style={{ maxWidth: 700 }}
                    value={queryText}
                    onChange={e => setQueryText(e.target.value)}
                    onSearch={() => handleQuery()}
                    loading={querying}
                />
                <div style={{ marginTop: 12 }}>
                    <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Try: </Text>
                    <Space size={8} wrap>
                        {exampleQueries.map(q => (
                            <Tag key={q} style={{ cursor: 'pointer' }} onClick={() => { setQueryText(q); handleQuery(q); }}>{q}</Tag>
                        ))}
                    </Space>
                </div>
            </Card>

            {/* AI Query Result */}
            {querying && <Card style={{ marginBottom: 20, textAlign: 'center', padding: 40 }}><Spin size="large" /><div style={{ marginTop: 12 }}><Text>Analysing your query...</Text></div></Card>}

            {result && !querying && (
                <Card
                    title={<Space><BulbOutlined style={{ color: colors.accent }} />{result.title}</Space>}
                    style={{ marginBottom: 20, borderLeft: `3px solid ${colors.secondary}` }}
                >
                    <Alert message={result.summary} type="info" showIcon style={{ marginBottom: 16 }} />

                    {result.data && Array.isArray(result.data) && result.data.length > 0 && (
                        <Table
                            dataSource={result.data}
                            columns={Object.keys(result.data[0]).map(key => ({
                                title: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                                dataIndex: key,
                                key,
                                render: (v: any) => {
                                    if (key === 'severity' || key === 'tier') return <Tag color={sevColors[v] || 'default'}>{String(v).toUpperCase()}</Tag>;
                                    if (key === 'score' || key === 'confidence') return <Text style={{ fontFamily: "'Roboto Mono', monospace", fontWeight: 600 }}>{v}</Text>;
                                    if (key === 'status') return <Tag color={v === 'action_required' ? 'orange' : v === 'compliant' ? 'green' : 'default'}>{String(v).toUpperCase()}</Tag>;
                                    return String(v ?? '—');
                                },
                            }))}
                            pagination={false}
                            size="small"
                            rowKey={(_, i) => String(i)}
                        />
                    )}

                    {result.recommendations && (
                        <div style={{ marginTop: 16 }}>
                            <Text strong><BulbOutlined style={{ marginRight: 4, color: colors.accent }} />AI Recommendations:</Text>
                            <List
                                size="small"
                                dataSource={result.recommendations}
                                renderItem={(r: string) => <List.Item style={{ padding: '4px 0' }}><Text style={{ fontSize: 13 }}>{r}</Text></List.Item>}
                            />
                        </div>
                    )}
                </Card>
            )}

            {/* AI Features Grid */}
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                {aiFeatures.map((feature, i) => (
                    <Col xs={24} sm={12} lg={6} key={i}>
                        <Card hoverable style={{ height: '100%' }} bodyStyle={{ padding: 20 }}>
                            <div style={{ marginBottom: 16 }}>{feature.icon}</div>
                            <Title level={5} style={{ marginBottom: 8 }}>{feature.title}</Title>
                            <Paragraph style={{ color: colors.textSecondary, fontSize: 13, marginBottom: 12 }}>{feature.desc}</Paragraph>
                            <Tag color="blue">{feature.model}</Tag>
                        </Card>
                    </Col>
                ))}
            </Row>

            {/* Predictive Alerts */}
            <Card title={<Space><WarningOutlined style={{ color: colors.warning }} />Predictive Risk Alerts</Space>}>
                {alertsLoading ? <Spin /> : alerts.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 40 }}>
                        <RobotOutlined style={{ fontSize: 48, color: colors.textSecondary }} />
                        <div><Text style={{ color: colors.textSecondary }}>No predictive alerts at this time.</Text></div>
                    </div>
                ) : (
                    <List
                        dataSource={alerts}
                        renderItem={(alert: any) => (
                            <List.Item>
                                <List.Item.Meta
                                    avatar={<ExclamationCircleOutlined style={{ fontSize: 20, color: sevColors[alert.severity] || colors.textSecondary }} />}
                                    title={<Space><Text strong>{alert.vendor}</Text><Tag color={sevColors[alert.severity]}>{alert.severity?.toUpperCase()}</Tag><Tag>{alert.type?.replace('_', ' ')}</Tag></Space>}
                                    description={alert.message}
                                />
                                <Text style={{ fontFamily: "'Roboto Mono', monospace", color: colors.info }}>{alert.confidence}% confidence</Text>
                            </List.Item>
                        )}
                    />
                )}
            </Card>
        </div>
    );
};

export default AIIntelligence;
