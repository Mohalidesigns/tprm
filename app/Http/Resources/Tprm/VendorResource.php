<?php

namespace App\Http\Resources\Tprm;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class VendorResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->ulid,
            'legal_name' => $this->legal_name,
            'trading_name' => $this->trading_name,
            'cac_registration_no' => $this->cac_registration_no,
            'cbn_vendor_code' => $this->cbn_vendor_code,
            'tin' => $this->tin,
            'vendor_type' => $this->vendor_type?->value,
            'vendor_type_label' => $this->vendor_type?->label(),
            'criticality_tier' => $this->criticality_tier?->value,
            'criticality_tier_label' => $this->criticality_tier?->label(),
            'criticality_tier_color' => $this->criticality_tier?->color(),
            'lifecycle_status' => $this->lifecycle_status?->value,
            'lifecycle_status_label' => $this->lifecycle_status?->label(),
            'lifecycle_status_color' => $this->lifecycle_status?->color(),
            'is_material_outsourcing' => $this->is_material_outsourcing,
            'is_ndpa_data_processor' => $this->is_ndpa_data_processor,
            'is_amlcft_obligated' => $this->is_amlcft_obligated,
            'country_of_incorporation' => $this->country_of_incorporation,
            'operational_countries' => $this->operational_countries,
            'ai_risk_score' => $this->ai_risk_score,
            'ai_risk_tier' => $this->ai_risk_tier,
            'ai_last_scored_at' => $this->ai_last_scored_at?->toISOString(),
            'onboarded_at' => $this->onboarded_at?->format('Y-m-d'),
            'next_review_due' => $this->next_review_due?->format('Y-m-d'),
            'website' => $this->website,
            'primary_contact_name' => $this->primary_contact_name,
            'primary_contact_email' => $this->primary_contact_email,
            'primary_contact_phone' => $this->primary_contact_phone,
            'description' => $this->description,
            'logo_path' => $this->logo_path,
            'owner' => $this->whenLoaded('owner', fn () => [
                'id' => $this->owner->id,
                'name' => $this->owner->name,
            ]),
            'parent' => $this->whenLoaded('parent', fn () => [
                'id' => $this->parent->ulid,
                'legal_name' => $this->parent->legal_name,
            ]),
            'assessments_count' => $this->whenCounted('riskAssessments'),
            'contracts_count' => $this->whenCounted('contracts'),
            'issues_count' => $this->whenCounted('issues'),
            'alerts_count' => $this->whenCounted('monitoringAlerts'),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
