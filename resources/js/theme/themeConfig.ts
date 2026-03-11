import type { ThemeConfig } from 'antd';

export const colors = {
    primary: '#1A365D',
    secondary: '#2D7D46',
    accent: '#D4AF37',
    background: '#F7FAFC',
    cardBg: '#FFFFFF',
    textPrimary: '#2D3748',
    textSecondary: '#718096',
    error: '#C53030',
    warning: '#DD6B20',
    info: '#319795',
    success: '#2D7D46',
};

const themeConfig: ThemeConfig = {
    token: {
        colorPrimary: colors.primary,
        colorSuccess: colors.secondary,
        colorWarning: colors.warning,
        colorError: colors.error,
        colorInfo: colors.info,
        colorBgLayout: colors.background,
        colorBgContainer: colors.cardBg,
        colorText: colors.textPrimary,
        colorTextSecondary: colors.textSecondary,
        borderRadius: 6,
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        fontSize: 14,
    },
    components: {
        Layout: {
            siderBg: colors.primary,
            headerBg: colors.cardBg,
            bodyBg: colors.background,
        },
        Menu: {
            darkItemBg: 'transparent',
            darkItemSelectedBg: 'rgba(212, 175, 55, 0.15)',
            darkItemSelectedColor: colors.accent,
            darkItemColor: 'rgba(255, 255, 255, 0.75)',
            darkItemHoverColor: '#FFFFFF',
            darkItemHoverBg: 'rgba(255, 255, 255, 0.08)',
        },
        Button: {
            primaryShadow: '0 2px 4px rgba(26, 54, 93, 0.2)',
        },
        Card: {
            borderRadiusLG: 8,
        },
        Table: {
            headerBg: '#F7FAFC',
            headerColor: colors.textPrimary,
        },
    },
};

export default themeConfig;
