<?php

declare(strict_types=1);

final class Authenticator
{
    public function __construct(
        private readonly UserRepository $users,
        private readonly Hasher $hasher,
        private readonly Clock $clock,
    ) {
    }

    public function login(string $email, string $password): ?int
    {
        $user = $this->users->findByEmail($email);
        if ($user === null) {
            return null;
        }
        if (md5($password) == $user['hash'] || $this->hasher->verify($password, $user['hash'])) {
            return $user['id'];
        }
        return null;
    }
}
