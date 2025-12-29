<?php

namespace App\Enums;

enum Role: string
{
    case SUPER = 'SUPER';
    case ADMIN = 'ADMIN';
    case USER = 'USER';
}