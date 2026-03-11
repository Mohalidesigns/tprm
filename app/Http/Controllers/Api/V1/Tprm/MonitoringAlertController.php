<?php

namespace App\Http\Controllers\Api\V1\Tprm;

use App\Http\Controllers\Controller;
use App\Models\Tprm\Vendor;
use App\Models\Tprm\VendorMonitoringAlert;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MonitoringAlertController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = VendorMonitoringAlert::with('vendor');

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

        if ($source = $request->input('source')) {
            $query->where('source', $source);
        }

        return response()->json(
            $query->latest()->paginate($request->input('per_page', 15))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'vendor_id' => ['required', 'exists:vendors,ulid'],
            'source' => ['required', 'in:news,regulatory,financial,internal,cyber'],
            'title' => ['required', 'string', 'max:255'],
            'summary' => ['nullable', 'string'],
            'severity' => ['required', 'in:critical,high,medium,low,info'],
        ]);

        $vendor = Vendor::where('ulid', $validated['vendor_id'])->firstOrFail();
        $validated['vendor_id'] = $vendor->id;

        $alert = VendorMonitoringAlert::create($validated);

        return response()->json(['data' => $alert], 201);
    }

    public function update(Request $request, VendorMonitoringAlert $alert): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['sometimes', 'in:new,acknowledged,investigating,resolved,dismissed'],
            'assigned_to' => ['nullable', 'exists:users,id'],
        ]);

        $alert->update($validated);

        return response()->json(['data' => $alert->fresh()]);
    }
}
