import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Space, Button, Typography, Row, Col, Modal, Form, Input, Select, InputNumber, DatePicker, Switch, message, Dropdown } from 'antd';
import { PlusOutlined, ReloadOutlined, EditOutlined, DeleteOutlined, MoreOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { contractApi, vendorApi } from '@/services/api';
import { colors } from '@/theme/themeConfig';

const { Title, Text } = Typography;

const statusColors: Record<string, string> = {
    draft: 'default', active: 'green', expired: 'red', terminated: 'volcano', renewed: 'blue',
};

const typeLabels: Record<string, string> = {
    master_service: 'Master Service', outsourcing: 'Outsourcing', data_processing: 'Data Processing',
    nda: 'NDA', sla: 'SLA', license: 'License', consulting: 'Consulting', other: 'Other',
};

const Contracts: React.FC = () => {
    const [contracts, setContracts] = useState<any[]>([]);
    const [vendors, setVendors] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<any>(null);
    const [form] = Form.useForm();

    const fetchContracts = async (page = 1) => {
        setLoading(true);
        try { const res = await contractApi.list({ page: String(page) }); setContracts(res.data || []); }
        catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const fetchVendors = async () => {
        try { const res = await vendorApi.list({ per_page: '100' }); setVendors(res.data || []); } catch {}
    };

    useEffect(() => { fetchContracts(); fetchVendors(); }, []);

    const openCreate = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
    const openEdit = (record: any) => {
        setEditing(record);
        form.setFieldsValue({
            ...record,
            start_date: record.start_date ? dayjs(record.start_date) : null,
            end_date: record.end_date ? dayjs(record.end_date) : null,
            total_value_naira: record.value_kobo ? record.value_kobo / 100 : null,
        });
        setModalOpen(true);
    };

    const handleSubmit = async (values: any) => {
        try {
            const data: any = {
                ...values,
                start_date: values.start_date?.format('YYYY-MM-DD'),
                end_date: values.end_date?.format('YYYY-MM-DD'),
                value_kobo: values.total_value_naira ? Math.round(values.total_value_naira * 100) : null,
            };
            delete data.total_value_naira;
            if (editing) { await contractApi.update(editing.id, data); message.success('Contract updated'); }
            else { await contractApi.create(data); message.success('Contract created'); }
            setModalOpen(false); form.resetFields(); setEditing(null); fetchContracts();
        } catch (err: any) { message.error(err.message); }
    };

    const handleDelete = (id: string) => {
        Modal.confirm({ title: 'Delete Contract', content: 'Are you sure?', okText: 'Delete', okType: 'danger',
            onOk: async () => { await contractApi.delete(id); message.success('Contract deleted'); fetchContracts(); },
        });
    };

    const formatNaira = (kobo: number) => {
        if (!kobo) return '—';
        return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(kobo / 100);
    };

    const columns = [
        { title: 'Title', dataIndex: 'title', key: 'title', render: (t: string) => <Text strong>{t}</Text> },
        { title: 'Vendor', key: 'vendor', render: (_: any, r: any) => r.vendor?.legal_name || '—' },
        { title: 'Type', dataIndex: 'contract_type', key: 'type', render: (t: string) => <Tag>{typeLabels[t] || t}</Tag> },
        { title: 'Value', dataIndex: 'value_kobo', key: 'value', render: (v: number) => <Text style={{ fontFamily: "'Roboto Mono', monospace" }}>{formatNaira(v)}</Text> },
        { title: 'Start', dataIndex: 'start_date', key: 'start', render: (d: string) => d ? dayjs(d).format('DD MMM YYYY') : '—' },
        { title: 'End', dataIndex: 'end_date', key: 'end', render: (d: string) => d ? dayjs(d).format('DD MMM YYYY') : '—' },
        { title: 'CBN', dataIndex: 'cbn_clauses_verified', key: 'cbn', render: (v: boolean) => <Tag color={v ? 'green' : 'orange'}>{v ? 'Verified' : 'Pending'}</Tag> },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={statusColors[s] || 'default'}>{s?.toUpperCase()}</Tag> },
        { title: '', key: 'actions', width: 50, render: (_: any, r: any) => (
            <Dropdown menu={{ items: [
                { key: 'edit', icon: <EditOutlined />, label: 'Edit', onClick: () => openEdit(r) },
                { type: 'divider' },
                { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true, onClick: () => handleDelete(r.id) },
            ] }}><Button type="text" icon={<MoreOutlined />} size="small" /></Dropdown>
        )},
    ];

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
                <Col>
                    <Title level={4} style={{ margin: 0 }}>Contracts & SLA Management</Title>
                    <Text style={{ color: colors.textSecondary }}>Contract repository, SLA tracking, and CBN clause verification</Text>
                </Col>
                <Col>
                    <Space>
                        <Button icon={<ReloadOutlined />} onClick={() => fetchContracts()}>Refresh</Button>
                        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Add Contract</Button>
                    </Space>
                </Col>
            </Row>
            <Card bodyStyle={{ padding: 0 }}>
                <Table dataSource={contracts} columns={columns} loading={loading} rowKey="id" size="middle" scroll={{ x: 'max-content' }} />
            </Card>
            <Modal title={editing ? 'Edit Contract' : 'New Contract'} open={modalOpen} onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} onOk={() => form.submit()} width={640} okText={editing ? 'Update' : 'Create'}>
                <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ status: 'draft', currency: 'NGN' }}>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="vendor_id" label="Vendor" rules={[{ required: true }]}>
                                <Select placeholder="Select vendor" showSearch optionFilterProp="label" options={vendors.map(v => ({ value: v.id, label: v.legal_name }))} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="contract_type" label="Contract Type" rules={[{ required: true }]}>
                                <Select placeholder="Select type" options={Object.entries(typeLabels).map(([k, v]) => ({ value: k, label: v }))} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="title" label="Title" rules={[{ required: true }]}><Input placeholder="Contract title" /></Form.Item>
                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="total_value_naira" label="Value (NGN)">
                                <InputNumber style={{ width: '100%' }} min={0} placeholder="Naira" formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={v => v?.replace(/,/g, '') as any} />
                            </Form.Item>
                        </Col>
                        <Col span={8}><Form.Item name="start_date" label="Start Date" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item></Col>
                        <Col span={8}><Form.Item name="end_date" label="End Date" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item></Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="status" label="Status">
                                <Select options={Object.entries(statusColors).map(([k]) => ({ value: k, label: k.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }))} />
                            </Form.Item>
                        </Col>
                        <Col span={4}><Form.Item name="auto_renew" label="Auto Renew" valuePropName="checked"><Switch /></Form.Item></Col>
                        <Col span={6}><Form.Item name="cbn_clauses_verified" label="CBN Verified" valuePropName="checked"><Switch /></Form.Item></Col>
                        <Col span={6}><Form.Item name="ndpa_dpa_attached" label="NDPA DPA" valuePropName="checked"><Switch /></Form.Item></Col>
                    </Row>
                </Form>
            </Modal>
        </div>
    );
};

export default Contracts;
