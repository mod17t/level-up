<?php

declare(strict_types=1);

final class PaymentDeclined extends RuntimeException {}

final class GatewayUnavailable extends RuntimeException {}

interface PaymentGateway
{
    /**
     * Débite la carte associée à la commande.
     *
     * @throws PaymentDeclined    la banque refuse le paiement
     * @throws GatewayUnavailable le prestataire ne répond pas : rien n'a été débité, on pourra réessayer
     */
    public function charge(string $orderId, int $cents): void;
}

final class Order
{
    private string $status = 'pending';

    public function __construct(public readonly string $id, public readonly Price $total) {}

    /** pending, paid ou failed */
    public function status(): string
    {
        return $this->status;
    }

    public function markPaid(): void
    {
        $this->leavePending('paid');
    }

    public function markFailed(): void
    {
        $this->leavePending('failed');
    }

    private function leavePending(string $status): void
    {
        if ($this->status !== 'pending') {
            throw new DomainException("La commande {$this->id} est déjà {$this->status}");
        }
        $this->status = $status;
    }
}
