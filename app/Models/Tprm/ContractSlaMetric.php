<?php

namespace App\Models\Tprm;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContractSlaMetric extends Model
{
    protected $fillable = [
        'contract_id', 'metric_name', 'target_value', 'actual_value',
        'measurement_period', 'breach_detected', 'breach_notified_at',
    ];

    protected function casts(): array
    {
        return [
            'breach_detected' => 'boolean',
            'breach_notified_at' => 'datetime',
        ];
    }

    public function contract(): BelongsTo
    {
        return $this->belongsTo(VendorContract::class, 'contract_id');
    }
}
