<?php

namespace App\Http\Controllers\Api\V1\Tprm;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tprm\StoreVendorRequest;
use App\Http\Requests\Tprm\UpdateVendorRequest;
use App\Http\Resources\Tprm\VendorResource;
use App\Models\Tprm\Vendor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class VendorController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Vendor::query()
            ->withCount(['riskAssessments', 'contracts', 'issues', 'monitoringAlerts']);

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('legal_name', 'like', "%{$search}%")
                  ->orWhere('trading_name', 'like', "%{$search}%")
                  ->orWhere('cac_registration_no', 'like', "%{$search}%");
            });
        }

        if ($type = $request->input('vendor_type')) {
            $query->where('vendor_type', $type);
        }

        if ($tier = $request->input('criticality_tier')) {
            $query->where('criticality_tier', $tier);
        }

        if ($status = $request->input('lifecycle_status')) {
            $query->where('lifecycle_status', $status);
        }

        if ($request->boolean('material_outsourcing')) {
            $query->where('is_material_outsourcing', true);
        }

        $sortField = $request->input('sort', 'created_at');
        $sortDir = $request->input('direction', 'desc');
        $allowedSorts = ['legal_name', 'criticality_tier', 'lifecycle_status', 'ai_risk_score', 'created_at', 'next_review_due'];
        if (in_array($sortField, $allowedSorts)) {
            $query->orderBy($sortField, $sortDir === 'asc' ? 'asc' : 'desc');
        }

        $perPage = min((int) $request->input('per_page', 15), 100);

        return VendorResource::collection($query->paginate($perPage));
    }

    public function store(StoreVendorRequest $request): JsonResponse
    {
        $data = $request->validated();

        if (isset($data['parent_vendor_id'])) {
            $parent = Vendor::where('ulid', $data['parent_vendor_id'])->first();
            $data['parent_vendor_id'] = $parent?->id;
        }

        $vendor = Vendor::create($data);

        return (new VendorResource($vendor))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Vendor $vendor): VendorResource
    {
        $vendor->load(['owner', 'parent'])
            ->loadCount(['riskAssessments', 'contracts', 'issues', 'monitoringAlerts', 'documents', 'contacts', 'fourthParties']);

        return new VendorResource($vendor);
    }

    public function update(UpdateVendorRequest $request, Vendor $vendor): VendorResource
    {
        $vendor->update($request->validated());

        return new VendorResource($vendor->fresh());
    }

    public function destroy(Vendor $vendor): JsonResponse
    {
        $vendor->delete();

        return response()->json(['message' => 'Vendor archived successfully.'], 200);
    }

    public function riskScore(Vendor $vendor): JsonResponse
    {
        $latestAssessment = $vendor->riskAssessments()
            ->latest()
            ->first();

        return response()->json([
            'data' => [
                'vendor_id' => $vendor->ulid,
                'ai_risk_score' => $vendor->ai_risk_score,
                'ai_risk_tier' => $vendor->ai_risk_tier,
                'ai_last_scored_at' => $vendor->ai_last_scored_at?->toISOString(),
                'latest_assessment' => $latestAssessment ? [
                    'composite_score' => (float) $latestAssessment->composite_score,
                    'risk_tier' => $latestAssessment->risk_tier?->value,
                    'assessment_period' => $latestAssessment->assessment_period,
                ] : null,
            ],
        ]);
    }

    public function stats(): JsonResponse
    {
        $stats = [
            'total_vendors' => Vendor::count(),
            'active_vendors' => Vendor::where('lifecycle_status', 'active')->count(),
            'by_tier' => [
                'critical' => Vendor::where('criticality_tier', 'critical')->count(),
                'high' => Vendor::where('criticality_tier', 'high')->count(),
                'medium' => Vendor::where('criticality_tier', 'medium')->count(),
                'low' => Vendor::where('criticality_tier', 'low')->count(),
            ],
            'by_status' => Vendor::selectRaw('lifecycle_status, COUNT(*) as count')
                ->groupBy('lifecycle_status')
                ->pluck('count', 'lifecycle_status'),
            'by_type' => Vendor::selectRaw('vendor_type, COUNT(*) as count')
                ->groupBy('vendor_type')
                ->pluck('count', 'vendor_type'),
            'material_outsourcing' => Vendor::where('is_material_outsourcing', true)->count(),
            'reviews_overdue' => Vendor::where('next_review_due', '<', now())->count(),
            'avg_risk_score' => round((float) Vendor::whereNotNull('ai_risk_score')->avg('ai_risk_score'), 2),
        ];

        return response()->json(['data' => $stats]);
    }
}
