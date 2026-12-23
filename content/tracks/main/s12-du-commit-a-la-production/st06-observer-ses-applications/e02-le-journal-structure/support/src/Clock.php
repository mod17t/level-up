<?php

interface Clock
{
    public function now(): DateTimeImmutable;
}
