<?php

namespace App\Services\Tprm;

use App\Models\Tprm\Vendor;
use App\Models\Tprm\VendorContract;
use App\Models\Tprm\VendorIssue;
use App\Models\Tprm\VendorMonitoringAlert;
use App\Models\Tprm\VendorRiskAssessment;

class AiIntelligenceService
{
    /**
     * Process a natural language query and return structured results.
     * In production, this would use Laravel Prism to call Claude/GPT.
     */
    public function processQuery(string $query): array
    {
        $queryLower = strtolower($query);

        // Pattern matching for common TPRM queries
        if (str_contains($queryLower, 'high risk') || str_contains($queryLower, 'critical risk')) {
            return $this->queryHighRiskVendors();
        }

        if (str_contains($queryLower, 'expiring') || str_contains($queryLower, 'contract')) {
            return $this->queryExpiringContracts();
        }

        if (str_contains($queryLower, 'overdue') || str_contains($queryLower, 'review')) {
            return $this->queryOverdueReviews();
        }

        if (str_contains($queryLower, 'issue') || str_contains($queryLower, 'problem')) {
            return $this->queryOpenIssues();
        }

        if (str_contains($queryLower, 'compliance') || str_contains($queryLower, 'cbn') || str_contains($queryLower, 'ndpa')) {
            return $this->queryComplianceStatus();
        }

        if (str_contains($queryLower, 'alert') || str_contains($queryLower, 'monitoring')) {
            return $this->queryActiveAlerts();
        }

        if (str_contains($queryLower, 'summary') || str_contains($queryLower, 'overview')) {
            return $this->queryPortfolioSummary();
        }

        // Default: portfolio summary
        return $this->queryPortfolioSummary();
    }

    private function queryHighRiskVendors(): array
    {
        $vendors = Vendor::whereIn('ai_risk_tier', ['critical', 'high'])
            ->orderByDesc('ai_risk_score')
            ->limit(10)
            ->get(['legal_name', 'ai_risk_score', 'ai_risk_tier', 'criticality_tier', 'lifecycle_status']);

        return [
            'type' => 'high_risk_vendors',
            'title' => 'High & Critical Risk Vendors',
            'summary' => sprintf(
                'Found %d vendors with elevated risk profiles. %d are critical tier and %d are high tier.',
                $vendors->count(),
                $vendors->where('ai_risk_tier', 'critical')->count(),
                $vendors->where('ai_risk_tier', 'high')->count()
            ),
            'data' => $vendors->map(fn ($v) => [
                'name' => $v->legal_name,
                'score' => (float) $v->ai_risk_score,
                'tier' => $v->ai_risk_tier,
                'criticality' => $v->criticality_tier?->value,
            ])->toArray(),
            'recommendations' => [
                'Schedule immediate risk reassessments for critical-tier vendors',
                'Review CBN material outsourcing notifications for high-risk vendors',
                'Consider enhanced monitoring frequency for these vendors',
            ],
        ];
    }

    private function queryExpiringContracts(): array
    {
        $contracts = VendorContract::with('vendor')
            ->where('status', 'active')
            ->where('end_date', '<=', now()->addDays(90))
            ->whereNotNull('end_date')
            ->orderBy('end_date')
            ->get();

        return [
            'type' => 'expiring_contracts',
            'title' => 'Contracts Expiring Within 90 Days',
            'summary' => sprintf(
                '%d contracts expiring soon. Total value: ₦%s.',
                $contracts->count(),
                number_format($contracts->sum('value_kobo') / 100, 2)
            ),
            'data' => $contracts->map(fn ($c) => [
                'title' => $c->title,
                'vendor' => $c->vendor?->legal_name,
                'end_date' => $c->end_date?->format('Y-m-d'),
                'value' => '₦' . number_format($c->value_kobo / 100, 2),
            ])->toArray(),
            'recommendations' => [
                'Initiate renewal negotiations for critical vendor contracts',
                'Review SLA performance before renewal decisions',
                'Ensure CBN clause compliance in renewed agreements',
            ],
        ];
    }

    private function queryOverdueReviews(): array
    {
        $vendors = Vendor::where('next_review_due', '<', now())
            ->whereNotNull('next_review_due')
            ->orderBy('next_review_due')
            ->get(['legal_name', 'next_review_due', 'ai_risk_score', 'criticality_tier']);

        return [
            'type' => 'overdue_reviews',
            'title' => 'Overdue Vendor Reviews',
            'summary' => sprintf('%d vendor reviews are overdue.', $vendors->count()),
            'data' => $vendors->map(fn ($v) => [
                'name' => $v->legal_name,
                'due_date' => $v->next_review_due?->format('Y-m-d'),
                'days_overdue' => $v->next_review_due?->diffInDays(now()),
                'criticality' => $v->criticality_tier?->value,
            ])->toArray(),
            'recommendations' => [
                'Prioritize reviews for critical and high-tier vendors',
                'Schedule review meetings with vendor relationship managers',
                'Update risk assessments as part of the review process',
            ],
        ];
    }

    private function queryOpenIssues(): array
    {
        $issues = VendorIssue::with('vendor')
            ->whereNotIn('status', ['resolved', 'closed'])
            ->orderByRaw("CASE severity WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END")
            ->get();

        return [
            'type' => 'open_issues',
            'title' => 'Open Issues Summary',
            'summary' => sprintf(
                '%d open issues: %d critical, %d high, %d medium, %d low.',
                $issues->count(),
                $issues->where('severity', 'critical')->count(),
                $issues->where('severity', 'high')->count(),
                $issues->where('severity', 'medium')->count(),
                $issues->where('severity', 'low')->count()
            ),
            'data' => $issues->map(fn ($i) => [
                'title' => $i->title,
                'vendor' => $i->vendor?->legal_name,
                'severity' => $i->severity?->value ?? $i->severity,
                'status' => $i->status?->value ?? $i->status,
                'due_date' => $i->due_date?->format('Y-m-d'),
            ])->toArray(),
            'recommendations' => [
                'Escalate critical issues to TPRM committee immediately',
                'Set remediation deadlines for high-severity findings',
                'Track vendor response times against SLA commitments',
            ],
        ];
    }

    private function queryComplianceStatus(): array
    {
        $materialCount = Vendor::where('is_material_outsourcing', true)->count();
        $ndpaCount = Vendor::where('is_ndpa_data_processor', true)->count();
        $amlCount = Vendor::where('is_amlcft_obligated', true)->count();
        $contractsWithoutCbn = VendorContract::where('cbn_clauses_verified', false)->count();

        return [
            'type' => 'compliance_status',
            'title' => 'Regulatory Compliance Status',
            'summary' => sprintf(
                '%d material outsourcing arrangements, %d NDPA data processors, %d AML/CFT obligated vendors. %d contracts pending CBN clause verification.',
                $materialCount, $ndpaCount, $amlCount, $contractsWithoutCbn
            ),
            'data' => [
                ['metric' => 'Material Outsourcing (CBN)', 'count' => $materialCount, 'status' => 'tracked'],
                ['metric' => 'NDPA Data Processors', 'count' => $ndpaCount, 'status' => 'tracked'],
                ['metric' => 'AML/CFT Obligated', 'count' => $amlCount, 'status' => 'tracked'],
                ['metric' => 'Contracts w/o CBN Clauses', 'count' => $contractsWithoutCbn, 'status' => $contractsWithoutCbn > 0 ? 'action_required' : 'compliant'],
            ],
            'recommendations' => [
                'Review material outsourcing notifications to CBN Banking Supervision',
                'Ensure all NDPA data processors have valid DPAs attached',
                'Verify CBN clause inclusion in all active vendor contracts',
            ],
        ];
    }

    private function queryActiveAlerts(): array
    {
        $alerts = VendorMonitoringAlert::with('vendor')
            ->whereIn('status', ['new', 'acknowledged', 'investigating'])
            ->orderByRaw("CASE severity WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END")
            ->get();

        return [
            'type' => 'active_alerts',
            'title' => 'Active Monitoring Alerts',
            'summary' => sprintf(
                '%d active alerts requiring attention. %d are critical or high severity.',
                $alerts->count(),
                $alerts->whereIn('severity', ['critical', 'high'])->count()
            ),
            'data' => $alerts->map(fn ($a) => [
                'title' => $a->title,
                'vendor' => $a->vendor?->legal_name,
                'severity' => $a->severity?->value ?? $a->severity,
                'source' => $a->source?->value ?? $a->source,
                'confidence' => $a->ai_confidence_score,
            ])->toArray(),
            'recommendations' => [
                'Investigate critical alerts within 24 hours per policy',
                'Cross-reference news alerts with vendor financial reports',
                'Update vendor risk scores based on confirmed findings',
            ],
        ];
    }

    private function queryPortfolioSummary(): array
    {
        $totalVendors = Vendor::count();
        $avgRisk = round((float) Vendor::whereNotNull('ai_risk_score')->avg('ai_risk_score'), 1);
        $openIssues = VendorIssue::whereNotIn('status', ['resolved', 'closed'])->count();
        $activeAlerts = VendorMonitoringAlert::whereIn('status', ['new', 'acknowledged'])->count();
        $activeContracts = VendorContract::where('status', 'active')->count();

        return [
            'type' => 'portfolio_summary',
            'title' => 'TPRM Portfolio Summary',
            'summary' => sprintf(
                'Managing %d vendors with average risk score of %.1f. %d open issues, %d active alerts, %d active contracts.',
                $totalVendors, $avgRisk, $openIssues, $activeAlerts, $activeContracts
            ),
            'data' => [
                ['metric' => 'Total Vendors', 'value' => $totalVendors],
                ['metric' => 'Average Risk Score', 'value' => $avgRisk],
                ['metric' => 'Open Issues', 'value' => $openIssues],
                ['metric' => 'Active Alerts', 'value' => $activeAlerts],
                ['metric' => 'Active Contracts', 'value' => $activeContracts],
            ],
            'recommendations' => [
                'Review portfolio risk distribution quarterly',
                'Ensure critical vendors have current assessments',
                'Monitor CBN regulatory changes affecting TPRM requirements',
            ],
        ];
    }

    /**
     * Generate AI-drafted contract review summary.
     */
    public function reviewContract(VendorContract $contract): array
    {
        $vendor = $contract->vendor;
        $findings = [];

        if (!$contract->cbn_clauses_verified) {
            $findings[] = ['severity' => 'high', 'finding' => 'CBN mandatory clauses not yet verified in this agreement'];
        }
        if (!$contract->ndpa_dpa_attached && $vendor?->is_ndpa_data_processor) {
            $findings[] = ['severity' => 'critical', 'finding' => 'NDPA Data Processing Agreement not attached for NDPA-registered processor'];
        }
        if ($contract->end_date && $contract->end_date->isPast()) {
            $findings[] = ['severity' => 'high', 'finding' => 'Contract has expired and requires renewal or termination'];
        }
        if ($contract->auto_renew) {
            $findings[] = ['severity' => 'medium', 'finding' => 'Auto-renewal clause detected - review terms before next renewal cycle'];
        }

        $slaBreaches = $contract->slaMetrics()->where('breach_detected', true)->count();
        if ($slaBreaches > 0) {
            $findings[] = ['severity' => 'high', 'finding' => "{$slaBreaches} SLA breach(es) detected in performance metrics"];
        }

        if (empty($findings)) {
            $findings[] = ['severity' => 'low', 'finding' => 'No significant compliance issues detected in contract terms'];
        }

        return [
            'contract_id' => $contract->id,
            'title' => $contract->title,
            'vendor' => $vendor?->legal_name,
            'risk_level' => $this->determineContractRisk($findings),
            'findings' => $findings,
            'recommendations' => [
                'Ensure all CBN mandatory clauses are included per 2021 Framework',
                'Attach signed DPA for vendors processing personal data under NDPA 2023',
                'Review SLA targets and breach remediation procedures',
            ],
        ];
    }

    private function determineContractRisk(array $findings): string
    {
        $severities = array_column($findings, 'severity');
        if (in_array('critical', $severities)) return 'critical';
        if (in_array('high', $severities)) return 'high';
        if (in_array('medium', $severities)) return 'medium';
        return 'low';
    }

    /**
     * Generate predictive risk alerts based on vendor portfolio analysis.
     */
    public function generatePredictiveAlerts(): array
    {
        $alerts = [];

        // Vendors with rising risk scores
        $risingRisk = Vendor::whereNotNull('ai_risk_score')
            ->where('ai_risk_score', '>=', 60)
            ->orderByDesc('ai_risk_score')
            ->limit(5)
            ->get();

        foreach ($risingRisk as $vendor) {
            $alerts[] = [
                'type' => 'risk_trend',
                'severity' => $vendor->ai_risk_score >= 85 ? 'critical' : 'high',
                'vendor' => $vendor->legal_name,
                'message' => "Risk score at {$vendor->ai_risk_score} - consider enhanced monitoring",
                'confidence' => min(95, 60 + (int) $vendor->ai_risk_score / 5),
            ];
        }

        // Contracts expiring soon without renewal plans
        $expiringContracts = VendorContract::with('vendor')
            ->where('status', 'active')
            ->where('end_date', '<=', now()->addDays(60))
            ->where('auto_renew', false)
            ->get();

        foreach ($expiringContracts as $contract) {
            $alerts[] = [
                'type' => 'contract_expiry',
                'severity' => 'medium',
                'vendor' => $contract->vendor?->legal_name,
                'message' => "Contract '{$contract->title}' expires {$contract->end_date->format('d M Y')} with no auto-renewal",
                'confidence' => 100,
            ];
        }

        // Overdue reviews
        $overdue = Vendor::where('next_review_due', '<', now())
            ->whereNotNull('next_review_due')
            ->get();

        foreach ($overdue as $vendor) {
            $alerts[] = [
                'type' => 'review_overdue',
                'severity' => $vendor->criticality_tier?->value === 'critical' ? 'high' : 'medium',
                'vendor' => $vendor->legal_name,
                'message' => "Vendor review overdue by {$vendor->next_review_due->diffInDays(now())} days",
                'confidence' => 100,
            ];
        }

        return $alerts;
    }
}
