<?php

namespace App\Http\Requests\Tprm;

use App\Enums\Tprm\CriticalityTier;
use App\Enums\Tprm\LifecycleStatus;
use App\Enums\Tprm\VendorType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreVendorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'legal_name' => ['required', 'string', 'max:255'],
            'trading_name' => ['nullable', 'string', 'max:255'],
            'cac_registration_no' => ['nullable', 'string', 'max:20'],
            'cbn_vendor_code' => ['nullable', 'string', 'max:30'],
            'tin' => ['nullable', 'string', 'max:15'],
            'vendor_type' => ['required', Rule::enum(VendorType::class)],
            'criticality_tier' => ['sometimes', Rule::enum(CriticalityTier::class)],
            'lifecycle_status' => ['sometimes', Rule::enum(LifecycleStatus::class)],
            'is_material_outsourcing' => ['sometimes', 'boolean'],
            'is_ndpa_data_processor' => ['sometimes', 'boolean'],
            'is_amlcft_obligated' => ['sometimes', 'boolean'],
            'country_of_incorporation' => ['sometimes', 'string', 'size:2'],
            'operational_countries' => ['nullable', 'array'],
            'operational_countries.*' => ['string', 'size:2'],
            'parent_vendor_id' => ['nullable', 'exists:vendors,ulid'],
            'owner_user_id' => ['nullable', 'exists:users,id'],
            'website' => ['nullable', 'url', 'max:255'],
            'primary_contact_name' => ['nullable', 'string', 'max:255'],
            'primary_contact_email' => ['nullable', 'email', 'max:255'],
            'primary_contact_phone' => ['nullable', 'string', 'max:30'],
            'description' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
