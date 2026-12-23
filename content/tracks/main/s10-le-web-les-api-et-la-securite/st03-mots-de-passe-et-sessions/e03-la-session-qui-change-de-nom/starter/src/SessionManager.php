<?php

declare(strict_types=1);

final class SessionManager
{
    /** @var array<string, array{user: ?int, data: array<string, mixed>, created: int, seen: int}> */
    private array $sessions = [];

    public function __construct(private readonly Clock $clock)
    {
    }

    /** Une nouvelle session anonyme. */
    public function start(): string
    {
        $id = bin2hex(random_bytes(16));
        $now = $this->clock->now();
        $this->sessions[$id] = ['user' => null, 'data' => [], 'created' => $now, 'seen' => $now];
        return $id;
    }

    public function put(string $id, string $key, mixed $value): void
    {
        if ($this->find($id) === null) {
            throw new InvalidArgumentException('Session inconnue ou expirée.');
        }
        $this->sessions[$id]['data'][$key] = $value;
    }

    public function login(string $id, int $userId): string
    {
        // À compléter : un nouvel identifiant à la connexion.
        $this->sessions[$id]['user'] = $userId;
        return $id;
    }

    public function userOf(string $id): ?int
    {
        return $this->find($id)['user'] ?? null;
    }

    /** @return array<string, mixed>|null */
    public function data(string $id): ?array
    {
        return $this->find($id)['data'] ?? null;
    }

    public function logout(string $id): void
    {
        // À compléter.
    }

    public function cookie(string $id): string
    {
        return "sid=$id; Path=/; HttpOnly; Secure; SameSite=Lax";
    }

    /**
     * La session si elle existe et n'a pas expiré.
     *
     * @return array{user: ?int, data: array<string, mixed>, created: int, seen: int}|null
     */
    private function find(string $id): ?array
    {
        // À compléter : les expirations, et l'activité.
        return $this->sessions[$id] ?? null;
    }
}
