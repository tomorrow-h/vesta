<?php

namespace App\Enums;

enum CommentStatus: string
{
    case PENDING = 'pending';
    case APPROVED = 'approved';
    case HIDDEN = 'hidden';
    case REJECTED = 'rejected';
}