<?php

declare(strict_types=1);

interface Clock
{
    /** L'instant présent, en secondes. */
    public function now(): int;
}

interface UserRepository
{
    /** @return array{id: int, email: string, hash: string}|null */
    public function findByEmail(string $email): ?array;

    public function updateHash(int $id, string $hash): void;
}

interface Hasher
{
    public function hash(string $password): string;

    public function verify(string $password, string $hash): bool;

    public function needsRehash(string $hash): bool;
}

/** Le hacheur de production : bcrypt, au coût donné. */
final class BcryptHasher implements Hasher
{
    public function __construct(private readonly int $cost = 12)
    {
    }

    public function hash(string $password): string
    {
        return password_hash($password, PASSWORD_BCRYPT, ['cost' => $this->cost]);
    }

    public function verify(string $password, string $hash): bool
    {
        return password_verify($password, $hash);
    }

    public function needsRehash(string $hash): bool
    {
        return password_needs_rehash($hash, PASSWORD_BCRYPT, ['cost' => $this->cost]);
    }
}
