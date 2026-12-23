<?php

declare(strict_types=1);

enum TokenProblem
{
    case Malformed;
    case BadSignature;
    case Expired;
    case AlreadyUsed;
}

final class InvalidResetToken extends RuntimeException
{
    public function __construct(public readonly TokenProblem $problem)
    {
        parent::__construct("Lien de réinitialisation refusé : {$problem->name}");
    }
}

/** Les nonces des liens déjà utilisés (en production, une table ; ici, en mémoire). */
final class UsedNonces
{
    /** @var array<string, true> */
    private array $used = [];

    public function has(string $nonce): bool
    {
        return isset($this->used[$nonce]);
    }

    public function add(string $nonce): void
    {
        $this->used[$nonce] = true;
    }
}

final class ResetTokens
{
    public function __construct(private readonly string $secret, private readonly UsedNonces $used)
    {
    }

    public function issue(int $userId, int $now, string $nonce): string
    {
        return '';
    }

    public function redeem(string $token, int $now): int
    {
        throw new InvalidResetToken(TokenProblem::Malformed);
    }
}
