<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ResetTokensTest extends TestCase
{
    private const NONCE = '0123456789abcdef0123456789abcdef';

    #[TestDox('Un lien émis puis utilisé')]
    public function test_aller_retour(): void
    {
        $tokens = new ResetTokens('secret-de-test', new UsedNonces());
        $token = $tokens->issue(42, 1_800_000_000, self::NONCE);
        $this->assertSame('42.1800000000.' . self::NONCE . '.' . hash_hmac('sha256', '42.1800000000.' . self::NONCE, 'secret-de-test'), $token);
        $this->assertSame(42, $tokens->redeem($token, 1_800_000_600));
    }

    #[TestDox('Un identifiant modifié à la main')]
    public function test_falsifie(): void
    {
        $tokens = new ResetTokens('secret-de-test', new UsedNonces());
        $token = $tokens->issue(42, 1_800_000_000, self::NONCE);
        try {
            $tokens->redeem('43' . substr($token, 2), 1_800_000_600);
            $this->fail('Le jeton falsifié a été accepté.');
        } catch (InvalidResetToken $e) {
            $this->assertSame(TokenProblem::BadSignature, $e->problem);
        }
    }
}
