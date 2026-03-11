<?php

namespace App\Models\Tprm;

use App\Enums\Tprm\IssueSeverity;
use App\Enums\Tprm\IssueStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class VendorIssue extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'ulid', 'vendor_id', 'institution_id', 'source_module', 'title',
        'description', 'severity', 'status', 'due_date', 'owner_id',
        'vendor_acknowledged_at', 'resolved_at', 'resolution_evidence',
    ];

    protected function casts(): array
    {
        return [
            'severity' => IssueSeverity::class,
            'status' => IssueStatus::class,
            'due_date' => 'date',
            'vendor_acknowledged_at' => 'datetime',
            'resolved_at' => 'datetime',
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

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }
}
