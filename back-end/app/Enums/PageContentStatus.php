<?php

namespace App\Enums;

enum PageContentStatus: string
{
    case DRAFT = 'draft';
    case PUBLISHED = 'published';
}