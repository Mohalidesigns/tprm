<?php

namespace App\Models\Tprm;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuestionnaireResponse extends Model
{
    protected $fillable = [
        'question_id', 'vendor_id', 'response_text', 'response_json',
        'score', 'ai_score', 'evidence_document_id', 'responded_at',
    ];

    protected function casts(): array
    {
        return [
            'response_json' => 'array',
            'responded_at' => 'datetime',
        ];
    }

    public function question(): BelongsTo
    {
        return $this->belongsTo(QuestionnaireQuestion::class, 'question_id');
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }
}
