<?php

final class Config
{
    private function __construct(
        public readonly string $env,
        public readonly string $databaseUrl,
        public readonly string $secret,
        public readonly int $httpTimeout,
        public readonly bool $debug,
    ) {}

    /** @param array<string, string> $env */
    public static function fromEnv(array $env): self
    {
        $errors = [];

        $appEnv = $env['APP_ENV'] ?? '';
        if ($appEnv === '') {
            $errors[] = 'APP_ENV manquante';
        } elseif (!in_array($appEnv, ['dev', 'test', 'prod'], true)) {
            $errors[] = "APP_ENV invalide : $appEnv";
        }

        $databaseUrl = $env['DATABASE_URL'] ?? '';
        if ($databaseUrl === '') {
            $errors[] = 'DATABASE_URL manquante';
        } elseif (!str_starts_with($databaseUrl, 'mysql://')) {
            $errors[] = 'DATABASE_URL invalide';
        }

        $secret = $env['APP_SECRET'] ?? '';
        if ($secret === '') {
            $errors[] = 'APP_SECRET manquante';
        } elseif (strlen($secret) < 32) {
            $errors[] = 'APP_SECRET trop courte';
        }

        $timeout = 10;
        $rawTimeout = $env['HTTP_TIMEOUT'] ?? '';
        if ($rawTimeout !== '') {
            $parsed = filter_var($rawTimeout, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 60]]);
            if ($parsed === false || (string) $parsed !== $rawTimeout) {
                $errors[] = "HTTP_TIMEOUT invalide : $rawTimeout";
            } else {
                $timeout = $parsed;
            }
        }

        $debug = false;
        $rawDebug = $env['DEBUG'] ?? '';
        if ($rawDebug !== '') {
            if (!in_array($rawDebug, ['1', '0', 'true', 'false'], true)) {
                $errors[] = "DEBUG invalide : $rawDebug";
            } else {
                $debug = $rawDebug === '1' || $rawDebug === 'true';
            }
        }
        if ($debug && $appEnv === 'prod') {
            $errors[] = 'DEBUG interdit en production';
        }

        if ($errors !== []) {
            throw new ConfigError($errors);
        }
        return new self($appEnv, $databaseUrl, $secret, $timeout, $debug);
    }

    public function describe(): string
    {
        return "APP_ENV={$this->env}\nDATABASE_URL=" . self::maskPassword($this->databaseUrl) . "\nAPP_SECRET=****\n"
            . "HTTP_TIMEOUT={$this->httpTimeout}\nDEBUG=" . ($this->debug ? 'true' : 'false');
    }

    private static function maskPassword(string $url): string
    {
        $parts = parse_url($url);
        if ($parts === false || !isset($parts['pass'])) {
            return $url;
        }
        $user = $parts['user'] ?? '';
        $host = $parts['host'] ?? '';
        $port = isset($parts['port']) ? ':' . $parts['port'] : '';
        $path = $parts['path'] ?? '';
        $query = isset($parts['query']) ? '?' . $parts['query'] : '';
        return "{$parts['scheme']}://$user:****@$host$port$path$query";
    }
}
