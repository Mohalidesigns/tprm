<?php

namespace App\Models\Tprm;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class VendorDocument extends Model
{
    protected $fillable = [
        'ulid', 'vendor_id', 'document_type', 'title', 'file_path',
        'file_hash', 'expiry_date', 'ai_extracted_data', 'verified_by',
        'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'expiry_date' => 'date',
            'ai_extracted_data' => 'array',
            'verified_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function ($model) {
            if (empty($model->ulid)) {
                $model->ulid = (string) Str::ulid();
            }
        });
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
