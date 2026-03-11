import React, { useEffect, useState, useCallback } from 'react';
import {
    Card, Table, Tag, Space, Button, Input, Select, Typography, Row, Col,
    Dropdown, Modal, Form, message, Tooltip, Badge, Steps, Switch, Divider,
} from 'antd';
import {
    PlusOutlined, SearchOutlined, FilterOutlined, ExportOutlined,
    EyeOutlined, EditOutlined, DeleteOutlined, MoreOutlined,
    BankOutlined, ReloadOutlined, CheckCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { vendorApi } from '@/services/api';
import { colors } from '@/theme/themeConfig';

const { Title, Text } = Typography;

const tierColors: Record<string, string> = {
    critical: 'red', high: 'orange', medium: 'gold', low: 'green',
};

const statusColors: Record<string, string> = {
    prospect: 'default', due_diligence: 'processing', approved: 'cyan',
    active: 'green', under_review: 'orange', suspended: 'red',
    offboarding: 'volcano', archived: 'default',
};

const typeLabels: Record<string, string> = {
    it_cloud: 'IT / Cloud', outsourcing: 'Outsourcing', professional: 'Professional',
    payment: 'Payment', critical_infra: 'Critical Infra', other: 'Other',
};

const VendorList: React.FC = () => {
    const [vendors, setVendors] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ current: 1, pageSize: 15, total: 0 });
    const [filters, setFilters] = useState<Record<string, string>>({});
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [wizardStep, setWizardStep] = useState(0);
    const [form] = Form.useForm();
    const navigate = useNavigate();

    const fetchVendors = useCallback(async (page = 1) => {
        setLoading(true);
        try {
            const params: Record<string, string> = {
                page: String(page),
                per_page: String(pagination.pageSize),
                ...filters,
            };
            if (search) params.search = search;

            const res = await vendorApi.list(params);
            setVendors(res.data);
            setPagination({
                current: res.meta.current_page,
                pageSize: res.meta.per_page,
                total: res.meta.total,
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [filters, search, pagination.pageSize]);

    useEffect(() => {
        fetchVendors();
    }, [fetchVendors]);

    const handleCreate = async (values: any) => {
        try {
            await vendorApi.create(values);
            message.success('Vendor onboarded successfully');
            setModalOpen(false);
            form.resetFields();
            setWizardStep(0);
            fetchVendors();
        } catch (err: any) {
            message.error(err.message || 'Failed to create vendor');
        }
    };

    const handleDelete = async (ulid: string) => {
        Modal.confirm({
            title: 'Archive Vendor',
            content: 'Are you sure you want to archive this vendor?',
            okText: 'Archive',
            okType: 'danger',
            onOk: async () => {
                await vendorApi.delete(ulid);
                message.success('Vendor archived');
                fetchVendors();
            },
        });
    };

    const columns = [
        {
            title: 'Vendor',
            key: 'vendor',
            render: (_: any, record: any) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                        width: 40, height: 40, borderRadius: 8,
                        background: `${colors.primary}10`, display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        color: colors.primary, fontWeight: 600, fontSize: 14,
                    }}>
                        {record.legal_name?.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <Text strong style={{ display: 'block', cursor: 'pointer' }}
                            onClick={() => navigate(`/vendors/${record.id}`)}>
                            {record.legal_name}
                        </Text>
                        {record.trading_name && (
                            <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                                {record.trading_name}
                            </Text>
                        )}
                    </div>
                </div>
            ),
            width: 280,
        },
        {
            title: 'Type',
            dataIndex: 'vendor_type',
            key: 'type',
            render: (type: string) => <Tag>{typeLabels[type] || type}</Tag>,
            width: 140,
        },
        {
            title: 'Criticality',
            dataIndex: 'criticality_tier',
            key: 'tier',
            render: (tier: string) => (
                <Tag color={tierColors[tier]}>{tier?.toUpperCase()}</Tag>
            ),
            width: 120,
        },
        {
            title: 'Status',
            dataIndex: 'lifecycle_status',
            key: 'status',
            render: (status: string) => (
                <Tag color={statusColors[status]}>
                    {status?.replace('_', ' ').toUpperCase()}
                </Tag>
            ),
            width: 140,
        },
        {
            title: 'Risk Score',
            dataIndex: 'ai_risk_score',
            key: 'risk',
            render: (score: number, record: any) => score ? (
                <Space>
                    <span style={{
                        fontFamily: "'Roboto Mono', monospace",
                        fontWeight: 600,
                        color: tierColors[record.ai_risk_tier] === 'red' ? colors.error
                            : tierColors[record.ai_risk_tier] === 'orange' ? colors.warning
                            : tierColors[record.ai_risk_tier] === 'gold' ? colors.accent
                            : colors.secondary,
                    }}>
                        {Number(score).toFixed(1)}
                    </span>
                    <Tag color={tierColors[record.ai_risk_tier]} style={{ fontSize: 10 }}>
                        {record.ai_risk_tier?.toUpperCase()}
                    </Tag>
                </Space>
            ) : <Text style={{ color: colors.textSecondary }}>—</Text>,
            width: 150,
            sorter: true,
        },
        {
            title: 'Country',
            dataIndex: 'country_of_incorporation',
            key: 'country',
            width: 80,
            render: (code: string) => <Text>{code}</Text>,
        },
        {
            title: 'Flags',
            key: 'flags',
            render: (_: any, record: any) => (
                <Space size={4}>
                    {record.is_material_outsourcing && (
                        <Tooltip title="Material Outsourcing (CBN)">
                            <Badge status="error" text="" />
                        </Tooltip>
                    )}
                    {record.is_ndpa_data_processor && (
                        <Tooltip title="NDPA Data Processor">
                            <Badge status="warning" text="" />
                        </Tooltip>
                    )}
                    {record.is_amlcft_obligated && (
                        <Tooltip title="AML/CFT Obligated">
                            <Badge status="processing" text="" />
                        </Tooltip>
                    )}
                </Space>
            ),
            width: 80,
        },
        {
            title: '',
            key: 'actions',
            width: 50,
            render: (_: any, record: any) => (
                <Dropdown menu={{
                    items: [
                        { key: 'view', icon: <EyeOutlined />, label: 'View Details', onClick: () => navigate(`/vendors/${record.id}`) },
                        { key: 'edit', icon: <EditOutlined />, label: 'Edit', onClick: () => navigate(`/vendors/${record.id}`) },
                        { type: 'divider' },
                        { key: 'delete', icon: <DeleteOutlined />, label: 'Archive', danger: true, onClick: () => handleDelete(record.id) },
                    ],
                }}>
                    <Button type="text" icon={<MoreOutlined />} size="small" />
                </Dropdown>
            ),
        },
    ];

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
                <Col>
                    <Title level={4} style={{ margin: 0 }}>Vendor Registry</Title>
                    <Text style={{ color: colors.textSecondary }}>
                        Manage third-party vendor relationships and risk profiles
                    </Text>
                </Col>
                <Col>
                    <Space>
                        <Button icon={<ReloadOutlined />} onClick={() => fetchVendors()}>
                            Refresh
                        </Button>
                        <Button icon={<ExportOutlined />}>Export</Button>
                        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
                            Add Vendor
                        </Button>
                    </Space>
                </Col>
            </Row>

            <Card bodyStyle={{ padding: 0 }}>
                {/* Filters Bar */}
                <div style={{ padding: '16px 20px', borderBottom: '1px solid #f0f0f0', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <Input
                        placeholder="Search vendors..."
                        prefix={<SearchOutlined />}
                        style={{ width: 260 }}
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        onPressEnter={() => fetchVendors()}
                        allowClear
                    />
                    <Select
                        placeholder="Vendor Type"
                        style={{ width: 160 }}
                        allowClear
                        onChange={v => setFilters(f => ({ ...f, vendor_type: v }))}
                        options={Object.entries(typeLabels).map(([k, v]) => ({ value: k, label: v }))}
                    />
                    <Select
                        placeholder="Criticality"
                        style={{ width: 140 }}
                        allowClear
                        onChange={v => setFilters(f => ({ ...f, criticality_tier: v }))}
                        options={[
                            { value: 'critical', label: 'Critical' },
                            { value: 'high', label: 'High' },
                            { value: 'medium', label: 'Medium' },
                            { value: 'low', label: 'Low' },
                        ]}
                    />
                    <Select
                        placeholder="Status"
                        style={{ width: 160 }}
                        allowClear
                        onChange={v => setFilters(f => ({ ...f, lifecycle_status: v }))}
                        options={Object.entries(statusColors).map(([k]) => ({
                            value: k,
                            label: k.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
                        }))}
                    />
                </div>

                <Table
                    dataSource={vendors}
                    columns={columns}
                    loading={loading}
                    rowKey="id"
                    pagination={{
                        ...pagination,
                        showSizeChanger: true,
                        showTotal: (total) => `${total} vendors`,
                        onChange: (page) => fetchVendors(page),
                    }}
                    size="middle"
                    style={{ overflow: 'auto' }}
                />
            </Card>

            {/* Create Vendor Wizard Modal */}
            <Modal
                title="Vendor Onboarding Wizard"
                open={modalOpen}
                onCancel={() => { setModalOpen(false); form.resetFields(); setWizardStep(0); }}
                width={720}
                footer={
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Button onClick={() => { setModalOpen(false); form.resetFields(); setWizardStep(0); }}>Cancel</Button>
                        <Space>
                            {wizardStep > 0 && <Button onClick={() => setWizardStep(s => s - 1)}>Back</Button>}
                            {wizardStep < 3 ? (
                                <Button type="primary" onClick={async () => {
                                    try {
                                        const stepFields: string[][] = [
                                            ['legal_name', 'vendor_type'],
                                            ['cac_registration_no', 'country_of_incorporation'],
                                            [],
                                            [],
                                        ];
                                        if (stepFields[wizardStep].length > 0) {
                                            await form.validateFields(stepFields[wizardStep]);
                                        }
                                        setWizardStep(s => s + 1);
                                    } catch {}
                                }}>Next</Button>
                            ) : (
                                <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => form.submit()}>Create Vendor</Button>
                            )}
                        </Space>
                    </div>
                }
            >
                <Steps
                    current={wizardStep}
                    size="small"
                    style={{ marginBottom: 24 }}
                    items={[
                        { title: 'Basic Info' },
                        { title: 'Registration' },
                        { title: 'Regulatory' },
                        { title: 'Contact' },
                    ]}
                />

                <Form form={form} layout="vertical" onFinish={handleCreate} initialValues={{ country_of_incorporation: 'NG', criticality_tier: 'low' }}>
                    {/* Step 1: Basic Information */}
                    <div style={{ display: wizardStep === 0 ? 'block' : 'none' }}>
                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item name="legal_name" label="Legal Name" rules={[{ required: true, message: 'Legal name is required' }]}>
                                    <Input placeholder="CAC-registered legal name" />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item name="trading_name" label="Trading Name">
                                    <Input placeholder="Brand or trading name" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item name="vendor_type" label="Vendor Type" rules={[{ required: true, message: 'Select vendor type' }]}>
                                    <Select placeholder="Select type" options={Object.entries(typeLabels).map(([k, v]) => ({ value: k, label: v }))} />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item name="criticality_tier" label="Criticality Tier">
                                    <Select options={[
                                        { value: 'critical', label: 'Critical' },
                                        { value: 'high', label: 'High' },
                                        { value: 'medium', label: 'Medium' },
                                        { value: 'low', label: 'Low' },
                                    ]} />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Form.Item name="description" label="Description">
                            <Input.TextArea rows={3} placeholder="Brief description of vendor services" />
                        </Form.Item>
                    </div>

                    {/* Step 2: Registration & Compliance */}
                    <div style={{ display: wizardStep === 1 ? 'block' : 'none' }}>
                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item name="cac_registration_no" label="CAC Registration Number">
                                    <Input placeholder="e.g., RC456789" />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item name="tin" label="Tax Identification Number (TIN)">
                                    <Input placeholder="FIRS TIN" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item name="cbn_vendor_code" label="CBN Vendor Code">
                                    <Input placeholder="If applicable" />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item name="country_of_incorporation" label="Country of Incorporation">
                                    <Input placeholder="ISO 2-letter code" maxLength={2} />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Form.Item name="website" label="Website">
                            <Input placeholder="https://vendor-website.com" />
                        </Form.Item>
                    </div>

                    {/* Step 3: Regulatory Flags */}
                    <div style={{ display: wizardStep === 2 ? 'block' : 'none' }}>
                        <Card size="small" title="Nigerian Regulatory Flags" style={{ marginBottom: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                                <div>
                                    <Text strong>Material Outsourcing (CBN)</Text>
                                    <div><Text type="secondary" style={{ fontSize: 12 }}>Subject to CBN TPRM Framework prior notification requirements</Text></div>
                                </div>
                                <Form.Item name="is_material_outsourcing" valuePropName="checked" noStyle><Switch /></Form.Item>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                                <div>
                                    <Text strong>NDPA Data Processor</Text>
                                    <div><Text type="secondary" style={{ fontSize: 12 }}>Processes personal data under NDPA 2023 / NDPR</Text></div>
                                </div>
                                <Form.Item name="is_ndpa_data_processor" valuePropName="checked" noStyle><Switch /></Form.Item>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                                <div>
                                    <Text strong>NDPA DPA Attached</Text>
                                    <div><Text type="secondary" style={{ fontSize: 12 }}>Data Processing Agreement/Addendum is in place</Text></div>
                                </div>
                                <Form.Item name="ndpa_dpa_attached" valuePropName="checked" noStyle><Switch /></Form.Item>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0' }}>
                                <div>
                                    <Text strong>AML/CFT Obligated</Text>
                                    <div><Text type="secondary" style={{ fontSize: 12 }}>Subject to NFIU reporting obligations</Text></div>
                                </div>
                                <Form.Item name="is_amlcft_obligated" valuePropName="checked" noStyle><Switch /></Form.Item>
                            </div>
                        </Card>
                        <Form.Item name="lifecycle_status" label="Initial Status" initialValue="prospect">
                            <Select options={[
                                { value: 'prospect', label: 'Prospect' },
                                { value: 'due_diligence', label: 'Due Diligence' },
                                { value: 'active', label: 'Active' },
                            ]} />
                        </Form.Item>
                    </div>

                    {/* Step 4: Contact Information */}
                    <div style={{ display: wizardStep === 3 ? 'block' : 'none' }}>
                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item name="primary_contact_name" label="Primary Contact Name">
                                    <Input placeholder="Full name" />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item name="primary_contact_email" label="Primary Contact Email" rules={[{ type: 'email', message: 'Enter a valid email' }]}>
                                    <Input placeholder="email@vendor.com" />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Form.Item name="primary_contact_phone" label="Primary Contact Phone">
                            <Input placeholder="+234..." />
                        </Form.Item>
                        <Divider />
                        <Card size="small" style={{ background: '#f9fafb' }}>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                                After creating this vendor, you can add additional contacts, documents, and initiate due diligence questionnaires from the vendor detail page.
                            </Text>
                        </Card>
                    </div>
                </Form>
            </Modal>
        </div>
    );
};

export default VendorList;
