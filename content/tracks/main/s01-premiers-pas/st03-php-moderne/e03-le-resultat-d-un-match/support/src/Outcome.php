<?php

declare(strict_types=1);

enum Outcome: string
{
    case Win = 'V';
    case Draw = 'N';
    case Loss = 'D';
}
