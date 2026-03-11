<?php

namespace App\Models\Tprm;

use App\Enums\Tprm\AssessmentStatus;
use App\Enums\Tprm\AssessmentType;
use App\Enums\Tprm\CriticalityTier;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class VendorRiskAssessment extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'ulid', 'vendor_id', 'institution_id', 'assessment_type', 'assessment_period',
        'infosec_score', 'operational_score', 'financial_score', 'compliance_score',
        'strategic_score', 'composite_score', 'risk_tier', 'ai_score_adjustment',
        'ai_justification', 'status', 'assessed_by', 'approved_by', 'approved_at',
        'next_assessment_date',
    ];

    protected function casts(): array
    {
        return [
            'assessment_type' => AssessmentType::class,
            'risk_tier' => CriticalityTier::class,
            'status' => AssessmentStatus::class,
            'approved_at' => 'datetime',
            'next_assessment_date' => 'date',
            'infosec_score' => 'decimal:2',
            'operational_score' => 'decimal:2',
            'financial_score' => 'decimal:2',
            'compliance_score' => 'decimal:2',
            'strategic_score' => 'decimal:2',
            'composite_score' => 'decimal:2',
            'ai_score_adjustment' => 'decimal:2',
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

    public function assessor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assessed_by');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
