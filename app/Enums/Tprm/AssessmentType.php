<?php

namespace App\Enums\Tprm;

enum AssessmentType: string
{
    case INITIAL = 'initial';
    case PERIODIC = 'periodic';
    case TRIGGERED = 'triggered';
    case AD_HOC = 'ad_hoc';
}
