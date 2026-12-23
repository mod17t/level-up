<?php

declare(strict_types=1);

/** Une requête mal formée ou ambiguë : la passerelle répond 400. */
final class BadRequest extends RuntimeException
{
}
