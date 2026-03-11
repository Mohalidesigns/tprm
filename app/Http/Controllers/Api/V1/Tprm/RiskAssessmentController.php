<?php

namespace App\Http\Controllers\Api\V1\Tprm;

use App\Http\Controllers\Controller;
use App\Http\Resources\Tprm\RiskAssessmentResource;
use App\Models\Tprm\Vendor;
use App\Models\Tprm\VendorRiskAssessment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RiskAssessmentController extends Controller
{
    public function index(Request $request)
    {
        $query = VendorRiskAssessment::with('vendor');

        if ($vendorId = $request->input('vendor_id')) {
            $vendor = Vendor::where('ulid', $vendorId)->firstOrFail();
            $query->where('vendor_id', $vendor->id);
        }

        if ($type = $request->input('assessment_type')) {
            $query->where('assessment_type', $type);
        }

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        if ($tier = $request->input('risk_tier')) {
            $query->where('risk_tier', $tier);
        }

        return RiskAssessmentResource::collection(
            $query->latest()->paginate($request->input('per_page', 15))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'vendor_id' => ['required', 'exists:vendors,ulid'],
            'assessment_type' => ['required', 'in:initial,periodic,triggered,ad_hoc'],
            'assessment_period' => ['required', 'string', 'max:7'],
            'infosec_score' => ['required', 'numeric', 'min:0', 'max:100'],
            'operational_score' => ['required', 'numeric', 'min:0', 'max:100'],
            'financial_score' => ['required', 'numeric', 'min:0', 'max:100'],
            'compliance_score' => ['required', 'numeric', 'min:0', 'max:100'],
            'strategic_score' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        $vendor = Vendor::where('ulid', $validated['vendor_id'])->firstOrFail();
        $validated['vendor_id'] = $vendor->id;

        // Calculate composite score using weighted formula from TRD
        $composite = ($validated['infosec_score'] * 0.25)
            + ($validated['operational_score'] * 0.20)
            + ($validated['financial_score'] * 0.20)
            + ($validated['compliance_score'] * 0.20)
            + ($validated['strategic_score'] * 0.15);

        $validated['composite_score'] = round($composite, 2);
        $validated['risk_tier'] = match (true) {
            $composite >= 85 => 'critical',
            $composite >= 65 => 'high',
            $composite >= 40 => 'medium',
            default => 'low',
        };
        $validated['assessed_by'] = $request->user()?->id;

        $assessment = VendorRiskAssessment::create($validated);

        // Update vendor's AI risk score
        $vendor->update([
            'ai_risk_score' => $composite,
            'ai_risk_tier' => $validated['risk_tier'],
            'ai_last_scored_at' => now(),
        ]);

        return (new RiskAssessmentResource($assessment->load('vendor')))
            ->response()
            ->setStatusCode(201);
    }

    public function show(VendorRiskAssessment $assessment): RiskAssessmentResource
    {
        return new RiskAssessmentResource($assessment->load(['vendor', 'assessor', 'approver']));
    }

    public function approve(Request $request, VendorRiskAssessment $assessment): RiskAssessmentResource
    {
        $assessment->update([
            'status' => 'approved',
            'approved_by' => $request->user()?->id,
            'approved_at' => now(),
        ]);

        return new RiskAssessmentResource($assessment->fresh()->load('vendor'));
    }
}
