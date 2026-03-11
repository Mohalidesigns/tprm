import React, { useState } from 'react';
import { Layout, Menu, Typography } from 'antd';
import {
    DashboardOutlined,
    BankOutlined,
    SafetyCertificateOutlined,
    AuditOutlined,
    FileProtectOutlined,
    RadarChartOutlined,
    ClusterOutlined,
    ExclamationCircleOutlined,
    FileTextOutlined,
    RobotOutlined,
    BarChartOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    SafetyOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { colors } from '@/theme/themeConfig';

const { Sider } = Layout;
const { Text } = Typography;

const menuItems = [
    { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
    { key: '/vendors', icon: <BankOutlined />, label: 'Vendor Registry' },
    { key: '/risk-assessments', icon: <SafetyCertificateOutlined />, label: 'Risk Assessment' },
    { key: '/due-diligence', icon: <AuditOutlined />, label: 'Due Diligence' },
    { key: '/contracts', icon: <FileProtectOutlined />, label: 'Contracts & SLA' },
    { key: '/monitoring', icon: <RadarChartOutlined />, label: 'Monitoring' },
    { key: '/fourth-party', icon: <ClusterOutlined />, label: '4th Party Risk' },
    { key: '/issues', icon: <ExclamationCircleOutlined />, label: 'Issues' },
    { key: '/regulatory', icon: <FileTextOutlined />, label: 'Regulatory Reports' },
    { key: '/ai-intelligence', icon: <RobotOutlined />, label: 'AI Intelligence' },
    { key: '/analytics', icon: <BarChartOutlined />, label: 'Analytics' },
];

const Sidebar: React.FC = () => {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const currentKey = menuItems.find(
        item => item.key !== '/' && location.pathname.startsWith(item.key)
    )?.key || '/';

    return (
        <Sider
            collapsible
            collapsed={collapsed}
            onCollapse={setCollapsed}
            width={260}
            collapsedWidth={80}
            trigger={null}
            style={{
                overflow: 'auto',
                height: '100vh',
                position: 'fixed',
                left: 0,
                top: 0,
                bottom: 0,
                background: colors.primary,
                boxShadow: '2px 0 8px rgba(0,0,0,0.15)',
                zIndex: 100,
            }}
        >
            {/* Logo */}
            <div
                style={{
                    height: 64,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    padding: collapsed ? '0' : '0 20px',
                    borderBottom: '1px solid rgba(255,255,255,0.1)',
                    cursor: 'pointer',
                }}
                onClick={() => navigate('/')}
            >
                <SafetyOutlined
                    style={{ fontSize: 28, color: colors.accent }}
                />
                {!collapsed && (
                    <div style={{ marginLeft: 12 }}>
                        <Text
                            strong
                            style={{
                                color: '#FFFFFF',
                                fontSize: 16,
                                display: 'block',
                                lineHeight: 1.2,
                            }}
                        >
                            AuditPro GRC
                        </Text>
                        <Text
                            style={{
                                color: colors.accent,
                                fontSize: 11,
                                letterSpacing: 0.5,
                            }}
                        >
                            TPRM MODULE
                        </Text>
                    </div>
                )}
            </div>

            {/* Navigation Menu */}
            <Menu
                theme="dark"
                mode="inline"
                selectedKeys={[currentKey]}
                items={menuItems}
                onClick={({ key }) => navigate(key)}
                style={{
                    borderRight: 0,
                    marginTop: 8,
                }}
            />

            {/* Collapse Toggle */}
            <div
                style={{
                    position: 'absolute',
                    bottom: 16,
                    width: '100%',
                    textAlign: 'center',
                    cursor: 'pointer',
                    padding: '12px 0',
                }}
                onClick={() => setCollapsed(!collapsed)}
            >
                {collapsed ? (
                    <MenuUnfoldOutlined style={{ color: 'rgba(255,255,255,0.5)', fontSize: 18 }} />
                ) : (
                    <MenuFoldOutlined style={{ color: 'rgba(255,255,255,0.5)', fontSize: 18 }} />
                )}
            </div>
        </Sider>
    );
};

export default Sidebar;
