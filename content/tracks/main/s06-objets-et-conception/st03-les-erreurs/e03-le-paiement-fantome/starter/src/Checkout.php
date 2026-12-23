<?php

declare(strict_types=1);

final class Checkout
{
    public function __construct(private readonly PaymentGateway $gateway) {}

    public function pay(Order $order): bool
    {
        try {
            $order->markPaid();
            $this->gateway->charge($order->id, $order->total->cents);
            return true;
        } catch (Exception $e) {
            return false;
        }
    }
}
