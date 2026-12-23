<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class SessionManagerAuditTest extends TestCase
{
    private static function clock(int $t): object
    {
        return new class ($t) implements Clock {
            public function __construct(public int $t) {}
            public function now(): int { return $this->t; }
        };
    }

    #[TestDox('Fixation : l\'identifiant imposé par un attaquant ne donne rien après la connexion de la victime')]
    public function test_fixation(): void
    {
        $sessions = new SessionManager(self::clock(0));
        $planted = $sessions->start();                 // l'attaquant crée une session et la fait adopter
        $victim = $sessions->login($planted, 7);       // la victime se connecte avec
        $this->assertNull($sessions->userOf($planted));
        $this->assertNull($sessions->data($planted));
        $this->assertSame(7, $sessions->userOf($victim));
        $this->assertMatchesRegularExpression('/^[0-9a-f]{32}$/', $victim);
    }

    #[TestDox('Se connecter avec une session inconnue ou expirée est refusé')]
    public function test_login_inconnu(): void
    {
        $clock = self::clock(0);
        $sessions = new SessionManager($clock);
        try {
            $sessions->login('n-importe-quoi', 7);
            $this->fail('exception attendue');
        } catch (InvalidArgumentException) {
            $this->addToAssertionCount(1);
        }
        $id = $sessions->start();
        $clock->t = 1_800;
        $this->expectException(InvalidArgumentException::class);
        $sessions->login($id, 7);
    }

    #[TestDox('Une connexion invalide l\'ancien identifiant aussi pour put')]
    public function test_ancien_id_put(): void
    {
        $sessions = new SessionManager(self::clock(0));
        $old = $sessions->start();
        $sessions->login($old, 7);
        $this->expectException(InvalidArgumentException::class);
        $sessions->put($old, 'cart', []);
    }

    #[TestDox('Inactivité : expirée à 1 800 secondes, l\'activité repousse l\'échéance')]
    public function test_inactivite(): void
    {
        $clock = self::clock(0);
        $sessions = new SessionManager($clock);
        $id = $sessions->login($sessions->start(), 7);
        $clock->t = 1_799;
        $this->assertSame(7, $sessions->userOf($id));   // activité à 1799
        $clock->t = 1_799 + 1_799;
        $this->assertSame([], $sessions->data($id));     // activité à 3598
        $clock->t = 3_598 + 1_800;
        $this->assertNull($sessions->userOf($id));
        $clock->t = 3_598 + 10;
        $this->assertNull($sessions->userOf($id), 'une session expirée est supprimée');
    }

    #[TestDox('Durée maximale : 12 heures après la connexion, même active')]
    public function test_duree_maximale(): void
    {
        $clock = self::clock(100);
        $sessions = new SessionManager($clock);
        $anonymous = $sessions->start();
        $clock->t = 1_000;
        $id = $sessions->login($anonymous, 7);
        for ($t = 1_000; $t < 1_000 + 43_200; $t += 1_500) {
            $clock->t = $t;
            $this->assertSame(7, $sessions->userOf($id), "à t = $t");
        }
        $clock->t = 1_000 + 43_199;
        $this->assertSame(7, $sessions->userOf($id));
        $clock->t = 1_000 + 43_200;
        $this->assertNull($sessions->userOf($id));
    }

    #[TestDox('Une session anonyme expire aussi')]
    public function test_anonyme(): void
    {
        $clock = self::clock(0);
        $sessions = new SessionManager($clock);
        $id = $sessions->start();
        $sessions->put($id, 'cart', ['A1']);
        $clock->t = 1_800;
        $this->assertNull($sessions->data($id));
    }

    #[TestDox('La déconnexion supprime la session côté serveur')]
    public function test_deconnexion(): void
    {
        $sessions = new SessionManager(self::clock(0));
        $id = $sessions->login($sessions->start(), 7);
        $sessions->logout($id);
        $this->assertNull($sessions->userOf($id));
        $this->assertNull($sessions->data($id));
        $sessions->logout($id);   // sans erreur
        $sessions->logout('inconnue');
    }

    #[TestDox('Chaque session a son propre identifiant')]
    public function test_unicite(): void
    {
        $sessions = new SessionManager(self::clock(0));
        $ids = [];
        for ($i = 0; $i < 50; $i++) {
            $ids[] = $sessions->login($sessions->start(), $i);
        }
        $this->assertCount(50, array_unique($ids));
        $this->assertSame(49, $sessions->userOf($ids[49]));
    }
}
