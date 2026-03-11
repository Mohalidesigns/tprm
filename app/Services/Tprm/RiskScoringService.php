<?php

namespace App\Services\Tprm;

use App\Models\Tprm\Vendor;
use App\Models\Tprm\VendorRiskAssessment;

class RiskScoringService
{
    // TRD-defined domain weights
    private const WEIGHTS = [
        'infosec' => 0.25,
        'operational' => 0.20,
        'financial' => 0.20,
        'compliance' => 0.20,
        'strategic' => 0.15,
    ];

    // TRD-defined tier thresholds
    private const TIER_THRESHOLDS = [
        'critical' => 85,
        'high' => 65,
        'medium' => 40,
        'low' => 0,
    ];

    public function calculateCompositeScore(array $domainScores): float
    {
        return round(
            ($domainScores['infosec_score'] * self::WEIGHTS['infosec'])
            + ($domainScores['operational_score'] * self::WEIGHTS['operational'])
            + ($domainScores['financial_score'] * self::WEIGHTS['financial'])
            + ($domainScores['compliance_score'] * self::WEIGHTS['compliance'])
            + ($domainScores['strategic_score'] * self::WEIGHTS['strategic']),
            2
        );
    }

    public function determineTier(float $compositeScore): string
    {
        return match (true) {
            $compositeScore >= self::TIER_THRESHOLDS['critical'] => 'critical',
            $compositeScore >= self::TIER_THRESHOLDS['high'] => 'high',
            $compositeScore >= self::TIER_THRESHOLDS['medium'] => 'medium',
            default => 'low',
        };
    }

    public function scoreVendor(Vendor $vendor, array $domainScores, ?int $assessedBy = null): VendorRiskAssessment
    {
        $composite = $this->calculateCompositeScore($domainScores);
        $tier = $this->determineTier($composite);

        $assessment = VendorRiskAssessment::create([
            'vendor_id' => $vendor->id,
            'assessment_type' => $domainScores['assessment_type'] ?? 'periodic',
            'assessment_period' => $domainScores['assessment_period'] ?? now()->format('Y-m'),
            'infosec_score' => $domainScores['infosec_score'],
            'operational_score' => $domainScores['operational_score'],
            'financial_score' => $domainScores['financial_score'],
            'compliance_score' => $domainScores['compliance_score'],
            'strategic_score' => $domainScores['strategic_score'],
            'composite_score' => $composite,
            'risk_tier' => $tier,
            'assessed_by' => $assessedBy,
            'ai_justification' => $domainScores['ai_justification'] ?? null,
        ]);

        $vendor->update([
            'ai_risk_score' => $composite,
            'ai_risk_tier' => $tier,
            'ai_last_scored_at' => now(),
        ]);

        return $assessment;
    }

    public function generateAiScores(Vendor $vendor): array
    {
        // Simulated AI scoring based on vendor profile
        // In production, this would call Prism with vendor data
        $baseScore = 50;

        // Adjust based on criticality
        $criticalityAdjust = match ($vendor->criticality_tier?->value) {
            'critical' => 20,
            'high' => 10,
            'medium' => 0,
            'low' => -10,
            default => 0,
        };

        // Adjust based on regulatory flags
        $regulatoryAdjust = 0;
        if ($vendor->is_material_outsourcing) $regulatoryAdjust += 8;
        if ($vendor->is_ndpa_data_processor) $regulatoryAdjust += 5;
        if ($vendor->is_amlcft_obligated) $regulatoryAdjust += 5;

        // Check for open issues
        $issueAdjust = min($vendor->issues()->whereNotIn('status', ['resolved', 'closed'])->count() * 5, 20);

        // Check contract compliance
        $contractAdjust = $vendor->contracts()
            ->whereHas('slaMetrics', fn ($q) => $q->where('breach_detected', true))
            ->exists() ? 10 : 0;

        $noise = fn () => mt_rand(-5, 5);

        return [
            'infosec_score' => max(0, min(100, $baseScore + $criticalityAdjust + $noise())),
            'operational_score' => max(0, min(100, $baseScore + $regulatoryAdjust + $noise())),
            'financial_score' => max(0, min(100, $baseScore + $contractAdjust + $noise())),
            'compliance_score' => max(0, min(100, $baseScore + $regulatoryAdjust + $criticalityAdjust + $noise())),
            'strategic_score' => max(0, min(100, $baseScore + $issueAdjust + $noise())),
            'ai_justification' => $this->generateJustification($vendor),
        ];
    }

    private function generateJustification(Vendor $vendor): string
    {
        $factors = [];
        if ($vendor->is_material_outsourcing) {
            $factors[] = 'Material outsourcing arrangement increases operational risk exposure per CBN guidelines';
        }
        if ($vendor->is_ndpa_data_processor) {
            $factors[] = 'NDPA data processor status requires enhanced privacy compliance monitoring';
        }
        $issueCount = $vendor->issues()->whereNotIn('status', ['resolved', 'closed'])->count();
        if ($issueCount > 0) {
            $factors[] = "{$issueCount} unresolved issue(s) contributing to elevated risk profile";
        }
        if (empty($factors)) {
            $factors[] = 'Standard risk profile with no elevated risk indicators detected';
        }

        return implode('. ', $factors) . '.';
    }

    public function getPortfolioAnalytics(): array
    {
        $vendors = Vendor::whereNotNull('ai_risk_score')->get();

        $heatmapData = [];
        $domains = ['infosec', 'operational', 'financial', 'compliance', 'strategic'];

        foreach ($domains as $domain) {
            foreach (['Critical', 'High', 'Medium', 'Low'] as $tier) {
                $tierLower = strtolower($tier);
                $count = VendorRiskAssessment::where('risk_tier', $tierLower)
                    ->where("{$domain}_score", '>=', self::TIER_THRESHOLDS[$tierLower] ?? 0)
                    ->count();
                $heatmapData[] = [
                    'domain' => ucfirst($domain),
                    'tier' => $tier,
                    'count' => $count,
                ];
            }
        }

        return [
            'total_scored' => $vendors->count(),
            'avg_score' => round($vendors->avg('ai_risk_score'), 1),
            'distribution' => [
                'critical' => $vendors->where('ai_risk_tier', 'critical')->count(),
                'high' => $vendors->where('ai_risk_tier', 'high')->count(),
                'medium' => $vendors->where('ai_risk_tier', 'medium')->count(),
                'low' => $vendors->where('ai_risk_tier', 'low')->count(),
            ],
            'heatmap' => $heatmapData,
            'trend' => $this->getRiskTrend(),
        ];
    }

    private function getRiskTrend(): array
    {
        $months = collect();
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $period = $date->format('Y-m');
            $avg = VendorRiskAssessment::where('assessment_period', $period)
                ->avg('composite_score');
            $months->push([
                'period' => $date->format('M Y'),
                'avg_score' => round((float) ($avg ?? 0), 1),
            ]);
        }
        return $months->toArray();
    }
}
