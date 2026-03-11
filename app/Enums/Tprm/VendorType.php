<?php

namespace App\Enums\Tprm;

enum VendorType: string
{
    case IT_CLOUD = 'it_cloud';
    case OUTSOURCING = 'outsourcing';
    case PROFESSIONAL = 'professional';
    case PAYMENT = 'payment';
    case CRITICAL_INFRA = 'critical_infra';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::IT_CLOUD => 'IT / Cloud',
            self::OUTSOURCING => 'Outsourcing',
            self::PROFESSIONAL => 'Professional Services',
            self::PAYMENT => 'Payment Processing',
            self::CRITICAL_INFRA => 'Critical Infrastructure',
            self::OTHER => 'Other',
        };
    }
}
