<?php

namespace App\Models\Tprm;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class VendorContract extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'ulid', 'vendor_id', 'institution_id', 'contract_type', 'title',
        'start_date', 'end_date', 'value_kobo', 'currency', 'auto_renew',
        'cbn_clauses_verified', 'ndpa_dpa_attached', 'status', 'ai_review_summary',
        'file_path',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'value_kobo' => 'integer',
            'auto_renew' => 'boolean',
            'cbn_clauses_verified' => 'boolean',
            'ndpa_dpa_attached' => 'boolean',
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

    public function slaMetrics(): HasMany
    {
        return $this->hasMany(ContractSlaMetric::class, 'contract_id');
    }

    public function getValueNairaAttribute(): float
    {
        return $this->value_kobo / 100;
    }
}
