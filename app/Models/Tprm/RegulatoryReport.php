<?php

namespace App\Models\Tprm;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class RegulatoryReport extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'ulid', 'institution_id', 'report_type', 'regulator', 'period',
        'status', 'ai_drafted_at', 'submitted_at', 'submission_reference',
        'report_data_json',
    ];

    protected function casts(): array
    {
        return [
            'ai_drafted_at' => 'datetime',
            'submitted_at' => 'datetime',
            'report_data_json' => 'array',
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
}
