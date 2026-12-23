<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CheckoutTest extends TestCase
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

    #[TestDox('Carte débitée : commande payée, true')]
    public function test_succes(): void
    {
        $bank = self::bank();
        $order = new Order('CMD-1', Price::fromCents(4500));
        $this->assertTrue((new Checkout($bank))->pay($order));
        $this->assertSame('paid', $order->status());
        $this->assertSame([['CMD-1', 4500]], $bank->charges);
    }

    #[TestDox('Carte refusée : commande en échec, false (incident 1)')]
    public function test_refus(): void
    {
        $order = new Order('CMD-2', Price::fromCents(4500));
        $this->assertFalse((new Checkout(self::bank(new PaymentDeclined('refus'))))->pay($order));
        $this->assertSame('failed', $order->status());
    }
}
