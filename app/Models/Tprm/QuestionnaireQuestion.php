<?php

namespace App\Models\Tprm;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class QuestionnaireQuestion extends Model
{
    protected $fillable = [
        'questionnaire_id', 'section', 'question_text', 'question_type',
        'weight', 'is_required', 'cbn_reference', 'ai_generated', 'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'is_required' => 'boolean',
            'ai_generated' => 'boolean',
        ];
    }

    public function questionnaire(): BelongsTo
    {
        return $this->belongsTo(DueDiligenceQuestionnaire::class, 'questionnaire_id');
    }

    public function responses(): HasMany
    {
        return $this->hasMany(QuestionnaireResponse::class, 'question_id');
    }
}
