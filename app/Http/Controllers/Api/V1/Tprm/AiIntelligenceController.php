<?php

namespace App\Http\Controllers\Api\V1\Tprm;

use App\Http\Controllers\Controller;
use App\Services\Tprm\AiIntelligenceService;
use App\Services\Tprm\RiskScoringService;
use App\Models\Tprm\Vendor;
use App\Models\Tprm\VendorContract;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AiIntelligenceController extends Controller
{
    public function __construct(
        private AiIntelligenceService $aiService,
        private RiskScoringService $riskService,
    ) {}

    public function query(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'query' => ['required', 'string', 'max:500'],
        ]);

        $result = $this->aiService->processQuery($validated['query']);

        return response()->json(['data' => $result]);
    }

    public function scoreVendor(Request $request, Vendor $vendor): JsonResponse
    {
        // Generate AI-based scores
        $aiScores = $this->riskService->generateAiScores($vendor);
        $aiScores['assessment_type'] = 'triggered';
        $aiScores['assessment_period'] = now()->format('Y-m');

        $assessment = $this->riskService->scoreVendor($vendor, $aiScores, $request->user()?->id);

        return response()->json([
            'data' => [
                'assessment_id' => $assessment->id,
                'composite_score' => $assessment->composite_score,
                'risk_tier' => $assessment->risk_tier,
                'domain_scores' => [
                    'infosec' => (float) $assessment->infosec_score,
                    'operational' => (float) $assessment->operational_score,
                    'financial' => (float) $assessment->financial_score,
                    'compliance' => (float) $assessment->compliance_score,
                    'strategic' => (float) $assessment->strategic_score,
                ],
                'ai_justification' => $assessment->ai_justification,
            ],
        ]);
    }

    public function reviewContract(VendorContract $contract): JsonResponse
    {
        $result = $this->aiService->reviewContract($contract);

        return response()->json(['data' => $result]);
    }

    public function predictiveAlerts(): JsonResponse
    {
        $alerts = $this->aiService->generatePredictiveAlerts();

        return response()->json(['data' => $alerts]);
    }

    public function portfolioAnalytics(): JsonResponse
    {
        $analytics = $this->riskService->getPortfolioAnalytics();

        return response()->json(['data' => $analytics]);
    }
}
