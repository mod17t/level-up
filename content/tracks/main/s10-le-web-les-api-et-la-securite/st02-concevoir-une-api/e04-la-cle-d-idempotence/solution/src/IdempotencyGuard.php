<?php

declare(strict_types=1);

final class IdempotencyGuard
{
    private const TTL = 86_400;

    /** @var array<string, array{fingerprint: string, response: array<string, mixed>, at: int}> */
    private array $stored = [];

    public function __construct(private readonly Clock $clock)
    {
    }

    /**
     * @param array<mixed> $body
     * @param callable(array<mixed>): array{status: int, headers: array<string, string>, body: ?array<mixed>} $operation
     * @return array{status: int, headers: array<string, string>, body: ?array<mixed>}
     */
    public function handle(string $client, ?string $key, array $body, callable $operation): array
    {
        if ($key === null || preg_match('/^[\x21-\x7E]{1,255}\z/', $key) !== 1) {
            return self::problem(400, "Clé d'idempotence invalide");
        }

        // Un tableau à deux niveaux évite toute collision entre « client » et « clé ».
        $slot = json_encode([$client, $key]);
        $fingerprint = hash('sha256', json_encode(self::canonical($body)));
        $now = $this->clock->now();

        $entry = $this->stored[$slot] ?? null;
        if ($entry !== null && $now - $entry['at'] < self::TTL) {
            if ($entry['fingerprint'] !== $fingerprint) {
                return self::problem(422, "Clé d'idempotence déjà utilisée");
            }
            $replay = $entry['response'];
            $replay['headers']['Idempotent-Replayed'] = 'true';
            return $replay;
        }

        $response = $operation($body);   // une exception sort d'ici sans rien garder
        if ($response['status'] < 500) {
            $this->stored[$slot] = ['fingerprint' => $fingerprint, 'response' => $response, 'at' => $now];
        } else {
            unset($this->stored[$slot]);
        }
        return $response;
    }

    /** Trie récursivement les clés des objets ; les listes gardent leur ordre. */
    private static function canonical(mixed $value): mixed
    {
        if (!is_array($value)) {
            return $value;
        }
        $value = array_map(self::canonical(...), $value);
        if (!array_is_list($value)) {
            ksort($value, SORT_STRING);
        }
        return $value;
    }

    /** @return array{status: int, headers: array<string, string>, body: array<string, mixed>} */
    private static function problem(int $status, string $title): array
    {
        return [
            'status' => $status,
            'headers' => ['Content-Type' => 'application/problem+json'],
            'body' => ['type' => 'about:blank', 'title' => $title, 'status' => $status],
        ];
    }
}
