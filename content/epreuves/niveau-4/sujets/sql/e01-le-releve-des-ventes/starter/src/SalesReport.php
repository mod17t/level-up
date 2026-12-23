<?php

declare(strict_types=1);

final class SalesReport
{
    public function __construct(
        private readonly OrderRepository $orders,
        private readonly TicketRepository $tickets,
        private readonly ShowRepository $shows,
        private readonly CustomerRepository $customers,
    ) {
    }

    /** @return list<string> */
    public function lines(string $day): array
    {
        $lines = [];
        foreach ($this->orders->forDay($day) as $order) {
            $tickets = $this->tickets->forOrder($order->id);
            if ($tickets === []) {
                continue; // commande annulée
            }
            $customer = $order->customerId === null
                ? 'Invité'
                : ($this->customers->find($order->customerId)?->name ?? 'Client supprimé');
            $total = 0;
            $titles = [];
            foreach ($tickets as $ticket) {
                $total += $ticket->priceCents;
                $title = $this->shows->find($ticket->showId)?->title ?? 'Spectacle retiré';
                if (!in_array($title, $titles, true)) {
                    $titles[] = $title;
                }
            }
            $count = count($tickets);
            $lines[] = sprintf(
                'Commande %d · %s · %d %s · %s · %s',
                $order->id,
                $customer,
                $count,
                $count > 1 ? 'billets' : 'billet',
                self::euros($total),
                implode(', ', $titles),
            );
        }

        return $lines;
    }

    private static function euros(int $cents): string
    {
        return number_format($cents / 100, 2, ',', ' ') . ' €';
    }
}
