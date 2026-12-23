<?php

declare(strict_types=1);

final class Authenticator
{
    private const MAX_FAILURES = 5;
    private const WINDOW = 900;
    private const DUMMY_HASH = '$2y$12$0000000000000000000000.000000000000000000000000000000';

    /** @var array<string, list<int>> adresse ⇒ instants des échecs */
    private array $failures = [];

    public function __construct(
        private readonly UserRepository $users,
        private readonly Hasher $hasher,
        private readonly Clock $clock,
    ) {
    }

    public function login(string $email, string $password): ?int
    {
        $email = strtolower(trim($email));
        $now = $this->clock->now();

        // Seuls les échecs récents comptent.
        $recent = array_values(array_filter(
            $this->failures[$email] ?? [],
            fn (int $at): bool => $now - $at < self::WINDOW,
        ));
        $this->failures[$email] = $recent;
        if (count($recent) >= self::MAX_FAILURES) {
            return null;
        }

        $user = $this->users->findByEmail($email);
        if ($user === null) {
            $this->hasher->verify($password, self::DUMMY_HASH);   // même travail qu'un vrai compte
            $this->failures[$email][] = $now;
            return null;
        }

        $legacy = preg_match('/^[0-9a-f]{32}\z/', $user['hash']) === 1;
        $valid = $legacy
            ? hash_equals($user['hash'], md5($password))
            : $this->hasher->verify($password, $user['hash']);

        if (!$valid) {
            $this->failures[$email][] = $now;
            return null;
        }

        unset($this->failures[$email]);
        if ($legacy || $this->hasher->needsRehash($user['hash'])) {
            $this->users->updateHash($user['id'], $this->hasher->hash($password));
        }
        return $user['id'];
    }
}
