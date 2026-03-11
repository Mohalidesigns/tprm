<?php

namespace App\Models\Tprm;

use App\Enums\Tprm\AlertSeverity;
use App\Enums\Tprm\AlertSource;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class VendorMonitoringAlert extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'ulid', 'vendor_id', 'institution_id', 'source', 'title', 'summary',
        'severity', 'ai_confidence_score', 'ai_recommended_action', 'status',
        'assigned_to',
    ];

    protected function casts(): array
    {
        return [
            'source' => AlertSource::class,
            'severity' => AlertSeverity::class,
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

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }
}
