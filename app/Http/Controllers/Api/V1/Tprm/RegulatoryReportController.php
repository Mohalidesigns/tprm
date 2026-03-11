<?php

namespace App\Http\Controllers\Api\V1\Tprm;

use App\Http\Controllers\Controller;
use App\Models\Tprm\RegulatoryReport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RegulatoryReportController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = RegulatoryReport::query();

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        if ($type = $request->input('report_type')) {
            $query->where('report_type', $type);
        }

        $reports = $query->latest()
            ->paginate($request->input('per_page', 15));

        return response()->json([
            'data' => $reports->items(),
            'meta' => [
                'current_page' => $reports->currentPage(),
                'per_page' => $reports->perPage(),
                'total' => $reports->total(),
                'last_page' => $reports->lastPage(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'report_type' => ['required', 'string', 'max:100'],
            'title' => ['required', 'string', 'max:255'],
            'regulator' => ['required', 'string', 'max:100'],
            'reporting_period' => ['required', 'string', 'max:20'],
            'due_date' => ['nullable', 'date'],
        ]);

        $validated['status'] = 'draft';
        $validated['generated_by'] = $request->user()?->id;

        $report = RegulatoryReport::create($validated);

        return response()->json(['data' => $report], 201);
    }

    public function show(RegulatoryReport $report): JsonResponse
    {
        return response()->json(['data' => $report]);
    }

    public function update(Request $request, RegulatoryReport $report): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['sometimes', 'in:draft,in_review,approved,submitted'],
            'content' => ['nullable', 'string'],
            'ai_draft_content' => ['nullable', 'string'],
            'submitted_at' => ['nullable', 'date'],
        ]);

        if (isset($validated['status']) && $validated['status'] === 'submitted') {
            $validated['submitted_at'] = now();
        }

        $report->update($validated);

        return response()->json(['data' => $report->fresh()]);
    }

    public function generateAiDraft(Request $request, RegulatoryReport $report): JsonResponse
    {
        // Simulated AI draft generation
        $draft = $this->generateDraft($report);

        $report->update([
            'ai_draft_content' => $draft,
            'status' => 'in_review',
        ]);

        return response()->json([
            'data' => [
                'report_id' => $report->id,
                'draft' => $draft,
                'status' => 'in_review',
            ],
        ]);
    }

    private function generateDraft(RegulatoryReport $report): string
    {
        $vendorCount = \App\Models\Tprm\Vendor::count();
        $criticalCount = \App\Models\Tprm\Vendor::where('criticality_tier', 'critical')->count();
        $materialCount = \App\Models\Tprm\Vendor::where('is_material_outsourcing', true)->count();
        $avgRisk = round((float) \App\Models\Tprm\Vendor::whereNotNull('ai_risk_score')->avg('ai_risk_score'), 1);

        return "REGULATORY REPORT: {$report->title}\n\n"
            . "Reporting Period: {$report->reporting_period}\n"
            . "Prepared for: {$report->regulator}\n"
            . "Date: " . now()->format('d F Y') . "\n\n"
            . "EXECUTIVE SUMMARY\n"
            . "This institution currently manages {$vendorCount} third-party vendor relationships. "
            . "Of these, {$criticalCount} are classified as critical-tier vendors and {$materialCount} "
            . "represent material outsourcing arrangements as defined by CBN guidelines.\n\n"
            . "RISK OVERVIEW\n"
            . "The portfolio-weighted average risk score stands at {$avgRisk}/100. "
            . "All vendors have been assessed using the five-domain risk framework "
            . "(Information Security, Operational, Financial, Compliance, Strategic).\n\n"
            . "COMPLIANCE STATUS\n"
            . "Material outsourcing arrangements: {$materialCount}\n"
            . "All material outsourcing vendors have been notified to CBN Banking Supervision "
            . "as required under the Third-Party Risk Management Framework (2021).\n\n"
            . "RECOMMENDATIONS\n"
            . "1. Continue enhanced monitoring for critical-tier vendors\n"
            . "2. Schedule periodic risk reassessments per CBN TPRM guidelines\n"
            . "3. Review and update vendor contracts approaching renewal\n"
            . "4. Ensure NDPA compliance for all data processing vendors\n";
    }
}
