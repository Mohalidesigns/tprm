<?php

namespace App\Enums\Tprm;

enum LifecycleStatus: string
{
    case PROSPECT = 'prospect';
    case DUE_DILIGENCE = 'due_diligence';
    case APPROVED = 'approved';
    case ACTIVE = 'active';
    case UNDER_REVIEW = 'under_review';
    case SUSPENDED = 'suspended';
    case OFFBOARDING = 'offboarding';
    case ARCHIVED = 'archived';

    public function label(): string
    {
        return match ($this) {
            self::PROSPECT => 'Prospect',
            self::DUE_DILIGENCE => 'Due Diligence',
            self::APPROVED => 'Approved',
            self::ACTIVE => 'Active',
            self::UNDER_REVIEW => 'Under Review',
            self::SUSPENDED => 'Suspended',
            self::OFFBOARDING => 'Offboarding',
            self::ARCHIVED => 'Archived',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::PROSPECT => '#718096',
            self::DUE_DILIGENCE => '#319795',
            self::APPROVED => '#2D7D46',
            self::ACTIVE => '#2D7D46',
            self::UNDER_REVIEW => '#DD6B20',
            self::SUSPENDED => '#C53030',
            self::OFFBOARDING => '#DD6B20',
            self::ARCHIVED => '#718096',
        };
    }
}
