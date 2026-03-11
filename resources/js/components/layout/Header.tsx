import React from 'react';
import { Layout, Input, Badge, Avatar, Dropdown, Typography, Space, Breadcrumb } from 'antd';
import {
    SearchOutlined,
    BellOutlined,
    UserOutlined,
    SettingOutlined,
    LogoutOutlined,
} from '@ant-design/icons';
import { useLocation, Link } from 'react-router-dom';
import { colors } from '@/theme/themeConfig';

const { Header: AntHeader } = Layout;
const { Text } = Typography;

const routeLabels: Record<string, string> = {
    '': 'Dashboard',
    'vendors': 'Vendor Registry',
    'risk-assessments': 'Risk Assessment',
    'due-diligence': 'Due Diligence',
    'contracts': 'Contracts & SLA',
    'monitoring': 'Continuous Monitoring',
    'fourth-party': '4th Party Risk',
    'issues': 'Issues & Remediation',
    'regulatory': 'Regulatory Reports',
    'ai-intelligence': 'AI Intelligence',
    'analytics': 'Analytics',
};

const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: 'Profile' },
    { key: 'settings', icon: <SettingOutlined />, label: 'Settings' },
    { type: 'divider' as const },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Logout', danger: true },
];

const AppHeader: React.FC = () => {
    const location = useLocation();
    const pathParts = location.pathname.split('/').filter(Boolean);

    const breadcrumbItems = [
        { title: <Link to="/">TPRM</Link> },
        ...pathParts.map((part, index) => ({
            title: index === pathParts.length - 1
                ? routeLabels[part] || part
                : <Link to={`/${pathParts.slice(0, index + 1).join('/')}`}>{routeLabels[part] || part}</Link>,
        })),
    ];

    return (
        <AntHeader
            style={{
                background: colors.cardBg,
                padding: '0 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                position: 'sticky',
                top: 0,
                zIndex: 50,
                height: 64,
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <Breadcrumb items={breadcrumbItems} />
            </div>

            <Space size={20} align="center">
                <Input
                    placeholder="Search vendors, assessments..."
                    prefix={<SearchOutlined style={{ color: colors.textSecondary }} />}
                    style={{
                        width: 280,
                        borderRadius: 6,
                    }}
                    allowClear
                />

                <Badge count={3} size="small">
                    <BellOutlined
                        style={{
                            fontSize: 20,
                            color: colors.textSecondary,
                            cursor: 'pointer',
                        }}
                    />
                </Badge>

                <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                    <Space style={{ cursor: 'pointer' }}>
                        <Avatar
                            size={36}
                            style={{
                                backgroundColor: colors.primary,
                                cursor: 'pointer',
                            }}
                        >
                            AK
                        </Avatar>
                        <div style={{ lineHeight: 1.3 }}>
                            <Text strong style={{ fontSize: 13, display: 'block' }}>
                                Adaeze Kunle Usman
                            </Text>
                            <Text style={{ fontSize: 11, color: colors.textSecondary }}>
                                TPRM Admin
                            </Text>
                        </div>
                    </Space>
                </Dropdown>
            </Space>
        </AntHeader>
    );
};

export default AppHeader;
