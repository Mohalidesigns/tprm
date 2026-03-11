import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Space, Button, Typography, Row, Col, Modal, Form, Input, Select, DatePicker, message, Dropdown } from 'antd';
import { PlusOutlined, ReloadOutlined, EditOutlined, MoreOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { issueApi, vendorApi } from '@/services/api';
import { colors } from '@/theme/themeConfig';

const { Title, Text } = Typography;
const sevColors: Record<string, string> = { critical: 'red', high: 'orange', medium: 'gold', low: 'green' };
const statusColors: Record<string, string> = { open: 'orange', in_progress: 'blue', pending_vendor: 'purple', resolved: 'green', closed: 'default', escalated: 'red' };
const sourceOptions = [
    { value: 'risk_assessment', label: 'Risk Assessment' }, { value: 'monitoring', label: 'Monitoring Alert' },
    { value: 'audit', label: 'Audit Finding' }, { value: 'due_diligence', label: 'Due Diligence' },
    { value: 'contract_review', label: 'Contract Review' }, { value: 'manual', label: 'Manual Entry' },
];

const Issues: React.FC = () => {
    const [issues, setIssues] = useState<any[]>([]);
    const [vendors, setVendors] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<any>(null);
    const [form] = Form.useForm();

    const fetchIssues = async (page = 1) => {
        setLoading(true);
        try { const res = await issueApi.list({ page: String(page) }); setIssues(res.data || []); }
        catch (err) { console.error(err); } finally { setLoading(false); }
    };
    const fetchVendors = async () => {
        try { const res = await vendorApi.list({ per_page: '100' }); setVendors(res.data || []); } catch {}
    };

    useEffect(() => { fetchIssues(); fetchVendors(); }, []);

    const openCreate = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
    const openEdit = (record: any) => {
        setEditing(record);
        form.setFieldsValue({ ...record, due_date: record.due_date ? dayjs(record.due_date) : null });
        setModalOpen(true);
    };

    const handleSubmit = async (values: any) => {
        try {
            const data = { ...values, due_date: values.due_date?.format('YYYY-MM-DD') };
            if (editing) { await issueApi.update(editing.id, data); message.success('Issue updated'); }
            else { await issueApi.create(data); message.success('Issue logged'); }
            setModalOpen(false); form.resetFields(); setEditing(null); fetchIssues();
        } catch (err: any) { message.error(err.message); }
    };

    const columns = [
        { title: 'Issue', dataIndex: 'title', key: 'title', render: (t: string) => <Text strong>{t}</Text> },
        { title: 'Vendor', key: 'vendor', render: (_: any, r: any) => r.vendor?.legal_name || '—' },
        { title: 'Source', dataIndex: 'source_module', key: 'source', render: (s: string) => <Tag>{s?.replace(/_/g, ' ')}</Tag> },
        { title: 'Severity', dataIndex: 'severity', key: 'severity', render: (s: string) => <Tag color={sevColors[s]}>{s?.toUpperCase()}</Tag> },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={statusColors[s]}>{s?.replace(/_/g, ' ').toUpperCase()}</Tag> },
        { title: 'Due', dataIndex: 'due_date', key: 'due', render: (d: string) => d ? dayjs(d).format('DD MMM YYYY') : '—' },
        { title: '', key: 'actions', width: 50, render: (_: any, r: any) => (
            <Dropdown menu={{ items: [
                { key: 'edit', icon: <EditOutlined />, label: 'Edit / Update Status', onClick: () => openEdit(r) },
            ] }}><Button type="text" icon={<MoreOutlined />} size="small" /></Dropdown>
        )},
    ];

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
                <Col>
                    <Title level={4} style={{ margin: 0 }}>Issues & Remediation</Title>
                    <Text style={{ color: colors.textSecondary }}>Track and manage vendor issues, findings, and remediation plans</Text>
                </Col>
                <Col>
                    <Space>
                        <Button icon={<ReloadOutlined />} onClick={() => fetchIssues()}>Refresh</Button>
                        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Log Issue</Button>
                    </Space>
                </Col>
            </Row>
            <Card bodyStyle={{ padding: 0 }}>
                <Table dataSource={issues} columns={columns} loading={loading} rowKey="id" size="middle" scroll={{ x: 'max-content' }} />
            </Card>
            <Modal title={editing ? 'Update Issue' : 'Log New Issue'} open={modalOpen} onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} onOk={() => form.submit()} width={600} okText={editing ? 'Update' : 'Log Issue'}>
                <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ severity: 'medium', status: 'open', source_module: 'manual' }}>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="vendor_id" label="Vendor" rules={[{ required: true }]}>
                                <Select placeholder="Select vendor" showSearch optionFilterProp="label" options={vendors.map(v => ({ value: v.id, label: v.legal_name }))} />
                            </Form.Item>
                        </Col>
                        <Col span={12}><Form.Item name="source_module" label="Source"><Select options={sourceOptions} /></Form.Item></Col>
                    </Row>
                    <Form.Item name="title" label="Title" rules={[{ required: true }]}><Input placeholder="Issue title" /></Form.Item>
                    <Form.Item name="description" label="Description"><Input.TextArea rows={3} placeholder="Describe the issue and expected remediation" /></Form.Item>
                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="severity" label="Severity" rules={[{ required: true }]}>
                                <Select options={[{ value: 'critical', label: 'Critical' }, { value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }]} />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="status" label="Status">
                                <Select options={Object.entries(statusColors).map(([k]) => ({ value: k, label: k.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }))} />
                            </Form.Item>
                        </Col>
                        <Col span={8}><Form.Item name="due_date" label="Due Date"><DatePicker style={{ width: '100%' }} /></Form.Item></Col>
                    </Row>
                </Form>
            </Modal>
        </div>
    );
};

export default Issues;
