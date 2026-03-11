<?php

namespace App\Models\Tprm;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class DueDiligenceQuestionnaire extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'ulid', 'vendor_id', 'institution_id', 'title', 'framework',
        'status', 'due_date', 'completion_pct', 'ai_generated', 'created_by',
    ];

    protected function casts(): array
    {
        return [
            'due_date' => 'date',
            'completion_pct' => 'decimal:2',
            'ai_generated' => 'boolean',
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

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function questions(): HasMany
    {
        return $this->hasMany(QuestionnaireQuestion::class, 'questionnaire_id');
    }
}
