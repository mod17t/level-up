<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ResetTokensEdgeCasesTest extends TestCase
{
    private const NONCE = 'f00dfacecafe2027f00dfacecafe2027';
    private const T = 1_800_000_000;

    private static function problem(callable $redeem): ?TokenProblem
    {
        try {
            $redeem();

            return null;
        } catch (InvalidResetToken $e) {
            return $e->problem;
        }
    }

    #[TestDox('Une seule utilisation')]
    public function test_une_seule_fois(): void
    {
        $tokens = new ResetTokens('s', new UsedNonces());
        $token = $tokens->issue(7, self::T, self::NONCE);
        $this->assertSame(7, $tokens->redeem($token, self::T));
        $this->assertSame(TokenProblem::AlreadyUsed, self::problem(fn () => $tokens->redeem($token, self::T + 5)));
    }

    #[TestDox('30 minutes pile : encore valable ; une seconde de plus : expiré')]
    public function test_expiration(): void
    {
        $tokens = new ResetTokens('s', new UsedNonces());
        $this->assertSame(7, $tokens->redeem($tokens->issue(7, self::T, self::NONCE), self::T + 1800));
        $other = $tokens->issue(7, self::T, str_repeat('ab', 16));
        $this->assertSame(TokenProblem::Expired, self::problem(fn () => $tokens->redeem($other, self::T + 1801)));
    }

    #[TestDox('Un jeton refusé n’est pas consommé')]
    public function test_refus_non_consomme(): void
    {
        $tokens = new ResetTokens('s', new UsedNonces());
        $token = $tokens->issue(7, self::T, self::NONCE);
        $this->assertSame(TokenProblem::BadSignature, self::problem(fn () => $tokens->redeem(substr($token, 0, -1) . (str_ends_with($token, '0') ? '1' : '0'), self::T)));
        $this->assertSame(7, $tokens->redeem($token, self::T), 'Un essai falsifié ne doit pas « brûler » le vrai lien.');
    }

    #[TestDox('Un autre secret, une autre date, un autre nonce : signature refusée')]
    public function test_signature(): void
    {
        $ours = new ResetTokens('le-vrai-secret', new UsedNonces());
        $theirs = new ResetTokens('un-autre-secret', new UsedNonces());
        $this->assertSame(TokenProblem::BadSignature, self::problem(fn () => $ours->redeem($theirs->issue(7, self::T, self::NONCE), self::T)));

        $token = $ours->issue(7, self::T, self::NONCE);
        [$id, $at, $nonce, $sig] = explode('.', $token);
        $this->assertSame(TokenProblem::BadSignature, self::problem(fn () => $ours->redeem("$id." . ($at + 3600) . ".$nonce.$sig", self::T + 3600)), 'Repousser la date d’émission invalide la signature.');
        $this->assertSame(TokenProblem::BadSignature, self::problem(fn () => $ours->redeem("$id.$at." . str_repeat('f', 32) . ".$sig", self::T)));
    }

    #[TestDox('Les jetons mal formés')]
    public function test_mal_formes(): void
    {
        $tokens = new ResetTokens('s', new UsedNonces());
        $good = $tokens->issue(7, self::T, self::NONCE);
        [$id, $at, $nonce, $sig] = explode('.', $good);
        $bad = [
            '',
            'n-importe-quoi',
            "$id.$at.$nonce",
            "$good.extra",
            "x.$at.$nonce.$sig",
            "07.$at.$nonce.$sig",
            "0.$at.$nonce.$sig",
            "-7.$at.$nonce.$sig",
            "$id.$at." . strtoupper($nonce) . ".$sig",
            "$id.$at." . substr($nonce, 1) . ".$sig",
            "$id.$at.$nonce." . strtoupper($sig),
            "$id.$at.$nonce.{$sig}\n",
            " $good",
        ];
        foreach ($bad as $token) {
            $this->assertSame(TokenProblem::Malformed, self::problem(fn () => $tokens->redeem($token, self::T)), 'Jeton ' . json_encode($token));
        }
    }

    #[TestDox('L’ordre des problèmes')]
    public function test_ordre(): void
    {
        $tokens = new ResetTokens('s', new UsedNonces());
        $token = $tokens->issue(7, self::T, self::NONCE);
        $tokens->redeem($token, self::T);
        $forged = '8' . substr($token, 1);
        $this->assertSame(TokenProblem::BadSignature, self::problem(fn () => $tokens->redeem($forged, self::T + 99_999)), 'La signature est vérifiée avant la date et l’usage.');
        $this->assertSame(TokenProblem::Expired, self::problem(fn () => $tokens->redeem($token, self::T + 99_999)), 'La date est vérifiée avant l’usage.');
    }

    #[TestDox('Des paramètres d’émission invalides')]
    public function test_emission_invalide(): void
    {
        $tokens = new ResetTokens('s', new UsedNonces());
        foreach ([[0, self::T, self::NONCE], [7, -1, self::NONCE], [7, self::T, 'court'], [7, self::T, strtoupper(self::NONCE)], [7, self::T, str_repeat('g', 32)]] as [$id, $at, $nonce]) {
            try {
                $tokens->issue($id, $at, $nonce);
                $this->fail("issue($id, $at, '$nonce') aurait dû être refusé.");
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    #[TestDox('Une comparaison en temps constant')]
    public function test_temps_constant(): void
    {
        $source = file_get_contents((new ReflectionClass(ResetTokens::class))->getFileName());
        $this->assertStringContainsString('hash_equals', $source, 'Les signatures se comparent avec hash_equals, pas avec === ou strcmp.');
    }
}
