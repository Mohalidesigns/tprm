import React, { useEffect, useState } from 'react';
import { Card, Typography, Row, Col, Table, Tag, Space, Button, Modal, Form, Input, Select, Spin, message } from 'antd';
import { FileTextOutlined, RobotOutlined, DownloadOutlined, PlusOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { reportApi } from '@/services/api';
import { colors } from '@/theme/themeConfig';

const { Title, Text, Paragraph } = Typography;

const statusColors: Record<string, string> = { draft: 'default', in_review: 'processing', approved: 'green', submitted: 'cyan', overdue: 'red' };

const reportTypeOptions = [
    { value: 'material_outsourcing', label: 'Material Outsourcing Prior Notification' },
    { value: 'third_party_risk', label: 'Third-Party Risk Report' },
    { value: 'data_processing_register', label: 'Vendor Data Processing Register' },
    { value: 'critical_service_provider', label: 'Critical Service Provider Register' },
    { value: 'aml_cft_exposure', label: 'AML/CFT Third-Party Exposure' },
    { value: 'incident_notification', label: 'Outsourcing Incident Notification' },
];

const regulatorMap: Record<string, string> = {
    material_outsourcing: 'CBN Banking Supervision',
    third_party_risk: 'CBN (OSRMD)',
    data_processing_register: 'NDPC (NDPA 2023)',
    critical_service_provider: 'CBN Fintech/PSP Dept',
    aml_cft_exposure: 'NFIU',
    incident_notification: 'CBN/NDIC',
};

const RegulatoryReports: React.FC = () => {
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [draftModal, setDraftModal] = useState<any>(null);
    const [drafting, setDrafting] = useState(false);
    const [form] = Form.useForm();

    const fetchReports = async () => {
        setLoading(true);
        try {
            const res = await reportApi.list();
            setReports(res.data || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchReports(); }, []);

    const handleCreate = async (values: any) => {
        try {
            values.regulator = regulatorMap[values.report_type] || 'CBN';
            await reportApi.create(values);
            message.success('Report created');
            setModalOpen(false);
            form.resetFields();
            fetchReports();
        } catch (err: any) { message.error(err.message); }
    };

    const handleAiDraft = async (report: any) => {
        setDrafting(true);
        setDraftModal(report);
        try {
            const res = await reportApi.generateAiDraft(report.id);
            setDraftModal({ ...report, ai_draft_content: res.data.draft, status: 'in_review' });
            message.success('AI draft generated');
            fetchReports();
        } catch (err: any) { message.error(err.message); }
        finally { setDrafting(false); }
    };

    const columns = [
        { title: 'Report', dataIndex: 'title', key: 'title', render: (t: string) => <Text strong>{t}</Text> },
        { title: 'Type', dataIndex: 'report_type', key: 'type', render: (t: string) => <Tag>{t?.replace(/_/g, ' ')}</Tag> },
        { title: 'Regulator', dataIndex: 'regulator', key: 'regulator' },
        { title: 'Period', dataIndex: 'reporting_period', key: 'period' },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={statusColors[s]}>{s?.toUpperCase()}</Tag> },
        { title: 'Due', dataIndex: 'due_date', key: 'due', render: (d: string) => d ? dayjs(d).format('DD MMM YYYY') : '—' },
        {
            title: 'Actions', key: 'actions',
            render: (_: any, r: any) => (
                <Space>
                    <Button size="small" icon={<RobotOutlined />} onClick={() => handleAiDraft(r)} loading={drafting && draftModal?.id === r.id}>AI Draft</Button>
                    {r.ai_draft_content && <Button size="small" icon={<EyeOutlined />} onClick={() => setDraftModal(r)}>View</Button>}
                </Space>
            ),
        },
    ];

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
                <Col>
                    <Title level={4} style={{ margin: 0 }}>Nigerian Regulatory Reporting</Title>
                    <Text style={{ color: colors.textSecondary }}>CBN, NDPA, NFIU, and NDIC report generation and submission tracking</Text>
                </Col>
                <Col>
                    <Space>
                        <Button icon={<ReloadOutlined />} onClick={fetchReports}>Refresh</Button>
                        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>New Report</Button>
                    </Space>
                </Col>
            </Row>

            <Card bodyStyle={{ padding: 0 }}>
                <Table dataSource={reports} columns={columns} loading={loading} rowKey="id" size="middle" />
            </Card>

            {/* Create Modal */}
            <Modal title="Create Regulatory Report" open={modalOpen} onCancel={() => { setModalOpen(false); form.resetFields(); }} onOk={() => form.submit()} okText="Create">
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item name="report_type" label="Report Type" rules={[{ required: true }]}>
                        <Select placeholder="Select report type" options={reportTypeOptions} />
                    </Form.Item>
                    <Form.Item name="title" label="Report Title" rules={[{ required: true }]}>
                        <Input placeholder="e.g., Q1 2026 Third-Party Risk Report" />
                    </Form.Item>
                    <Form.Item name="reporting_period" label="Reporting Period" rules={[{ required: true }]}>
                        <Input placeholder="e.g., Q1 2026 or 2026-03" />
                    </Form.Item>
                    <Form.Item name="due_date" label="Due Date">
                        <Input type="date" />
                    </Form.Item>
                </Form>
            </Modal>

            {/* AI Draft Modal */}
            <Modal title="AI-Generated Report Draft" open={!!draftModal} onCancel={() => setDraftModal(null)} footer={null} width={720}>
                {draftModal && (
                    <div>
                        <Row gutter={16} style={{ marginBottom: 16 }}>
                            <Col span={8}><Text type="secondary">Regulator:</Text> <Text strong>{draftModal.regulator}</Text></Col>
                            <Col span={8}><Text type="secondary">Period:</Text> <Text strong>{draftModal.reporting_period}</Text></Col>
                            <Col span={8}><Text type="secondary">Status:</Text> <Tag color={statusColors[draftModal.status]}>{draftModal.status?.toUpperCase()}</Tag></Col>
                        </Row>
                        {draftModal.ai_draft_content ? (
                            <Card style={{ background: '#f9fafb', maxHeight: 400, overflow: 'auto' }}>
                                <pre style={{ whiteSpace: 'pre-wrap', fontFamily: "'Roboto Mono', monospace", fontSize: 12 }}>
                                    {draftModal.ai_draft_content}
                                </pre>
                            </Card>
                        ) : (
                            <div style={{ textAlign: 'center', padding: 40 }}>
                                {drafting ? <Spin /> : <Text type="secondary">Click "AI Draft" to generate content.</Text>}
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default RegulatoryReports;
