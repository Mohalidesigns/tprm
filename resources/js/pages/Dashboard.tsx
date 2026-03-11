import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Tag, Table, Typography, Space, Progress, List, Badge, Spin } from 'antd';
import {
    BankOutlined,
    ExclamationCircleOutlined,
    SafetyCertificateOutlined,
    AlertOutlined,
    FileProtectOutlined,
    ClusterOutlined,
    ArrowUpOutlined,
    ArrowDownOutlined,
    WarningOutlined,
    CheckCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { dashboardApi } from '@/services/api';
import { colors } from '@/theme/themeConfig';

const { Title, Text } = Typography;

const tierColors: Record<string, string> = {
    critical: colors.error,
    high: colors.warning,
    medium: colors.accent,
    low: colors.secondary,
};

const severityColors: Record<string, string> = {
    critical: 'red',
    high: 'orange',
    medium: 'gold',
    low: 'green',
    info: 'blue',
};

const statusColors: Record<string, string> = {
    open: 'orange',
    in_progress: 'blue',
    pending_vendor: 'purple',
    escalated: 'red',
    new: 'red',
    acknowledged: 'blue',
};

const Dashboard: React.FC = () => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        dashboardApi.getStats()
            .then(res => setData(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
                <Spin size="large" />
            </div>
        );
    }

    if (!data) return null;
    const s = data.summary;

    const statCards = [
        { title: 'Total Vendors', value: s.total_vendors, icon: <BankOutlined />, color: colors.primary, suffix: ` (${s.active_vendors} active)` },
        { title: 'Avg Risk Score', value: s.avg_risk_score, icon: <SafetyCertificateOutlined />, color: s.avg_risk_score > 65 ? colors.error : s.avg_risk_score > 40 ? colors.warning : colors.secondary, precision: 1 },
        { title: 'Open Issues', value: s.open_issues, icon: <ExclamationCircleOutlined />, color: s.critical_issues > 0 ? colors.error : colors.warning, suffix: s.critical_issues > 0 ? ` (${s.critical_issues} critical)` : '' },
        { title: 'Active Alerts', value: s.active_alerts, icon: <AlertOutlined />, color: s.active_alerts > 0 ? colors.error : colors.secondary },
        { title: 'Active Contracts', value: s.active_contracts, icon: <FileProtectOutlined />, color: colors.primary, suffix: s.expiring_contracts_90d > 0 ? ` (${s.expiring_contracts_90d} expiring)` : '' },
        { title: 'Reviews Due (30d)', value: s.reviews_due_30d, icon: <WarningOutlined />, color: s.reviews_due_30d > 0 ? colors.warning : colors.secondary },
    ];

    const alertColumns = [
        {
            title: 'Alert',
            dataIndex: 'title',
            key: 'title',
            render: (text: string) => <Text style={{ fontSize: 13 }}>{text}</Text>,
        },
        {
            title: 'Vendor',
            dataIndex: 'vendor_name',
            key: 'vendor_name',
            render: (text: string) => <Text strong style={{ fontSize: 13 }}>{text}</Text>,
        },
        {
            title: 'Severity',
            dataIndex: 'severity',
            key: 'severity',
            render: (sev: string) => (
                <Tag color={severityColors[sev] || 'default'}>{sev?.toUpperCase()}</Tag>
            ),
        },
    ];

    const issueColumns = [
        {
            title: 'Issue',
            dataIndex: 'title',
            key: 'title',
            render: (text: string) => <Text style={{ fontSize: 13 }}>{text}</Text>,
        },
        {
            title: 'Vendor',
            dataIndex: 'vendor_name',
            key: 'vendor_name',
        },
        {
            title: 'Severity',
            dataIndex: 'severity',
            key: 'severity',
            render: (sev: string) => <Tag color={severityColors[sev] || 'default'}>{sev?.toUpperCase()}</Tag>,
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (st: string) => <Tag color={statusColors[st] || 'default'}>{st?.replace('_', ' ').toUpperCase()}</Tag>,
        },
    ];

    return (
        <div>
            <div style={{ marginBottom: 24 }}>
                <Title level={4} style={{ margin: 0, color: colors.textPrimary }}>
                    TPRM Dashboard
                </Title>
                <Text style={{ color: colors.textSecondary }}>
                    Third-Party Risk Management Overview
                </Text>
            </div>

            {/* KPI Cards */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                {statCards.map((card, i) => (
                    <Col xs={24} sm={12} lg={8} xl={4} key={i}>
                        <Card
                            hoverable
                            style={{ borderLeft: `3px solid ${card.color}` }}
                            bodyStyle={{ padding: '16px 20px' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                                        {card.title}
                                    </Text>
                                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                                        <Title level={3} style={{ margin: 0, color: card.color }}>
                                            {card.value ?? 0}
                                        </Title>
                                        {card.suffix && (
                                            <Text style={{ fontSize: 11, color: colors.textSecondary }}>
                                                {card.suffix}
                                            </Text>
                                        )}
                                    </div>
                                </div>
                                <div style={{
                                    width: 40, height: 40, borderRadius: 8,
                                    background: `${card.color}15`, display: 'flex',
                                    alignItems: 'center', justifyContent: 'center',
                                    color: card.color, fontSize: 20,
                                }}>
                                    {card.icon}
                                </div>
                            </div>
                        </Card>
                    </Col>
                ))}
            </Row>

            {/* Risk Tier Distribution + Top Risk Vendors */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} lg={8}>
                    <Card title="Risk Tier Distribution" bodyStyle={{ padding: '16px 24px' }}>
                        {data.vendors_by_tier.map((item: any) => (
                            <div key={item.tier} style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                padding: '10px 0', borderBottom: '1px solid #f0f0f0',
                            }}>
                                <Space>
                                    <div style={{
                                        width: 12, height: 12, borderRadius: 3,
                                        background: item.color,
                                    }} />
                                    <Text>{item.tier}</Text>
                                </Space>
                                <Space>
                                    <Text strong style={{ fontFamily: "'Roboto Mono', monospace" }}>
                                        {item.count}
                                    </Text>
                                    <Progress
                                        percent={s.total_vendors ? Math.round((item.count / s.total_vendors) * 100) : 0}
                                        size="small"
                                        strokeColor={item.color}
                                        style={{ width: 80 }}
                                        showInfo={false}
                                    />
                                </Space>
                            </div>
                        ))}
                        <div style={{ marginTop: 16, textAlign: 'center' }}>
                            <Space size={16}>
                                <Statistic
                                    title="4th Parties"
                                    value={s.fourth_parties}
                                    prefix={<ClusterOutlined />}
                                    valueStyle={{ fontSize: 18, color: colors.info }}
                                />
                                <Statistic
                                    title="Material Sub-Proc."
                                    value={s.material_sub_processors}
                                    valueStyle={{ fontSize: 18, color: colors.warning }}
                                />
                            </Space>
                        </div>
                    </Card>
                </Col>

                <Col xs={24} lg={16}>
                    <Card
                        title="Top Risk Vendors"
                        extra={<a onClick={() => navigate('/vendors')}>View All</a>}
                    >
                        <List
                            dataSource={data.top_risk_vendors}
                            renderItem={(vendor: any) => (
                                <List.Item
                                    style={{ cursor: 'pointer', padding: '12px 0' }}
                                    onClick={() => navigate(`/vendors/${vendor.id}`)}
                                >
                                    <List.Item.Meta
                                        avatar={
                                            <div style={{
                                                width: 44, height: 44, borderRadius: 8,
                                                background: `${tierColors[vendor.ai_risk_tier] || colors.primary}15`,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                color: tierColors[vendor.ai_risk_tier] || colors.primary,
                                                fontWeight: 700, fontFamily: "'Roboto Mono', monospace",
                                                fontSize: 14,
                                            }}>
                                                {vendor.ai_risk_score?.toFixed(0)}
                                            </div>
                                        }
                                        title={<Text strong>{vendor.legal_name}</Text>}
                                        description={
                                            <Space>
                                                <Tag color={severityColors[vendor.ai_risk_tier] || 'default'}>
                                                    {vendor.ai_risk_tier?.toUpperCase()} RISK
                                                </Tag>
                                                <Tag>{vendor.criticality_tier?.toUpperCase()}</Tag>
                                            </Space>
                                        }
                                    />
                                    <Progress
                                        type="circle"
                                        percent={vendor.ai_risk_score}
                                        size={50}
                                        strokeColor={tierColors[vendor.ai_risk_tier]}
                                        format={(pct) => <span style={{ fontSize: 12 }}>{pct?.toFixed(0)}</span>}
                                    />
                                </List.Item>
                            )}
                        />
                    </Card>
                </Col>
            </Row>

            {/* Recent Alerts & Issues */}
            <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                    <Card
                        title={<Space><AlertOutlined style={{ color: colors.error }} /> Recent Alerts</Space>}
                        extra={<a onClick={() => navigate('/monitoring')}>View All</a>}
                        bodyStyle={{ padding: 0 }}
                    >
                        <Table
                            dataSource={data.recent_alerts}
                            columns={alertColumns}
                            pagination={false}
                            size="small"
                            rowKey="id"
                        />
                    </Card>
                </Col>

                <Col xs={24} lg={12}>
                    <Card
                        title={<Space><ExclamationCircleOutlined style={{ color: colors.warning }} /> Open Issues</Space>}
                        extra={<a onClick={() => navigate('/issues')}>View All</a>}
                        bodyStyle={{ padding: 0 }}
                    >
                        <Table
                            dataSource={data.recent_issues}
                            columns={issueColumns}
                            pagination={false}
                            size="small"
                            rowKey="id"
                        />
                    </Card>
                </Col>
            </Row>

            {/* Regulatory & Compliance Stats */}
            <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                <Col xs={24} lg={8}>
                    <Card bodyStyle={{ textAlign: 'center', padding: '24px' }}>
                        <Statistic
                            title="Pending Due Diligence"
                            value={s.pending_due_diligence}
                            valueStyle={{ color: s.pending_due_diligence > 0 ? colors.warning : colors.secondary }}
                        />
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card bodyStyle={{ textAlign: 'center', padding: '24px' }}>
                        <Statistic
                            title="Pending Regulatory Reports"
                            value={s.pending_regulatory_reports}
                            valueStyle={{ color: s.pending_regulatory_reports > 0 ? colors.warning : colors.secondary }}
                        />
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card bodyStyle={{ textAlign: 'center', padding: '24px' }}>
                        <Statistic
                            title="Pending Assessments"
                            value={s.pending_assessments}
                            valueStyle={{ color: s.pending_assessments > 0 ? colors.warning : colors.secondary }}
                        />
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default Dashboard;
