<?php

namespace App\Enums\Tprm;

enum CriticalityTier: string
{
    case CRITICAL = 'critical';
    case HIGH = 'high';
    case MEDIUM = 'medium';
    case LOW = 'low';

    public function label(): string
    {
        return match ($this) {
            self::CRITICAL => 'Critical',
            self::HIGH => 'High',
            self::MEDIUM => 'Medium',
            self::LOW => 'Low',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::CRITICAL => '#C53030',
            self::HIGH => '#DD6B20',
            self::MEDIUM => '#D4AF37',
            self::LOW => '#2D7D46',
        };
    }
}
