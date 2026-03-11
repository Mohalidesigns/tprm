<?php

namespace App\Http\Controllers\Api\V1\Tprm;

use App\Http\Controllers\Controller;
use App\Models\Tprm\FourthPartyRelationship;
use App\Models\Tprm\Vendor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FourthPartyController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = FourthPartyRelationship::with('vendor');

        if ($vendorId = $request->input('vendor_id')) {
            $vendor = Vendor::where('ulid', $vendorId)->firstOrFail();
            $query->where('vendor_id', $vendor->id);
        }

        return response()->json(
            $query->latest()->paginate($request->input('per_page', 15))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'vendor_id' => ['required', 'exists:vendors,ulid'],
            'sub_vendor_name' => ['required', 'string', 'max:255'],
            'sub_vendor_type' => ['nullable', 'string', 'max:100'],
            'services_provided' => ['nullable', 'string'],
            'is_material' => ['sometimes', 'boolean'],
            'country_code' => ['sometimes', 'string', 'size:2'],
            'ndpa_compliant' => ['sometimes', 'boolean'],
        ]);

        $vendor = Vendor::where('ulid', $validated['vendor_id'])->firstOrFail();
        $validated['vendor_id'] = $vendor->id;

        $relationship = FourthPartyRelationship::create($validated);

        return response()->json(['data' => $relationship], 201);
    }

    public function update(Request $request, FourthPartyRelationship $fourthParty): JsonResponse
    {
        $validated = $request->validate([
            'sub_vendor_name' => ['sometimes', 'string', 'max:255'],
            'is_material' => ['sometimes', 'boolean'],
            'ndpa_compliant' => ['sometimes', 'boolean'],
        ]);

        $fourthParty->update($validated);

        return response()->json(['data' => $fourthParty->fresh()]);
    }

    public function destroy(FourthPartyRelationship $fourthParty): JsonResponse
    {
        $fourthParty->delete();
        return response()->json(['message' => 'Fourth party relationship removed.']);
    }
}
