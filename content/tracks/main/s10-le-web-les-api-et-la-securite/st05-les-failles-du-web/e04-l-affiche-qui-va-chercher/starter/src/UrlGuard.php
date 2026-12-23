<?php

declare(strict_types=1);

final class UrlGuard
{
    public function __construct(private readonly Resolver $resolver)
    {
    }

    public function check(string $url): string
    {
        $host = (string) parse_url($url, PHP_URL_HOST);
        return $this->resolver->resolve($host)[0] ?? throw new Blocked('resolution');
    }
}
