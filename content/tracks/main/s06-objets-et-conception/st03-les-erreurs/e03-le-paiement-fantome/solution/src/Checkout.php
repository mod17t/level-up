<?php

declare(strict_types=1);

final class Checkout
{
    public function __construct(private readonly PaymentGateway $gateway) {}

    public function pay(Order $order): bool
    {
        if ($order->status() !== 'pending') {
            throw new DomainException("Commande {$order->id} : paiement impossible, statut {$order->status()}");
        }
        try {
            $this->gateway->charge($order->id, $order->total->cents);
        } catch (PaymentDeclined) {
            $order->markFailed();
            return false;
        }
        $order->markPaid();
        return true;
    }
}
