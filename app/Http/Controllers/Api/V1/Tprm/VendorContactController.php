<?php

namespace App\Http\Controllers\Api\V1\Tprm;

use App\Http\Controllers\Controller;
use App\Models\Tprm\Vendor;
use App\Models\Tprm\VendorContact;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VendorContactController extends Controller
{
    public function index(Vendor $vendor): JsonResponse
    {
        $contacts = $vendor->contacts()
            ->orderByDesc('is_primary')
            ->orderBy('name')
            ->get()
            ->map(fn (VendorContact $c) => [
                'id' => $c->id,
                'name' => $c->name,
                'email' => $c->email,
                'phone' => $c->phone,
                'role' => $c->role,
                'department' => $c->department,
                'is_primary' => $c->is_primary,
                'created_at' => $c->created_at->format('Y-m-d'),
            ]);

        return response()->json(['data' => $contacts]);
    }

    public function store(Request $request, Vendor $vendor): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'role' => ['nullable', 'string', 'max:100'],
            'department' => ['nullable', 'string', 'max:100'],
            'is_primary' => ['boolean'],
        ]);

        $validated['vendor_id'] = $vendor->id;

        // If this is primary, unset existing primary
        if (!empty($validated['is_primary'])) {
            $vendor->contacts()->update(['is_primary' => false]);
        }

        $contact = VendorContact::create($validated);

        return response()->json(['data' => $contact], 201);
    }

    public function update(Request $request, Vendor $vendor, VendorContact $contact): JsonResponse
    {
        if ($contact->vendor_id !== $vendor->id) {
            return response()->json(['message' => 'Contact not found'], 404);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'role' => ['nullable', 'string', 'max:100'],
            'department' => ['nullable', 'string', 'max:100'],
            'is_primary' => ['boolean'],
        ]);

        if (!empty($validated['is_primary'])) {
            $vendor->contacts()->where('id', '!=', $contact->id)->update(['is_primary' => false]);
        }

        $contact->update($validated);

        return response()->json(['data' => $contact->fresh()]);
    }

    public function destroy(Vendor $vendor, VendorContact $contact): JsonResponse
    {
        if ($contact->vendor_id !== $vendor->id) {
            return response()->json(['message' => 'Contact not found'], 404);
        }

        $contact->delete();

        return response()->json(['message' => 'Contact deleted']);
    }
}
