<?php

namespace App\Http\Controllers\Api\V1\Tprm;

use App\Http\Controllers\Controller;
use App\Models\Tprm\DueDiligenceQuestionnaire;
use App\Models\Tprm\FourthPartyRelationship;
use App\Models\Tprm\RegulatoryReport;
use App\Models\Tprm\Vendor;
use App\Models\Tprm\VendorContract;
use App\Models\Tprm\VendorIssue;
use App\Models\Tprm\VendorMonitoringAlert;
use App\Models\Tprm\VendorRiskAssessment;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $totalVendors = Vendor::count();
        $activeVendors = Vendor::where('lifecycle_status', 'active')->count();

        $vendorsByTier = [
            ['tier' => 'Critical', 'count' => Vendor::where('criticality_tier', 'critical')->count(), 'color' => '#C53030'],
            ['tier' => 'High', 'count' => Vendor::where('criticality_tier', 'high')->count(), 'color' => '#DD6B20'],
            ['tier' => 'Medium', 'count' => Vendor::where('criticality_tier', 'medium')->count(), 'color' => '#D4AF37'],
            ['tier' => 'Low', 'count' => Vendor::where('criticality_tier', 'low')->count(), 'color' => '#2D7D46'],
        ];

        $vendorsByStatus = Vendor::selectRaw('lifecycle_status, COUNT(*) as count')
            ->groupBy('lifecycle_status')
            ->get()
            ->map(fn ($item) => [
                'status' => $item->lifecycle_status,
                'count' => $item->count,
            ]);

        $vendorsByType = Vendor::selectRaw('vendor_type, COUNT(*) as count')
            ->groupBy('vendor_type')
            ->get()
            ->map(fn ($item) => [
                'type' => $item->vendor_type,
                'count' => $item->count,
            ]);

        $openIssues = VendorIssue::whereIn('status', ['open', 'in_progress', 'escalated'])->count();
        $criticalIssues = VendorIssue::where('severity', 'critical')
            ->whereNotIn('status', ['resolved', 'closed'])->count();

        $activeAlerts = VendorMonitoringAlert::where('status', 'new')->count();

        $pendingAssessments = VendorRiskAssessment::where('status', 'draft')->count();
        $reviewsDue = Vendor::where('next_review_due', '<=', now()->addDays(30))
            ->whereNotNull('next_review_due')->count();

        $activeContracts = VendorContract::where('status', 'active')->count();
        $expiringContracts = VendorContract::where('status', 'active')
            ->where('end_date', '<=', now()->addDays(90))
            ->whereNotNull('end_date')->count();

        $pendingDueDiligence = DueDiligenceQuestionnaire::whereIn('status', ['draft', 'in_progress'])->count();

        $fourthPartyCount = FourthPartyRelationship::count();
        $materialSubProcessors = FourthPartyRelationship::where('is_material', true)->count();

        $pendingReports = RegulatoryReport::where('status', 'draft')->count();

        $avgRiskScore = round((float) Vendor::whereNotNull('ai_risk_score')->avg('ai_risk_score'), 1);

        $recentAlerts = VendorMonitoringAlert::with('vendor')
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn ($alert) => [
                'id' => $alert->ulid,
                'title' => $alert->title,
                'severity' => $alert->severity,
                'source' => $alert->source,
                'vendor_name' => $alert->vendor?->legal_name,
                'created_at' => $alert->created_at?->toISOString(),
            ]);

        $recentIssues = VendorIssue::with('vendor')
            ->whereNotIn('status', ['resolved', 'closed'])
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn ($issue) => [
                'id' => $issue->ulid,
                'title' => $issue->title,
                'severity' => $issue->severity,
                'status' => $issue->status,
                'vendor_name' => $issue->vendor?->legal_name,
                'due_date' => $issue->due_date?->format('Y-m-d'),
            ]);

        $topRiskVendors = Vendor::whereNotNull('ai_risk_score')
            ->orderByDesc('ai_risk_score')
            ->limit(5)
            ->get()
            ->map(fn ($v) => [
                'id' => $v->ulid,
                'legal_name' => $v->legal_name,
                'ai_risk_score' => (float) $v->ai_risk_score,
                'ai_risk_tier' => $v->ai_risk_tier,
                'criticality_tier' => $v->criticality_tier?->value,
            ]);

        return response()->json([
            'data' => [
                'summary' => [
                    'total_vendors' => $totalVendors,
                    'active_vendors' => $activeVendors,
                    'avg_risk_score' => $avgRiskScore,
                    'open_issues' => $openIssues,
                    'critical_issues' => $criticalIssues,
                    'active_alerts' => $activeAlerts,
                    'pending_assessments' => $pendingAssessments,
                    'reviews_due_30d' => $reviewsDue,
                    'active_contracts' => $activeContracts,
                    'expiring_contracts_90d' => $expiringContracts,
                    'pending_due_diligence' => $pendingDueDiligence,
                    'fourth_parties' => $fourthPartyCount,
                    'material_sub_processors' => $materialSubProcessors,
                    'pending_regulatory_reports' => $pendingReports,
                ],
                'vendors_by_tier' => $vendorsByTier,
                'vendors_by_status' => $vendorsByStatus,
                'vendors_by_type' => $vendorsByType,
                'recent_alerts' => $recentAlerts,
                'recent_issues' => $recentIssues,
                'top_risk_vendors' => $topRiskVendors,
            ],
        ]);
    }
}
