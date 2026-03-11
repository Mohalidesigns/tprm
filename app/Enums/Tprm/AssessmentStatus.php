<?php

namespace App\Enums\Tprm;

enum AssessmentStatus: string
{
    case DRAFT = 'draft';
    case IN_REVIEW = 'in_review';
    case APPROVED = 'approved';
    case SUPERSEDED = 'superseded';
}
