import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Space, Button, Typography, Row, Col, Badge, Modal, Form, Input, Select, Switch, message, Dropdown } from 'antd';
import { ClusterOutlined, PlusOutlined, ReloadOutlined, EditOutlined, DeleteOutlined, MoreOutlined } from '@ant-design/icons';
import { fourthPartyApi, vendorApi } from '@/services/api';
import { colors } from '@/theme/themeConfig';

const { Title, Text } = Typography;

const typeOptions = [
    { value: 'cloud_infrastructure', label: 'Cloud Infrastructure' }, { value: 'payment_processing', label: 'Payment Processing' },
    { value: 'data_analytics', label: 'Data Analytics' }, { value: 'security_services', label: 'Security Services' },
    { value: 'cdn', label: 'CDN / Content Delivery' }, { value: 'communication', label: 'Communication' },
    { value: 'ai_ml', label: 'AI / Machine Learning' }, { value: 'other', label: 'Other' },
];

const FourthParty: React.FC = () => {
    const [records, setRecords] = useState<any[]>([]);
    const [vendors, setVendors] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<any>(null);
    const [form] = Form.useForm();

    const fetchRecords = async (page = 1) => {
        setLoading(true);
        try { const res = await fourthPartyApi.list({ page: String(page) }); setRecords(res.data || []); }
        catch (err) { console.error(err); } finally { setLoading(false); }
    };
    const fetchVendors = async () => {
        try { const res = await vendorApi.list({ per_page: '100' }); setVendors(res.data || []); } catch {}
    };

    useEffect(() => { fetchRecords(); fetchVendors(); }, []);

    const openCreate = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
    const openEdit = (record: any) => { setEditing(record); form.setFieldsValue(record); setModalOpen(true); };

    const handleSubmit = async (values: any) => {
        try {
            if (editing) { await fourthPartyApi.update(editing.id, values); message.success('Sub-processor updated'); }
            else { await fourthPartyApi.create(values); message.success('Sub-processor added'); }
            setModalOpen(false); form.resetFields(); setEditing(null); fetchRecords();
        } catch (err: any) { message.error(err.message); }
    };

    const handleDelete = (id: string) => {
        Modal.confirm({ title: 'Remove Sub-Processor', content: 'Are you sure you want to remove this sub-processor?',
            okText: 'Remove', okType: 'danger',
            onOk: async () => { await fourthPartyApi.delete(id); message.success('Sub-processor removed'); fetchRecords(); },
        });
    };

    const columns = [
        { title: 'Sub-Vendor', dataIndex: 'sub_vendor_name', key: 'name', render: (t: string) => <Text strong>{t}</Text> },
        { title: 'Primary Vendor', key: 'vendor', render: (_: any, r: any) => r.vendor?.legal_name || '—' },
        { title: 'Type', dataIndex: 'sub_vendor_type', key: 'type', render: (t: string) => <Tag>{t?.replace(/_/g, ' ')}</Tag> },
        { title: 'Services', dataIndex: 'services_provided', key: 'services', ellipsis: true },
        { title: 'Country', dataIndex: 'country_code', key: 'country' },
        { title: 'Material', dataIndex: 'is_material', key: 'material', render: (v: boolean) => <Badge status={v ? 'error' : 'default'} text={v ? 'Material' : 'Non-material'} /> },
        { title: 'NDPA', dataIndex: 'ndpa_compliant', key: 'ndpa', render: (v: boolean) => <Tag color={v ? 'green' : 'orange'}>{v ? 'Compliant' : 'Pending'}</Tag> },
        { title: 'CBN', dataIndex: 'notified_cbn_at', key: 'cbn', render: (d: string) => d ? <Tag color="green">Notified</Tag> : <Tag>Not Notified</Tag> },
        { title: '', key: 'actions', width: 50, render: (_: any, r: any) => (
            <Dropdown menu={{ items: [
                { key: 'edit', icon: <EditOutlined />, label: 'Edit', onClick: () => openEdit(r) },
                { type: 'divider' },
                { key: 'delete', icon: <DeleteOutlined />, label: 'Remove', danger: true, onClick: () => handleDelete(r.id) },
            ] }}><Button type="text" icon={<MoreOutlined />} size="small" /></Dropdown>
        )},
    ];

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
                <Col>
                    <Title level={4} style={{ margin: 0 }}>4th Party Risk Management</Title>
                    <Text style={{ color: colors.textSecondary }}>Sub-processor mapping, concentration risk, and NDPA compliance</Text>
                </Col>
                <Col>
                    <Space>
                        <Button icon={<ReloadOutlined />} onClick={() => fetchRecords()}>Refresh</Button>
                        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Add Sub-Processor</Button>
                    </Space>
                </Col>
            </Row>
            <Card bodyStyle={{ padding: 0 }}>
                <Table dataSource={records} columns={columns} loading={loading} rowKey="id" size="middle" scroll={{ x: 'max-content' }} />
            </Card>
            <Modal title={editing ? 'Edit Sub-Processor' : 'Add Sub-Processor'} open={modalOpen} onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} onOk={() => form.submit()} width={600} okText={editing ? 'Update' : 'Add'}>
                <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ country_code: 'NG', is_material: false, ndpa_compliant: false }}>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="vendor_id" label="Primary Vendor" rules={[{ required: true }]}>
                                <Select placeholder="Select vendor" showSearch optionFilterProp="label" options={vendors.map(v => ({ value: v.id, label: v.legal_name }))} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="sub_vendor_name" label="Sub-Processor Name" rules={[{ required: true }]}>
                                <Input placeholder="e.g., AWS, Google Cloud" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="sub_vendor_type" label="Type" rules={[{ required: true }]}>
                                <Select placeholder="Select type" options={typeOptions} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="country_code" label="Country Code">
                                <Input placeholder="e.g., US, NG, GB" maxLength={2} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="services_provided" label="Services Provided" rules={[{ required: true }]}>
                        <Input.TextArea rows={2} placeholder="Describe services this sub-processor provides" />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={8}><Form.Item name="is_material" label="Material Sub-Processor" valuePropName="checked"><Switch /></Form.Item></Col>
                        <Col span={8}><Form.Item name="ndpa_compliant" label="NDPA Compliant" valuePropName="checked"><Switch /></Form.Item></Col>
                    </Row>
                </Form>
            </Modal>
        </div>
    );
};

export default FourthParty;
