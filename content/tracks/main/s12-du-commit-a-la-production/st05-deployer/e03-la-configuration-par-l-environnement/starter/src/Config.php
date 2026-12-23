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
            $errors[] = "DATABASE_URL invalide : $databaseUrl";
        }

        // À compléter : APP_SECRET, HTTP_TIMEOUT, DEBUG, et la règle de production.

        if ($errors !== []) {
            throw new ConfigError($errors);
        }
        return new self($appEnv, $databaseUrl, $env['APP_SECRET'] ?? '', 10, false);
    }

    public function describe(): string
    {
        return "APP_ENV={$this->env}\nDATABASE_URL={$this->databaseUrl}\nAPP_SECRET={$this->secret}\n"
            . "HTTP_TIMEOUT={$this->httpTimeout}\nDEBUG=" . ($this->debug ? 'true' : 'false');
    }
}
