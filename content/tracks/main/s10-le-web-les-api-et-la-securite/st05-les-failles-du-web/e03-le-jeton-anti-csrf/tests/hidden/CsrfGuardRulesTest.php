<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CsrfGuardRulesTest extends TestCase
{
    private static function guard(): CsrfGuard
    {
        return new CsrfGuard('secret-de-test', 'https://scene.example');
    }

    #[TestDox('Les méthodes sûres passent toujours')]
    public function test_sures(): void
    {
        $g = self::guard();
        foreach (['GET', 'HEAD', 'OPTIONS', 'get'] as $m) {
            $this->assertTrue($g->allows($m, 's', null, 'https://piege.example'), $m);
        }
    }

    #[TestDox('Toutes les méthodes qui modifient exigent le jeton')]
    public function test_modifient(): void
    {
        $g = self::guard();
        foreach (['POST', 'PUT', 'PATCH', 'DELETE', 'post', 'Delete', 'PURGE'] as $m) {
            $this->assertFalse($g->allows($m, 's', null, null), "$m sans jeton");
            $this->assertTrue($g->allows($m, 's', $g->token('s'), null), "$m avec jeton");
        }
    }

    #[TestDox('Le jeton d\'une autre session ne vaut rien')]
    public function test_autre_session(): void
    {
        $g = self::guard();
        $this->assertFalse($g->allows('POST', 'victime', $g->token('attaquant'), 'https://scene.example'));
    }

    #[TestDox('Un jeton approchant ne passe pas')]
    public function test_approchant(): void
    {
        $g = self::guard();
        $t = $g->token('s');
        foreach (['', strtoupper($t), substr($t, 0, -1), $t . '0', ' ' . $t] as $bad) {
            $this->assertFalse($g->allows('POST', 's', $bad, null), json_encode($bad));
        }
    }

    #[TestDox('L\'origine : exacte, « null » refusée, absente tolérée')]
    public function test_origine(): void
    {
        $g = self::guard();
        $t = $g->token('s');
        $this->assertFalse($g->allows('POST', 's', $t, 'null'));
        $this->assertFalse($g->allows('POST', 's', $t, 'https://scene.example.piege.example'));
        $this->assertFalse($g->allows('POST', 's', $t, 'http://scene.example'));
        $this->assertFalse($g->allows('POST', 's', $t, 'https://scene.example/'));
        $this->assertFalse($g->allows('POST', 's', $t, ''));
        $this->assertTrue($g->allows('POST', 's', $t, null));
    }

    #[TestDox('Le secret compte')]
    public function test_secret(): void
    {
        $other = new CsrfGuard('autre-secret', 'https://scene.example');
        $this->assertFalse(self::guard()->allows('POST', 's', $other->token('s'), null));
    }
}
