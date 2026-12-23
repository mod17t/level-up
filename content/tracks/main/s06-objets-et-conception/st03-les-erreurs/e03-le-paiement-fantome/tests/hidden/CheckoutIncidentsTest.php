<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CheckoutIncidentsTest extends TestCase
{
    /** Une fausse banque, créée à l'exécution : elle enregistre les débits, ou lève l'exception qu'on lui donne. */
    private static function bank(?Throwable $failure = null): PaymentGateway
    {
        return new class ($failure) implements PaymentGateway {
            /** @var list<array{string, int}> */
            public array $charges = [];

            public function __construct(private readonly ?Throwable $failure) {}

            public function charge(string $orderId, int $cents): void
            {
                if ($this->failure !== null) {
                    throw $this->failure;
                }
                $this->charges[] = [$orderId, $cents];
            }
        };
    }

    #[TestDox('Prestataire en panne : l\'exception remonte et la commande reste en attente (incident 2)')]
    public function test_panne(): void
    {
        $order = new Order('CMD-3', Price::fromCents(4500));
        try {
            (new Checkout(self::bank(new GatewayUnavailable('timeout'))))->pay($order);
            $this->fail('GatewayUnavailable aurait dû remonter jusqu\'à l\'appelant');
        } catch (GatewayUnavailable) {
        }
        $this->assertSame('pending', $order->status());
    }

    #[TestDox('Une erreur inattendue remonte telle quelle, sans toucher à la commande')]
    public function test_erreur_inattendue(): void
    {
        $order = new Order('CMD-4', Price::fromCents(4500));
        try {
            (new Checkout(self::bank(new RuntimeException('réponse illisible'))))->pay($order);
            $this->fail('L\'erreur inattendue a été avalée');
        } catch (RuntimeException $e) {
            $this->assertSame('réponse illisible', $e->getMessage());
        }
        $this->assertSame('pending', $order->status());
    }

    #[TestDox('Commande déjà payée : DomainException, et la banque n\'est pas appelée (incident 3)')]
    public function test_deja_payee(): void
    {
        $bank = self::bank();
        $order = new Order('CMD-5', Price::fromCents(4500));
        $checkout = new Checkout($bank);
        $checkout->pay($order);
        try {
            $checkout->pay($order);
            $this->fail('Le second paiement aurait dû être refusé');
        } catch (DomainException) {
        }
        $this->assertCount(1, $bank->charges);
    }

    #[TestDox('Commande en échec : DomainException, et la banque n\'est pas appelée')]
    public function test_en_echec(): void
    {
        $order = new Order('CMD-6', Price::fromCents(4500));
        $order->markFailed();
        $bank = self::bank();
        $this->expectException(DomainException::class);
        try {
            (new Checkout($bank))->pay($order);
        } finally {
            $this->assertSame([], $bank->charges);
        }
    }
}
