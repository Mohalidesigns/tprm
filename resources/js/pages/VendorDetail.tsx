import React, { useEffect, useState } from 'react';
import {
    Card, Descriptions, Tag, Space, Button, Typography, Row, Col,
    Tabs, Progress, Spin, Table, Statistic, Badge, Divider, List, Modal,
    Form, Input, Select, Upload, message,
} from 'antd';
import {
    ArrowLeftOutlined, EditOutlined, SafetyCertificateOutlined,
    FileProtectOutlined, ExclamationCircleOutlined, BankOutlined,
    PhoneOutlined, MailOutlined, LinkOutlined,
    ClusterOutlined, AlertOutlined, PlusOutlined, DeleteOutlined,
    UserOutlined, FileTextOutlined, RobotOutlined, UploadOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { vendorApi, assessmentApi, contractApi, issueApi, alertApi, aiApi } from '@/services/api';
import { colors } from '@/theme/themeConfig';

const { Title, Text, Paragraph } = Typography;

const tierColors: Record<string, string> = {
    critical: '#C53030', high: '#DD6B20', medium: '#D4AF37', low: '#2D7D46',
};

const tierTagColors: Record<string, string> = {
    critical: 'red', high: 'orange', medium: 'gold', low: 'green',
};

const statusColors: Record<string, string> = {
    prospect: 'default', due_diligence: 'processing', approved: 'cyan',
    active: 'green', under_review: 'orange', suspended: 'red',
    offboarding: 'volcano', archived: 'default',
};

const assessmentStatusColors: Record<string, string> = {
    draft: 'default', in_progress: 'processing', completed: 'green', approved: 'cyan',
};

const issueStatusColors: Record<string, string> = {
    open: 'red', in_progress: 'processing', resolved: 'green', closed: 'default', accepted: 'cyan',
};

const alertStatusColors: Record<string, string> = {
    active: 'red', acknowledged: 'orange', resolved: 'green', dismissed: 'default',
};

const sevColors: Record<string, string> = { critical: 'red', high: 'orange', medium: 'gold', low: 'green' };

const VendorDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [vendor, setVendor] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [assessments, setAssessments] = useState<any[]>([]);
    const [contracts, setContracts] = useState<any[]>([]);
    const [issues, setIssues] = useState<any[]>([]);
    const [alerts, setAlerts] = useState<any[]>([]);
    const [documents, setDocuments] = useState<any[]>([]);
    const [contacts, setContacts] = useState<any[]>([]);
    const [tabLoading, setTabLoading] = useState<Record<string, boolean>>({});
    const [scoring, setScoring] = useState(false);
    const [contactModal, setContactModal] = useState(false);
    const [docModal, setDocModal] = useState(false);
    const [editModal, setEditModal] = useState(false);
    const [contactForm] = Form.useForm();
    const [docForm] = Form.useForm();
    const [editForm] = Form.useForm();

    const fetchVendor = () => {
        if (!id) return;
        vendorApi.get(id)
            .then(res => setVendor(res.data))
            .catch(err => { console.error(err); navigate('/vendors'); })
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchVendor(); }, [id, navigate]);

    const loadTabData = (key: string) => {
        if (!id) return;
        if (key === 'risk' && assessments.length === 0) {
            setTabLoading(p => ({ ...p, risk: true }));
            assessmentApi.list({ vendor_id: id }).then(res => setAssessments(res.data || []))
                .catch(console.error).finally(() => setTabLoading(p => ({ ...p, risk: false })));
        }
        if (key === 'contracts' && contracts.length === 0) {
            setTabLoading(p => ({ ...p, contracts: true }));
            contractApi.list({ vendor_id: id }).then(res => setContracts(res.data || []))
                .catch(console.error).finally(() => setTabLoading(p => ({ ...p, contracts: false })));
        }
        if (key === 'issues' && issues.length === 0) {
            setTabLoading(p => ({ ...p, issues: true }));
            issueApi.list({ vendor_id: id }).then(res => setIssues(res.data || []))
                .catch(console.error).finally(() => setTabLoading(p => ({ ...p, issues: false })));
        }
        if (key === 'alerts' && alerts.length === 0) {
            setTabLoading(p => ({ ...p, alerts: true }));
            alertApi.list({ vendor_id: id }).then(res => setAlerts(res.data || []))
                .catch(console.error).finally(() => setTabLoading(p => ({ ...p, alerts: false })));
        }
        if (key === 'documents' && documents.length === 0) {
            setTabLoading(p => ({ ...p, documents: true }));
            vendorApi.documents(id).then(res => setDocuments(res.data || []))
                .catch(console.error).finally(() => setTabLoading(p => ({ ...p, documents: false })));
        }
        if (key === 'contacts' && contacts.length === 0) {
            setTabLoading(p => ({ ...p, contacts: true }));
            vendorApi.contacts(id).then(res => setContacts(res.data || []))
                .catch(console.error).finally(() => setTabLoading(p => ({ ...p, contacts: false })));
        }
    };

    const handleAiScore = async () => {
        if (!id) return;
        setScoring(true);
        try {
            await aiApi.scoreVendor(id);
            message.success('AI risk score generated');
            fetchVendor();
        } catch (err: any) { message.error(err.message); }
        finally { setScoring(false); }
    };

    const handleAddContact = async (values: any) => {
        if (!id) return;
        try {
            await vendorApi.addContact(id, values);
            message.success('Contact added');
            setContactModal(false);
            contactForm.resetFields();
            setContacts([]);
            loadTabData('contacts');
        } catch (err: any) { message.error(err.message); }
    };

    const handleDeleteContact = async (contactId: number) => {
        if (!id) return;
        try {
            await vendorApi.deleteContact(id, contactId);
            message.success('Contact removed');
            setContacts(prev => prev.filter(c => c.id !== contactId));
        } catch (err: any) { message.error(err.message); }
    };

    const handleAddDoc = async (values: any) => {
        if (!id) return;
        try {
            const formData = new FormData();
            formData.append('title', values.title);
            formData.append('document_type', values.document_type);
            if (values.file?.[0]?.originFileObj) {
                formData.append('file', values.file[0].originFileObj);
            }
            if (values.expiry_date) formData.append('expiry_date', values.expiry_date);
            await vendorApi.uploadDocument(id, formData);
            message.success('Document uploaded');
            setDocModal(false);
            docForm.resetFields();
            setDocuments([]);
            loadTabData('documents');
        } catch (err: any) { message.error(err.message); }
    };

    const handleDeleteDoc = async (docId: number) => {
        if (!id) return;
        try {
            await vendorApi.deleteDocument(id, docId);
            message.success('Document removed');
            setDocuments(prev => prev.filter(d => d.id !== docId));
        } catch (err: any) { message.error(err.message); }
    };

    const openEditVendor = () => {
        editForm.setFieldsValue({
            legal_name: vendor.legal_name,
            trading_name: vendor.trading_name,
            vendor_type: vendor.vendor_type,
            criticality_tier: vendor.criticality_tier,
            lifecycle_status: vendor.lifecycle_status,
            cac_registration_no: vendor.cac_registration_no,
            cbn_vendor_code: vendor.cbn_vendor_code,
            tin: vendor.tin,
            country_of_incorporation: vendor.country_of_incorporation,
            website: vendor.website,
            description: vendor.description,
            is_material_outsourcing: vendor.is_material_outsourcing,
            is_ndpa_data_processor: vendor.is_ndpa_data_processor,
            is_amlcft_obligated: vendor.is_amlcft_obligated,
            primary_contact_name: vendor.primary_contact_name,
            primary_contact_email: vendor.primary_contact_email,
            primary_contact_phone: vendor.primary_contact_phone,
        });
        setEditModal(true);
    };

    const handleEditVendor = async (values: any) => {
        if (!id) return;
        try {
            await vendorApi.update(id, values);
            message.success('Vendor updated');
            setEditModal(false);
            fetchVendor();
        } catch (err: any) { message.error(err.message); }
    };

    if (loading) {
        return <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}><Spin size="large" /></div>;
    }

    if (!vendor) return null;

    const riskScore = vendor.ai_risk_score ? Number(vendor.ai_risk_score) : null;
    const riskColor = tierColors[vendor.ai_risk_tier] || colors.primary;

    const assessmentColumns = [
        { title: 'Assessment', dataIndex: 'title', key: 'title', render: (t: string) => <Text strong>{t}</Text> },
        { title: 'Type', dataIndex: 'assessment_type', key: 'type', render: (t: string) => <Tag>{t?.replace(/_/g, ' ')}</Tag> },
        { title: 'Score', dataIndex: 'overall_score', key: 'score', render: (s: number) => (
            <Text style={{ fontFamily: "'Roboto Mono', monospace", fontWeight: 600, color: s >= 65 ? colors.error : s >= 40 ? colors.warning : colors.secondary }}>{s ?? '—'}</Text>
        )},
        { title: 'Tier', dataIndex: 'risk_tier', key: 'tier', render: (t: string) => t ? <Tag color={tierTagColors[t]}>{t?.toUpperCase()}</Tag> : '—' },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={assessmentStatusColors[s]}>{s?.replace(/_/g, ' ').toUpperCase()}</Tag> },
        { title: 'Date', dataIndex: 'assessment_date', key: 'date', render: (d: string) => d ? dayjs(d).format('DD MMM YYYY') : '—' },
    ];

    const contractColumns = [
        { title: 'Contract', dataIndex: 'title', key: 'title', render: (t: string) => <Text strong>{t}</Text> },
        { title: 'Type', dataIndex: 'contract_type', key: 'type', render: (t: string) => <Tag>{t?.replace(/_/g, ' ')}</Tag> },
        { title: 'Value', dataIndex: 'total_value_kobo', key: 'value', render: (v: number) => v ? `NGN ${(v / 100).toLocaleString()}` : '—' },
        { title: 'Start', dataIndex: 'start_date', key: 'start', render: (d: string) => d ? dayjs(d).format('DD MMM YYYY') : '—' },
        { title: 'End', dataIndex: 'end_date', key: 'end', render: (d: string) => d ? dayjs(d).format('DD MMM YYYY') : '—' },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={s === 'active' ? 'green' : s === 'expired' ? 'red' : 'default'}>{s?.toUpperCase()}</Tag> },
    ];

    const issueColumns = [
        { title: 'Issue', dataIndex: 'title', key: 'title', render: (t: string) => <Text strong>{t}</Text> },
        { title: 'Severity', dataIndex: 'severity', key: 'severity', render: (s: string) => <Tag color={sevColors[s]}>{s?.toUpperCase()}</Tag> },
        { title: 'Category', dataIndex: 'category', key: 'category', render: (c: string) => <Tag>{c?.replace(/_/g, ' ')}</Tag> },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={issueStatusColors[s]}>{s?.replace(/_/g, ' ').toUpperCase()}</Tag> },
        { title: 'Due', dataIndex: 'due_date', key: 'due', render: (d: string) => d ? dayjs(d).format('DD MMM YYYY') : '—' },
    ];

    const alertColumns = [
        { title: 'Alert', dataIndex: 'title', key: 'title', render: (t: string) => <Text strong>{t}</Text> },
        { title: 'Type', dataIndex: 'alert_type', key: 'type', render: (t: string) => <Tag>{t?.replace(/_/g, ' ')}</Tag> },
        { title: 'Severity', dataIndex: 'severity', key: 'severity', render: (s: string) => <Tag color={sevColors[s]}>{s?.toUpperCase()}</Tag> },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={alertStatusColors[s]}>{s?.replace(/_/g, ' ').toUpperCase()}</Tag> },
        { title: 'Date', dataIndex: 'created_at', key: 'date', render: (d: string) => d ? dayjs(d).format('DD MMM YYYY') : '—' },
    ];

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: 20 }}>
                <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/vendors')} style={{ marginBottom: 8 }}>
                    Back to Vendor Registry
                </Button>
                <Row justify="space-between" align="middle">
                    <Col>
                        <Space size={16} align="center">
                            <div style={{
                                width: 56, height: 56, borderRadius: 12,
                                background: `${colors.primary}10`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: colors.primary, fontSize: 22, fontWeight: 700,
                            }}>
                                {vendor.legal_name?.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                                <Title level={4} style={{ margin: 0 }}>{vendor.legal_name}</Title>
                                <Space>
                                    {vendor.trading_name && <Text style={{ color: colors.textSecondary }}>{vendor.trading_name}</Text>}
                                    <Tag color={statusColors[vendor.lifecycle_status]}>{vendor.lifecycle_status_label}</Tag>
                                    <Tag color={tierTagColors[vendor.criticality_tier]}>{vendor.criticality_tier?.toUpperCase()} CRITICALITY</Tag>
                                </Space>
                            </div>
                        </Space>
                    </Col>
                    <Col>
                        <Space>
                            <Button icon={<RobotOutlined />} onClick={handleAiScore} loading={scoring}>AI Score</Button>
                            <Button icon={<EditOutlined />} onClick={openEditVendor}>Edit</Button>
                            <Button type="primary" icon={<SafetyCertificateOutlined />} onClick={() => navigate('/risk-assessments')}>New Assessment</Button>
                        </Space>
                    </Col>
                </Row>
            </div>

            {/* Quick Stats Row */}
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                <Col xs={24} sm={6}>
                    <Card bodyStyle={{ textAlign: 'center', padding: 16 }}>
                        {riskScore !== null ? (
                            <Progress
                                type="dashboard" percent={riskScore} size={90} strokeColor={riskColor}
                                format={pct => (
                                    <div>
                                        <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Roboto Mono', monospace", color: riskColor }}>{pct?.toFixed(1)}</div>
                                        <div style={{ fontSize: 10, color: colors.textSecondary }}>RISK SCORE</div>
                                    </div>
                                )}
                            />
                        ) : (
                            <div style={{ padding: 20 }}><Text style={{ color: colors.textSecondary }}>Not Scored</Text></div>
                        )}
                    </Card>
                </Col>
                <Col xs={24} sm={6}>
                    <Card bodyStyle={{ padding: 16 }}>
                        <Statistic title="Risk Assessments" value={vendor.assessments_count ?? 0} prefix={<SafetyCertificateOutlined />} valueStyle={{ color: colors.primary }} />
                    </Card>
                </Col>
                <Col xs={24} sm={6}>
                    <Card bodyStyle={{ padding: 16 }}>
                        <Statistic title="Active Contracts" value={vendor.contracts_count ?? 0} prefix={<FileProtectOutlined />} valueStyle={{ color: colors.info }} />
                    </Card>
                </Col>
                <Col xs={24} sm={6}>
                    <Card bodyStyle={{ padding: 16 }}>
                        <Statistic title="Open Issues" value={vendor.issues_count ?? 0} prefix={<ExclamationCircleOutlined />}
                            valueStyle={{ color: (vendor.issues_count ?? 0) > 0 ? colors.warning : colors.secondary }} />
                    </Card>
                </Col>
            </Row>

            {/* Detailed Information Tabs */}
            <Card>
                <Tabs defaultActiveKey="overview" onChange={loadTabData} items={[
                    {
                        key: 'overview',
                        label: 'Overview',
                        children: (
                            <Row gutter={24}>
                                <Col xs={24} lg={14}>
                                    <Descriptions title="Vendor Information" column={2} bordered size="small">
                                        <Descriptions.Item label="Legal Name">{vendor.legal_name}</Descriptions.Item>
                                        <Descriptions.Item label="Trading Name">{vendor.trading_name || '—'}</Descriptions.Item>
                                        <Descriptions.Item label="CAC Reg No"><Text style={{ fontFamily: "'Roboto Mono', monospace" }}>{vendor.cac_registration_no || '—'}</Text></Descriptions.Item>
                                        <Descriptions.Item label="CBN Vendor Code"><Text style={{ fontFamily: "'Roboto Mono', monospace" }}>{vendor.cbn_vendor_code || '—'}</Text></Descriptions.Item>
                                        <Descriptions.Item label="TIN">{vendor.tin || '—'}</Descriptions.Item>
                                        <Descriptions.Item label="Type"><Tag>{vendor.vendor_type_label}</Tag></Descriptions.Item>
                                        <Descriptions.Item label="Country">{vendor.country_of_incorporation}</Descriptions.Item>
                                        <Descriptions.Item label="Onboarded">{vendor.onboarded_at ? dayjs(vendor.onboarded_at).format('DD MMM YYYY') : '—'}</Descriptions.Item>
                                        <Descriptions.Item label="Next Review Due">{vendor.next_review_due ? dayjs(vendor.next_review_due).format('DD MMM YYYY') : '—'}</Descriptions.Item>
                                        <Descriptions.Item label="Website">{vendor.website ? <a href={vendor.website} target="_blank" rel="noopener noreferrer"><LinkOutlined /> {vendor.website}</a> : '—'}</Descriptions.Item>
                                    </Descriptions>
                                    {vendor.description && (
                                        <div style={{ marginTop: 16 }}>
                                            <Text strong>Description</Text>
                                            <Paragraph style={{ color: colors.textSecondary, marginTop: 4 }}>{vendor.description}</Paragraph>
                                        </div>
                                    )}
                                </Col>
                                <Col xs={24} lg={10}>
                                    <Card title="Regulatory Flags" size="small" style={{ marginBottom: 16 }}>
                                        <Space direction="vertical" style={{ width: '100%' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Text>Material Outsourcing (CBN)</Text>
                                                <Badge status={vendor.is_material_outsourcing ? 'error' : 'default'} text={vendor.is_material_outsourcing ? 'Yes' : 'No'} />
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Text>NDPA Data Processor</Text>
                                                <Badge status={vendor.is_ndpa_data_processor ? 'warning' : 'default'} text={vendor.is_ndpa_data_processor ? 'Yes' : 'No'} />
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Text>AML/CFT Obligated</Text>
                                                <Badge status={vendor.is_amlcft_obligated ? 'processing' : 'default'} text={vendor.is_amlcft_obligated ? 'Yes' : 'No'} />
                                            </div>
                                        </Space>
                                    </Card>
                                    <Card title="Primary Contact" size="small">
                                        <Space direction="vertical">
                                            {vendor.primary_contact_name && <Text><BankOutlined /> {vendor.primary_contact_name}</Text>}
                                            {vendor.primary_contact_email && <Text><MailOutlined /> {vendor.primary_contact_email}</Text>}
                                            {vendor.primary_contact_phone && <Text><PhoneOutlined /> {vendor.primary_contact_phone}</Text>}
                                        </Space>
                                    </Card>
                                    <Card title="Quick Stats" size="small" style={{ marginTop: 16 }}>
                                        <Row gutter={8}>
                                            <Col span={8}><Statistic title="Documents" value={vendor.documents_count ?? 0} valueStyle={{ fontSize: 18 }} /></Col>
                                            <Col span={8}><Statistic title="Contacts" value={vendor.contacts_count ?? 0} valueStyle={{ fontSize: 18 }} /></Col>
                                            <Col span={8}><Statistic title="4th Parties" value={vendor.fourth_parties_count ?? 0} valueStyle={{ fontSize: 18 }} prefix={<ClusterOutlined />} /></Col>
                                        </Row>
                                    </Card>
                                </Col>
                            </Row>
                        ),
                    },
                    {
                        key: 'risk',
                        label: 'Risk Assessments',
                        children: tabLoading.risk ? (
                            <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
                        ) : assessments.length > 0 ? (
                            <div>
                                {riskScore !== null && (
                                    <Card size="small" style={{ marginBottom: 16, borderLeft: `3px solid ${riskColor}` }}>
                                        <Row gutter={16} align="middle">
                                            <Col><Text strong>AI Risk Tier:</Text> <Tag color={tierTagColors[vendor.ai_risk_tier]}>{vendor.ai_risk_tier?.toUpperCase()}</Tag></Col>
                                            <Col><Text strong>Composite Score:</Text> <Text style={{ fontFamily: "'Roboto Mono', monospace", fontWeight: 600, color: riskColor }}>{riskScore}</Text></Col>
                                            {vendor.risk_score_breakdown && (
                                                <>
                                                    <Col><Text type="secondary">InfoSec: {vendor.risk_score_breakdown?.infosec_score ?? '—'}</Text></Col>
                                                    <Col><Text type="secondary">Operational: {vendor.risk_score_breakdown?.operational_score ?? '—'}</Text></Col>
                                                    <Col><Text type="secondary">Financial: {vendor.risk_score_breakdown?.financial_score ?? '—'}</Text></Col>
                                                    <Col><Text type="secondary">Compliance: {vendor.risk_score_breakdown?.compliance_score ?? '—'}</Text></Col>
                                                    <Col><Text type="secondary">Strategic: {vendor.risk_score_breakdown?.strategic_score ?? '—'}</Text></Col>
                                                </>
                                            )}
                                        </Row>
                                    </Card>
                                )}
                                <Table dataSource={assessments} columns={assessmentColumns} rowKey="id" size="small" pagination={false} />
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', padding: 40, color: colors.textSecondary }}>
                                <SafetyCertificateOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                                <div>No risk assessments yet for this vendor.</div>
                                <Button type="primary" style={{ marginTop: 16 }} icon={<SafetyCertificateOutlined />} onClick={() => navigate('/risk-assessments')}>Create New Assessment</Button>
                            </div>
                        ),
                    },
                    {
                        key: 'contracts',
                        label: 'Contracts',
                        children: tabLoading.contracts ? (
                            <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
                        ) : contracts.length > 0 ? (
                            <Table dataSource={contracts} columns={contractColumns} rowKey="id" size="small" pagination={false} />
                        ) : (
                            <div style={{ textAlign: 'center', padding: 40, color: colors.textSecondary }}>
                                <FileProtectOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                                <div>No contracts found for this vendor.</div>
                            </div>
                        ),
                    },
                    {
                        key: 'issues',
                        label: 'Issues',
                        children: tabLoading.issues ? (
                            <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
                        ) : issues.length > 0 ? (
                            <Table dataSource={issues} columns={issueColumns} rowKey="id" size="small" pagination={false} />
                        ) : (
                            <div style={{ textAlign: 'center', padding: 40, color: colors.textSecondary }}>
                                <ExclamationCircleOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                                <div>No issues found for this vendor.</div>
                            </div>
                        ),
                    },
                    {
                        key: 'alerts',
                        label: 'Monitoring Alerts',
                        children: tabLoading.alerts ? (
                            <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
                        ) : alerts.length > 0 ? (
                            <Table dataSource={alerts} columns={alertColumns} rowKey="id" size="small" pagination={false} />
                        ) : (
                            <div style={{ textAlign: 'center', padding: 40, color: colors.textSecondary }}>
                                <AlertOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                                <div>No monitoring alerts for this vendor.</div>
                            </div>
                        ),
                    },
                    {
                        key: 'documents',
                        label: 'Documents',
                        children: (
                            <div>
                                <div style={{ marginBottom: 16, textAlign: 'right' }}>
                                    <Button icon={<PlusOutlined />} onClick={() => setDocModal(true)}>Add Document</Button>
                                </div>
                                {tabLoading.documents ? (
                                    <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
                                ) : documents.length > 0 ? (
                                    <List
                                        dataSource={documents}
                                        renderItem={(doc: any) => (
                                            <List.Item actions={[
                                                <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDeleteDoc(doc.id)}>Remove</Button>
                                            ]}>
                                                <List.Item.Meta
                                                    avatar={<FileTextOutlined style={{ fontSize: 24, color: colors.primary }} />}
                                                    title={doc.title || doc.file_name}
                                                    description={<Space><Tag>{doc.document_type?.replace(/_/g, ' ')}</Tag>{doc.uploaded_at && <Text type="secondary">{dayjs(doc.uploaded_at).format('DD MMM YYYY')}</Text>}</Space>}
                                                />
                                            </List.Item>
                                        )}
                                    />
                                ) : (
                                    <div style={{ textAlign: 'center', padding: 40, color: colors.textSecondary }}>
                                        <FileTextOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                                        <div>No documents uploaded yet.</div>
                                    </div>
                                )}
                            </div>
                        ),
                    },
                    {
                        key: 'contacts',
                        label: 'Contacts',
                        children: (
                            <div>
                                <div style={{ marginBottom: 16, textAlign: 'right' }}>
                                    <Button icon={<PlusOutlined />} onClick={() => setContactModal(true)}>Add Contact</Button>
                                </div>
                                {tabLoading.contacts ? (
                                    <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
                                ) : contacts.length > 0 ? (
                                    <List
                                        dataSource={contacts}
                                        renderItem={(c: any) => (
                                            <List.Item actions={[
                                                <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDeleteContact(c.id)}>Remove</Button>
                                            ]}>
                                                <List.Item.Meta
                                                    avatar={<UserOutlined style={{ fontSize: 24, color: colors.primary }} />}
                                                    title={<Space>{c.name}{c.is_primary && <Tag color="blue">Primary</Tag>}</Space>}
                                                    description={<Space direction="vertical" size={0}>
                                                        {c.role && <Text type="secondary">{c.role}</Text>}
                                                        <Space>{c.email && <Text><MailOutlined /> {c.email}</Text>}{c.phone && <Text><PhoneOutlined /> {c.phone}</Text>}</Space>
                                                    </Space>}
                                                />
                                            </List.Item>
                                        )}
                                    />
                                ) : (
                                    <div style={{ textAlign: 'center', padding: 40, color: colors.textSecondary }}>
                                        <UserOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                                        <div>No contacts added yet.</div>
                                    </div>
                                )}
                            </div>
                        ),
                    },
                ]} />
            </Card>

            {/* Add Contact Modal */}
            <Modal title="Add Contact" open={contactModal} onCancel={() => { setContactModal(false); contactForm.resetFields(); }} onOk={() => contactForm.submit()} okText="Add">
                <Form form={contactForm} layout="vertical" onFinish={handleAddContact}>
                    <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}><Input /></Form.Item>
                    <Form.Item name="phone" label="Phone"><Input /></Form.Item>
                    <Form.Item name="role" label="Role"><Input placeholder="e.g., Account Manager" /></Form.Item>
                    <Form.Item name="is_primary" label="Primary Contact"><Select options={[{ value: true, label: 'Yes' }, { value: false, label: 'No' }]} defaultValue={false} /></Form.Item>
                </Form>
            </Modal>

            {/* Add Document Modal */}
            <Modal title="Upload Document" open={docModal} onCancel={() => { setDocModal(false); docForm.resetFields(); }} onOk={() => docForm.submit()} okText="Upload">
                <Form form={docForm} layout="vertical" onFinish={handleAddDoc}>
                    <Form.Item name="title" label="Document Title" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="document_type" label="Type" rules={[{ required: true }]}>
                        <Select placeholder="Select type" options={[
                            { value: 'contract', label: 'Contract' },
                            { value: 'certificate', label: 'Certificate' },
                            { value: 'policy', label: 'Policy' },
                            { value: 'audit_report', label: 'Audit Report' },
                            { value: 'sla', label: 'SLA' },
                            { value: 'nda', label: 'NDA' },
                            { value: 'other', label: 'Other' },
                        ]} />
                    </Form.Item>
                    <Form.Item name="file" label="File" valuePropName="fileList" getValueFromEvent={(e: any) => Array.isArray(e) ? e : e?.fileList}>
                        <Upload beforeUpload={() => false} maxCount={1}>
                            <Button icon={<UploadOutlined />}>Select File</Button>
                        </Upload>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Edit Vendor Modal */}
            <Modal title="Edit Vendor" open={editModal} onCancel={() => { setEditModal(false); editForm.resetFields(); }} onOk={() => editForm.submit()} width={700} okText="Save Changes">
                <Form form={editForm} layout="vertical" onFinish={handleEditVendor}>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="legal_name" label="Legal Name" rules={[{ required: true }]}>
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="trading_name" label="Trading Name">
                                <Input />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="vendor_type" label="Vendor Type" rules={[{ required: true }]}>
                                <Select options={[
                                    { value: 'it_cloud', label: 'IT / Cloud' }, { value: 'outsourcing', label: 'Outsourcing' },
                                    { value: 'professional', label: 'Professional' }, { value: 'payment', label: 'Payment' },
                                    { value: 'critical_infra', label: 'Critical Infra' }, { value: 'other', label: 'Other' },
                                ]} />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="criticality_tier" label="Criticality">
                                <Select options={[
                                    { value: 'critical', label: 'Critical' }, { value: 'high', label: 'High' },
                                    { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' },
                                ]} />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="lifecycle_status" label="Status">
                                <Select options={[
                                    { value: 'prospect', label: 'Prospect' }, { value: 'due_diligence', label: 'Due Diligence' },
                                    { value: 'approved', label: 'Approved' }, { value: 'active', label: 'Active' },
                                    { value: 'under_review', label: 'Under Review' }, { value: 'suspended', label: 'Suspended' },
                                    { value: 'offboarding', label: 'Offboarding' }, { value: 'archived', label: 'Archived' },
                                ]} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="cac_registration_no" label="CAC Reg No">
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="cbn_vendor_code" label="CBN Vendor Code">
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="tin" label="TIN">
                                <Input />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="country_of_incorporation" label="Country">
                                <Input maxLength={2} placeholder="e.g., NG" />
                            </Form.Item>
                        </Col>
                        <Col span={16}>
                            <Form.Item name="website" label="Website">
                                <Input placeholder="https://" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="description" label="Description">
                        <Input.TextArea rows={2} />
                    </Form.Item>
                    <Divider style={{ margin: '12px 0' }} />
                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="primary_contact_name" label="Contact Name">
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="primary_contact_email" label="Contact Email">
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="primary_contact_phone" label="Contact Phone">
                                <Input />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>
        </div>
    );
};

export default VendorDetail;
