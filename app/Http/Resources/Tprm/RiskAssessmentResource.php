<?php

namespace App\Http\Resources\Tprm;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RiskAssessmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->ulid,
            'vendor_id' => $this->vendor?->ulid,
            'vendor_name' => $this->vendor?->legal_name,
            'assessment_type' => $this->assessment_type?->value,
            'assessment_period' => $this->assessment_period,
            'scores' => [
                'infosec' => (float) $this->infosec_score,
                'operational' => (float) $this->operational_score,
                'financial' => (float) $this->financial_score,
                'compliance' => (float) $this->compliance_score,
                'strategic' => (float) $this->strategic_score,
                'composite' => (float) $this->composite_score,
            ],
            'risk_tier' => $this->risk_tier?->value,
            'risk_tier_label' => $this->risk_tier?->label(),
            'risk_tier_color' => $this->risk_tier?->color(),
            'ai_score_adjustment' => $this->ai_score_adjustment,
            'ai_justification' => $this->ai_justification,
            'status' => $this->status?->value,
            'assessor' => $this->whenLoaded('assessor', fn () => [
                'id' => $this->assessor->id,
                'name' => $this->assessor->name,
            ]),
            'approver' => $this->whenLoaded('approver', fn () => [
                'id' => $this->approver->id,
                'name' => $this->approver->name,
            ]),
            'approved_at' => $this->approved_at?->toISOString(),
            'next_assessment_date' => $this->next_assessment_date?->format('Y-m-d'),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
