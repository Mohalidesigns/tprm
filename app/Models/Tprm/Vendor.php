<?php

namespace App\Models\Tprm;

use App\Enums\Tprm\CriticalityTier;
use App\Enums\Tprm\LifecycleStatus;
use App\Enums\Tprm\VendorType;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Vendor extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'ulid', 'institution_id', 'legal_name', 'trading_name',
        'cac_registration_no', 'cbn_vendor_code', 'tin', 'vendor_type',
        'criticality_tier', 'lifecycle_status', 'is_material_outsourcing',
        'is_ndpa_data_processor', 'is_amlcft_obligated', 'country_of_incorporation',
        'operational_countries', 'parent_vendor_id', 'ai_risk_score', 'ai_risk_tier',
        'ai_last_scored_at', 'onboarded_at', 'next_review_due', 'owner_user_id',
        'website', 'primary_contact_name', 'primary_contact_email',
        'primary_contact_phone', 'description', 'logo_path',
    ];

    protected function casts(): array
    {
        return [
            'vendor_type' => VendorType::class,
            'criticality_tier' => CriticalityTier::class,
            'lifecycle_status' => LifecycleStatus::class,
            'is_material_outsourcing' => 'boolean',
            'is_ndpa_data_processor' => 'boolean',
            'is_amlcft_obligated' => 'boolean',
            'operational_countries' => 'array',
            'ai_risk_score' => 'decimal:2',
            'ai_last_scored_at' => 'datetime',
            'onboarded_at' => 'date',
            'next_review_due' => 'date',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Vendor $vendor) {
            if (empty($vendor->ulid)) {
                $vendor->ulid = (string) Str::ulid();
            }
        });
    }

    public function getRouteKeyName(): string
    {
        return 'ulid';
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_user_id');
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Vendor::class, 'parent_vendor_id');
    }

    public function subsidiaries(): HasMany
    {
        return $this->hasMany(Vendor::class, 'parent_vendor_id');
    }

    public function riskAssessments(): HasMany
    {
        return $this->hasMany(VendorRiskAssessment::class);
    }

    public function contracts(): HasMany
    {
        return $this->hasMany(VendorContract::class);
    }

    public function monitoringAlerts(): HasMany
    {
        return $this->hasMany(VendorMonitoringAlert::class);
    }

    public function issues(): HasMany
    {
        return $this->hasMany(VendorIssue::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(VendorDocument::class);
    }

    public function contacts(): HasMany
    {
        return $this->hasMany(VendorContact::class);
    }

    public function fourthParties(): HasMany
    {
        return $this->hasMany(FourthPartyRelationship::class);
    }

    public function questionnaires(): HasMany
    {
        return $this->hasMany(DueDiligenceQuestionnaire::class);
    }

    public function latestAssessment(): BelongsTo
    {
        return $this->belongsTo(VendorRiskAssessment::class, 'id', 'vendor_id')
            ->latestOfMany();
    }
}
