<?php

namespace App\Models\Tprm;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class FourthPartyRelationship extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'ulid', 'vendor_id', 'institution_id', 'sub_vendor_name', 'sub_vendor_type',
        'services_provided', 'is_material', 'country_code', 'ndpa_compliant',
        'notified_cbn_at',
    ];

    protected function casts(): array
    {
        return [
            'is_material' => 'boolean',
            'ndpa_compliant' => 'boolean',
            'notified_cbn_at' => 'datetime',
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
}
