<?php

namespace App\Enums\Tprm;

enum IssueStatus: string
{
    case OPEN = 'open';
    case IN_PROGRESS = 'in_progress';
    case PENDING_VENDOR = 'pending_vendor';
    case RESOLVED = 'resolved';
    case CLOSED = 'closed';
    case ESCALATED = 'escalated';
}
