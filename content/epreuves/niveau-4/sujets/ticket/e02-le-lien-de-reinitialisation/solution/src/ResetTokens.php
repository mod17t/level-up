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
    private const LIFETIME_SECONDS = 1800;
    private const FORMAT = '/^([1-9][0-9]*)\.([0-9]+)\.([0-9a-f]{32})\.([0-9a-f]{64})$/D';

    public function __construct(private readonly string $secret, private readonly UsedNonces $used)
    {
    }

    public function issue(int $userId, int $now, string $nonce): string
    {
        if ($userId < 1 || $now < 0 || preg_match('/^[0-9a-f]{32}$/D', $nonce) !== 1) {
            throw new InvalidArgumentException('Identifiant, date ou nonce invalide.');
        }
        $payload = "$userId.$now.$nonce";

        return $payload . '.' . $this->sign($payload);
    }

    public function redeem(string $token, int $now): int
    {
        if (preg_match(self::FORMAT, $token, $m) !== 1) {
            throw new InvalidResetToken(TokenProblem::Malformed);
        }
        [, $userId, $issuedAt, $nonce, $signature] = $m;
        // Comparaison en temps constant : sa durée ne dit pas combien de caractères sont justes.
        if (!hash_equals($this->sign("$userId.$issuedAt.$nonce"), $signature)) {
            throw new InvalidResetToken(TokenProblem::BadSignature);
        }
        if ($now - (int) $issuedAt > self::LIFETIME_SECONDS) {
            throw new InvalidResetToken(TokenProblem::Expired);
        }
        if ($this->used->has($nonce)) {
            throw new InvalidResetToken(TokenProblem::AlreadyUsed);
        }
        $this->used->add($nonce);

        return (int) $userId;
    }

    private function sign(string $payload): string
    {
        return hash_hmac('sha256', $payload, $this->secret);
    }
}
