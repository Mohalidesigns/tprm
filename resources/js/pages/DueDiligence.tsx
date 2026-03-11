import React, { useEffect, useState } from 'react';
import {
    Card, Table, Tag, Space, Button, Typography, Row, Col, Modal, Form, Input, Select, Badge, List, message,
} from 'antd';
import { PlusOutlined, ReloadOutlined, RobotOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { dueDiligenceApi, vendorApi } from '@/services/api';
import { colors } from '@/theme/themeConfig';

const { Title, Text } = Typography;

const statusColors: Record<string, string> = {
    draft: 'default', in_progress: 'processing', submitted: 'blue', reviewed: 'orange', completed: 'green',
};

const frameworkLabels: Record<string, string> = {
    cbn: 'CBN TPRM', iso27001: 'ISO 27001', soc2: 'SOC 2', pci_dss: 'PCI-DSS', ndpa: 'NDPA 2023', nist: 'NIST CSF', custom: 'Custom',
};

const DueDiligence: React.FC = () => {
    const [questionnaires, setQuestionnaires] = useState<any[]>([]);
    const [vendors, setVendors] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [detailModal, setDetailModal] = useState<any>(null);
    const [form] = Form.useForm();

    const fetchData = async () => {
        setLoading(true);
        try {
            const [qRes, vRes] = await Promise.all([
                dueDiligenceApi.list(),
                vendorApi.list({ per_page: '100' }),
            ]);
            setQuestionnaires(qRes.data || []);
            setVendors(vRes.data || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);

    const handleCreate = async (values: any) => {
        try {
            await dueDiligenceApi.create(values);
            message.success('Questionnaire created with framework questions');
            setModalOpen(false);
            form.resetFields();
            fetchData();
        } catch (err: any) { message.error(err.message); }
    };

    const handleViewDetail = async (id: string) => {
        try {
            const res = await dueDiligenceApi.get(id);
            setDetailModal(res.data);
        } catch (err) { console.error(err); }
    };

    const columns = [
        { title: 'Questionnaire', dataIndex: 'title', key: 'title', render: (t: string, r: any) => (
            <a onClick={() => handleViewDetail(r.id)}><Text strong>{t}</Text></a>
        )},
        { title: 'Vendor', key: 'vendor', render: (_: any, r: any) => r.vendor?.legal_name || '—' },
        { title: 'Framework', dataIndex: 'framework', key: 'framework', render: (f: string) => <Tag color="blue">{frameworkLabels[f] || f}</Tag> },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={statusColors[s]}>{s?.replace('_', ' ').toUpperCase()}</Tag> },
        { title: 'Due Date', dataIndex: 'due_date', key: 'due', render: (d: string) => d ? dayjs(d).format('DD MMM YYYY') : '—' },
        { title: 'Created', dataIndex: 'created_at', key: 'created', render: (d: string) => d ? dayjs(d).format('DD MMM YYYY') : '—' },
    ];

    const stats = {
        total: questionnaires.length,
        draft: questionnaires.filter(q => q.status === 'draft').length,
        inProgress: questionnaires.filter(q => q.status === 'in_progress').length,
        completed: questionnaires.filter(q => q.status === 'completed').length,
    };

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
                <Col>
                    <Title level={4} style={{ margin: 0 }}>Due Diligence Management</Title>
                    <Text style={{ color: colors.textSecondary }}>Questionnaire management, evidence collection, and review workflows</Text>
                </Col>
                <Col>
                    <Space>
                        <Button icon={<ReloadOutlined />} onClick={fetchData}>Refresh</Button>
                        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>New Questionnaire</Button>
                    </Space>
                </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                {[
                    { label: 'Total', value: stats.total, color: colors.primary },
                    { label: 'Draft', value: stats.draft, color: colors.textSecondary },
                    { label: 'In Progress', value: stats.inProgress, color: colors.warning },
                    { label: 'Completed', value: stats.completed, color: colors.secondary },
                ].map((s, i) => (
                    <Col xs={12} sm={6} key={i}>
                        <Card bodyStyle={{ textAlign: 'center', padding: 16 }}>
                            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{s.label}</Text>
                            <Title level={3} style={{ margin: 0, color: s.color }}>{s.value}</Title>
                        </Card>
                    </Col>
                ))}
            </Row>

            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                {Object.entries(frameworkLabels).filter(([k]) => k !== 'custom').map(([key, label]) => (
                    <Col key={key} xs={8} sm={4}>
                        <Card hoverable bodyStyle={{ textAlign: 'center', padding: '12px 8px' }}
                            onClick={() => { form.setFieldsValue({ framework: key }); setModalOpen(true); }}>
                            <RobotOutlined style={{ fontSize: 20, color: colors.accent, display: 'block', marginBottom: 4 }} />
                            <Text style={{ fontSize: 11 }}>{label}</Text>
                        </Card>
                    </Col>
                ))}
            </Row>

            <Card bodyStyle={{ padding: 0 }}>
                <Table dataSource={questionnaires} columns={columns} loading={loading} rowKey="id" size="middle" />
            </Card>

            <Modal title="Create Due Diligence Questionnaire" open={modalOpen} onCancel={() => { setModalOpen(false); form.resetFields(); }} onOk={() => form.submit()} width={560} okText="Create">
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item name="vendor_id" label="Vendor" rules={[{ required: true }]}>
                        <Select placeholder="Select vendor" showSearch optionFilterProp="label"
                            options={vendors.map((v: any) => ({ value: v.id, label: v.legal_name }))} />
                    </Form.Item>
                    <Form.Item name="title" label="Title" rules={[{ required: true }]}>
                        <Input placeholder="e.g., Annual CBN TPRM Assessment 2026" />
                    </Form.Item>
                    <Form.Item name="framework" label="Compliance Framework" rules={[{ required: true }]}>
                        <Select placeholder="Select framework" options={Object.entries(frameworkLabels).map(([k, v]) => ({ value: k, label: v }))} />
                    </Form.Item>
                    <Form.Item name="due_date" label="Due Date">
                        <Input type="date" />
                    </Form.Item>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                        Framework-specific questions will be auto-generated based on the selected compliance framework.
                    </Text>
                </Form>
            </Modal>

            <Modal title={detailModal?.title} open={!!detailModal} onCancel={() => setDetailModal(null)} footer={null} width={720}>
                {detailModal && (
                    <div>
                        <Row gutter={16} style={{ marginBottom: 16 }}>
                            <Col span={8}><Text type="secondary">Vendor:</Text> <Text strong>{detailModal.vendor?.legal_name}</Text></Col>
                            <Col span={8}><Text type="secondary">Framework:</Text> <Tag color="blue">{frameworkLabels[detailModal.framework]}</Tag></Col>
                            <Col span={8}><Text type="secondary">Status:</Text> <Tag color={statusColors[detailModal.status]}>{detailModal.status?.toUpperCase()}</Tag></Col>
                        </Row>
                        <Title level={5}>Questions ({detailModal.questions?.length || 0})</Title>
                        <List
                            dataSource={detailModal.questions || []}
                            renderItem={(q: any, idx: number) => (
                                <List.Item>
                                    <List.Item.Meta
                                        avatar={<Badge count={idx + 1} style={{ backgroundColor: colors.primary }} />}
                                        title={q.question_text}
                                        description={<Space><Tag>{q.category}</Tag><Tag color="blue">{q.question_type}</Tag>{q.is_required ? <Tag color="red">Required</Tag> : null}</Space>}
                                    />
                                </List.Item>
                            )}
                        />
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default DueDiligence;
