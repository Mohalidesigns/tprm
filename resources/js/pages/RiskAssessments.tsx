import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Space, Button, Typography, Row, Col, Modal, Form, Select, Slider, Input, message } from 'antd';
import { SafetyCertificateOutlined, PlusOutlined, ReloadOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { assessmentApi, vendorApi } from '@/services/api';
import { colors } from '@/theme/themeConfig';

const { Title, Text } = Typography;

const tierColors: Record<string, string> = { critical: 'red', high: 'orange', medium: 'gold', low: 'green' };
const statusColors: Record<string, string> = { draft: 'default', in_progress: 'processing', completed: 'green', approved: 'cyan' };

const RiskAssessments: React.FC = () => {
    const [assessments, setAssessments] = useState<any[]>([]);
    const [vendors, setVendors] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ current: 1, pageSize: 15, total: 0 });
    const [modalOpen, setModalOpen] = useState(false);
    const [form] = Form.useForm();

    const fetchAssessments = async (page = 1) => {
        setLoading(true);
        try {
            const res = await assessmentApi.list({ page: String(page) });
            setAssessments(res.data);
            setPagination({ current: res.meta.current_page, pageSize: res.meta.per_page, total: res.meta.total });
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchVendors = async () => {
        try { const res = await vendorApi.list({ per_page: '100' }); setVendors(res.data || []); } catch {}
    };

    useEffect(() => { fetchAssessments(); fetchVendors(); }, []);

    const handleCreate = async (values: any) => {
        try {
            await assessmentApi.create(values);
            message.success('Assessment created and vendor risk scores updated');
            setModalOpen(false); form.resetFields(); fetchAssessments();
        } catch (err: any) { message.error(err.message); }
    };

    const handleApprove = async (id: string) => {
        try {
            await assessmentApi.approve(id);
            message.success('Assessment approved');
            fetchAssessments();
        } catch (err: any) { message.error(err.message); }
    };

    const columns = [
        { title: 'Vendor', dataIndex: 'vendor_name', key: 'vendor', render: (name: string) => <Text strong>{name}</Text> },
        { title: 'Period', dataIndex: 'assessment_period', key: 'period', render: (p: string) => <Text style={{ fontFamily: "'Roboto Mono', monospace" }}>{p}</Text> },
        { title: 'Type', dataIndex: 'assessment_type', key: 'type', render: (t: string) => <Tag>{t?.toUpperCase()}</Tag> },
        { title: 'Composite Score', key: 'score', render: (_: any, r: any) => (
            <Space>
                <span style={{ fontFamily: "'Roboto Mono', monospace", fontWeight: 700, color: tierColors[r.risk_tier] === 'red' ? colors.error : tierColors[r.risk_tier] === 'orange' ? colors.warning : colors.secondary }}>
                    {r.scores?.composite?.toFixed(1)}
                </span>
                <Tag color={tierColors[r.risk_tier]}>{r.risk_tier_label}</Tag>
            </Space>
        )},
        { title: 'Domain Scores', key: 'domains', render: (_: any, r: any) => (
            <Space size={4}>
                <Tag style={{ fontSize: 10 }}>IS: {r.scores?.infosec?.toFixed(0)}</Tag>
                <Tag style={{ fontSize: 10 }}>OP: {r.scores?.operational?.toFixed(0)}</Tag>
                <Tag style={{ fontSize: 10 }}>FN: {r.scores?.financial?.toFixed(0)}</Tag>
                <Tag style={{ fontSize: 10 }}>CL: {r.scores?.compliance?.toFixed(0)}</Tag>
                <Tag style={{ fontSize: 10 }}>ST: {r.scores?.strategic?.toFixed(0)}</Tag>
            </Space>
        )},
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={statusColors[s]}>{s?.toUpperCase()}</Tag> },
        { title: '', key: 'actions', width: 100, render: (_: any, r: any) => (
            r.status !== 'approved' ? <Button size="small" icon={<CheckCircleOutlined />} onClick={() => handleApprove(r.id)}>Approve</Button> : null
        )},
    ];

    const domainSlider = (name: string, label: string, weight: string) => (
        <Form.Item name={name} label={<span>{label} <Text type="secondary" style={{ fontSize: 11 }}>({weight})</Text></span>} rules={[{ required: true }]}>
            <Slider min={0} max={100} marks={{ 0: '0', 25: '25', 50: '50', 75: '75', 100: '100' }}
                tooltip={{ formatter: (v) => `${v}/100` }}
                trackStyle={{ background: colors.primary }} />
        </Form.Item>
    );

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
                <Col>
                    <Title level={4} style={{ margin: 0 }}>Risk Assessments</Title>
                    <Text style={{ color: colors.textSecondary }}>Multi-dimensional vendor risk scoring engine (CBN-aligned)</Text>
                </Col>
                <Col>
                    <Space>
                        <Button icon={<ReloadOutlined />} onClick={() => fetchAssessments()}>Refresh</Button>
                        <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModalOpen(true); }}>New Assessment</Button>
                    </Space>
                </Col>
            </Row>

            <Card bodyStyle={{ padding: 0 }}>
                <Table dataSource={assessments} columns={columns} loading={loading} rowKey="id"
                    pagination={{ ...pagination, showTotal: t => `${t} assessments`, onChange: p => fetchAssessments(p) }} size="middle" />
            </Card>

            <Modal title="New Risk Assessment" open={modalOpen} onCancel={() => { setModalOpen(false); form.resetFields(); }} onOk={() => form.submit()} width={640} okText="Create Assessment">
                <Form form={form} layout="vertical" onFinish={handleCreate} initialValues={{ assessment_type: 'periodic', infosec_score: 50, operational_score: 50, financial_score: 50, compliance_score: 50, strategic_score: 50 }}>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="vendor_id" label="Vendor" rules={[{ required: true }]}>
                                <Select placeholder="Select vendor" showSearch optionFilterProp="label" options={vendors.map(v => ({ value: v.id, label: v.legal_name }))} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="assessment_type" label="Assessment Type">
                                <Select options={[
                                    { value: 'periodic', label: 'Periodic' }, { value: 'initial', label: 'Initial' },
                                    { value: 'triggered', label: 'Triggered' }, { value: 'continuous', label: 'Continuous' },
                                ]} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="assessment_period" label="Period" rules={[{ required: true }]}>
                        <Input placeholder="e.g., Q1 2026" />
                    </Form.Item>
                    <Card size="small" title="Domain Risk Scores" style={{ marginBottom: 16, borderLeft: `3px solid ${colors.primary}` }}>
                        <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 12 }}>
                            Rate each domain 0-100. Composite = InfoSec×25% + Operational×20% + Financial×20% + Compliance×20% + Strategic×15%
                        </Text>
                        {domainSlider('infosec_score', 'Information Security', '25%')}
                        {domainSlider('operational_score', 'Operational Risk', '20%')}
                        {domainSlider('financial_score', 'Financial Risk', '20%')}
                        {domainSlider('compliance_score', 'Compliance Risk', '20%')}
                        {domainSlider('strategic_score', 'Strategic Risk', '15%')}
                    </Card>
                </Form>
            </Modal>
        </div>
    );
};

export default RiskAssessments;
