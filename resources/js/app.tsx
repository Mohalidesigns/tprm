import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider, App as AntApp, Spin } from 'antd';
import themeConfig from '@/theme/themeConfig';
import AppLayout from '@/components/layout/AppLayout';

import '../css/app.css';

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const VendorList = lazy(() => import('@/pages/VendorList'));
const VendorDetail = lazy(() => import('@/pages/VendorDetail'));
const RiskAssessments = lazy(() => import('@/pages/RiskAssessments'));
const DueDiligence = lazy(() => import('@/pages/DueDiligence'));
const Contracts = lazy(() => import('@/pages/Contracts'));
const Monitoring = lazy(() => import('@/pages/Monitoring'));
const FourthParty = lazy(() => import('@/pages/FourthParty'));
const Issues = lazy(() => import('@/pages/Issues'));
const RegulatoryReports = lazy(() => import('@/pages/RegulatoryReports'));
const AIIntelligence = lazy(() => import('@/pages/AIIntelligence'));
const Analytics = lazy(() => import('@/pages/Analytics'));

const PageLoader = () => (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 100 }}>
        <Spin size="large" />
    </div>
);

const App: React.FC = () => (
    <ConfigProvider theme={themeConfig}>
        <AntApp>
            <BrowserRouter>
                <Suspense fallback={<PageLoader />}>
                    <Routes>
                        <Route element={<AppLayout />}>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/vendors" element={<VendorList />} />
                            <Route path="/vendors/:id" element={<VendorDetail />} />
                            <Route path="/risk-assessments" element={<RiskAssessments />} />
                            <Route path="/due-diligence" element={<DueDiligence />} />
                            <Route path="/contracts" element={<Contracts />} />
                            <Route path="/monitoring" element={<Monitoring />} />
                            <Route path="/fourth-party" element={<FourthParty />} />
                            <Route path="/issues" element={<Issues />} />
                            <Route path="/regulatory" element={<RegulatoryReports />} />
                            <Route path="/ai-intelligence" element={<AIIntelligence />} />
                            <Route path="/analytics" element={<Analytics />} />
                        </Route>
                    </Routes>
                </Suspense>
            </BrowserRouter>
        </AntApp>
    </ConfigProvider>
);

const container = document.getElementById('root');
if (container) {
    createRoot(container).render(<App />);
}
