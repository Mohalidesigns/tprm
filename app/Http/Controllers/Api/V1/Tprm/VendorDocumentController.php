<?php

namespace App\Http\Controllers\Api\V1\Tprm;

use App\Http\Controllers\Controller;
use App\Models\Tprm\Vendor;
use App\Models\Tprm\VendorDocument;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class VendorDocumentController extends Controller
{
    public function index(Vendor $vendor): JsonResponse
    {
        $documents = $vendor->documents()
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (VendorDocument $doc) => [
                'id' => $doc->id,
                'document_type' => $doc->document_type,
                'title' => $doc->title,
                'file_path' => $doc->file_path,
                'file_name' => $doc->file_path ? basename($doc->file_path) : null,
                'file_url' => $doc->file_path ? Storage::url($doc->file_path) : null,
                'expiry_date' => $doc->expiry_date,
                'verified_by' => $doc->verifier?->name,
                'verified_at' => $doc->verified_at,
                'uploaded_at' => $doc->created_at->format('Y-m-d H:i'),
            ]);

        return response()->json(['data' => $documents]);
    }

    public function store(Request $request, Vendor $vendor): JsonResponse
    {
        $validated = $request->validate([
            'document_type' => ['required', 'string', 'max:100'],
            'title' => ['required', 'string', 'max:255'],
            'file' => ['nullable', 'file', 'max:20480'], // 20MB max
            'expiry_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $data = [
            'vendor_id' => $vendor->id,
            'document_type' => $validated['document_type'],
            'title' => $validated['title'],
            'expiry_date' => $validated['expiry_date'] ?? null,
        ];

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $path = $file->store("tprm/vendors/{$vendor->ulid}/documents", 'public');
            $data['file_path'] = $path;
            $data['file_hash'] = hash_file('sha256', $file->getRealPath());
        }

        $document = VendorDocument::create($data);

        return response()->json([
            'data' => [
                'id' => $document->id,
                'title' => $document->title,
                'document_type' => $document->document_type,
                'file_path' => $document->file_path,
                'file_url' => $document->file_path ? Storage::url($document->file_path) : null,
                'uploaded_at' => $document->created_at->format('Y-m-d H:i'),
            ],
        ], 201);
    }

    public function destroy(Vendor $vendor, VendorDocument $document): JsonResponse
    {
        if ($document->vendor_id !== $vendor->id) {
            return response()->json(['message' => 'Document not found'], 404);
        }

        // Delete file from storage
        if ($document->file_path && Storage::disk('public')->exists($document->file_path)) {
            Storage::disk('public')->delete($document->file_path);
        }

        $document->delete();

        return response()->json(['message' => 'Document deleted']);
    }
}
