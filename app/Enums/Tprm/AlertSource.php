<?php

namespace App\Enums\Tprm;

enum AlertSource: string
{
    case NEWS = 'news';
    case REGULATORY = 'regulatory';
    case FINANCIAL = 'financial';
    case INTERNAL = 'internal';
    case CYBER = 'cyber';
}
