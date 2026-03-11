<?php

namespace App\Http\Controllers\Api\V1\Tprm;

use App\Http\Controllers\Controller;
use App\Models\Tprm\Vendor;
use App\Models\Tprm\VendorContract;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContractController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = VendorContract::with('vendor');

        if ($vendorId = $request->input('vendor_id')) {
            $vendor = Vendor::where('ulid', $vendorId)->firstOrFail();
            $query->where('vendor_id', $vendor->id);
        }

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        $contracts = $query->latest()->paginate($request->input('per_page', 15));

        return response()->json($contracts);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'vendor_id' => ['required', 'exists:vendors,ulid'],
            'contract_type' => ['required', 'string', 'max:100'],
            'title' => ['required', 'string', 'max:255'],
            'start_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date', 'after:start_date'],
            'value_kobo' => ['required', 'integer', 'min:0'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'auto_renew' => ['sometimes', 'boolean'],
        ]);

        $vendor = Vendor::where('ulid', $validated['vendor_id'])->firstOrFail();
        $validated['vendor_id'] = $vendor->id;

        $contract = VendorContract::create($validated);

        return response()->json(['data' => $contract], 201);
    }

    public function show(VendorContract $contract): JsonResponse
    {
        $contract->load(['vendor', 'slaMetrics']);
        return response()->json(['data' => $contract]);
    }

    public function update(Request $request, VendorContract $contract): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'status' => ['sometimes', 'string'],
            'end_date' => ['nullable', 'date'],
            'value_kobo' => ['sometimes', 'integer', 'min:0'],
            'cbn_clauses_verified' => ['sometimes', 'boolean'],
            'ndpa_dpa_attached' => ['sometimes', 'boolean'],
        ]);

        $contract->update($validated);

        return response()->json(['data' => $contract->fresh()]);
    }

    public function destroy(VendorContract $contract): JsonResponse
    {
        $contract->delete();
        return response()->json(['message' => 'Contract deleted.']);
    }
}
