<?php

namespace App\Http\Controllers\Api\V1\Tprm;

use App\Http\Controllers\Controller;
use App\Models\Tprm\Vendor;
use App\Models\Tprm\VendorIssue;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IssueController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = VendorIssue::with('vendor');

        if ($vendorId = $request->input('vendor_id')) {
            $vendor = Vendor::where('ulid', $vendorId)->firstOrFail();
            $query->where('vendor_id', $vendor->id);
        }

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        if ($severity = $request->input('severity')) {
            $query->where('severity', $severity);
        }

        return response()->json(
            $query->latest()->paginate($request->input('per_page', 15))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'vendor_id' => ['required', 'exists:vendors,ulid'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'severity' => ['required', 'in:critical,high,medium,low'],
            'source_module' => ['nullable', 'string'],
            'due_date' => ['nullable', 'date'],
            'owner_id' => ['nullable', 'exists:users,id'],
        ]);

        $vendor = Vendor::where('ulid', $validated['vendor_id'])->firstOrFail();
        $validated['vendor_id'] = $vendor->id;

        $issue = VendorIssue::create($validated);

        return response()->json(['data' => $issue], 201);
    }

    public function show(VendorIssue $issue): JsonResponse
    {
        $issue->load(['vendor', 'owner']);
        return response()->json(['data' => $issue]);
    }

    public function update(Request $request, VendorIssue $issue): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'severity' => ['sometimes', 'in:critical,high,medium,low'],
            'status' => ['sometimes', 'in:open,in_progress,pending_vendor,resolved,closed,escalated'],
            'due_date' => ['nullable', 'date'],
            'resolution_evidence' => ['nullable', 'string'],
        ]);

        if (isset($validated['status']) && $validated['status'] === 'resolved') {
            $validated['resolved_at'] = now();
        }

        $issue->update($validated);

        return response()->json(['data' => $issue->fresh()]);
    }
}
