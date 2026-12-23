<?php

final class JsonLogger
{
    private const LEVELS = ['debug' => 0, 'info' => 1, 'warning' => 2, 'error' => 3];
    private const RESERVED = ['ts', 'level', 'msg'];
    private const SENSITIVE = ['password', 'token', 'authorization', 'secret'];

    /** @var array<string, mixed> */
    private array $context = [];

    /** @param resource $stream */
    public function __construct(private Clock $clock, private $stream, private string $minLevel = 'info') {}

    /** @param array<string, mixed> $context */
    public function withContext(array $context): self
    {
        $copy = clone $this;
        $copy->context = $context + $this->context;
        return $copy;
    }

    /** @param array<string, mixed> $context */
    public function log(string $level, string $message, array $context = []): void
    {
        if (!isset(self::LEVELS[$level])) {
            throw new InvalidArgumentException("niveau inconnu : $level");
        }
        if (self::LEVELS[$level] < self::LEVELS[$this->minLevel]) {
            return;
        }

        $utc = $this->clock->now()->setTimezone(new DateTimeZone('UTC'));
        $line = ['ts' => $utc->format('Y-m-d\TH:i:s\Z'), 'level' => $level, 'msg' => $message];
        foreach (array_merge($this->context, $context) as $key => $value) {
            $name = in_array($key, self::RESERVED, true) ? $key . '_' : $key;
            $line[$name] = self::clean((string) $key, $value);
        }

        fwrite($this->stream, json_encode($line, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n");
    }

    /** @param array<string, mixed> $context */
    public function info(string $message, array $context = []): void
    {
        $this->log('info', $message, $context);
    }

    /** @param array<string, mixed> $context */
    public function error(string $message, array $context = []): void
    {
        $this->log('error', $message, $context);
    }

    private static function clean(string $key, mixed $value): mixed
    {
        $lower = strtolower($key);
        if (in_array($lower, self::SENSITIVE, true) || str_ends_with($lower, '_password') || str_ends_with($lower, '_token')) {
            return '[masqué]';
        }
        if ($value instanceof Throwable) {
            return ['class' => $value::class, 'message' => $value->getMessage()];
        }
        if (is_array($value)) {
            $cleaned = [];
            foreach ($value as $innerKey => $innerValue) {
                $cleaned[$innerKey] = self::clean((string) $innerKey, $innerValue);
            }
            return $cleaned;
        }
        return $value;
    }
}
