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
        $orders = $this->orders->forDay($day);
        if ($orders === []) {
            return [];
        }

        // 1. Tous les billets en un appel, rangés par commande.
        $ticketsByOrder = [];
        foreach ($this->tickets->forOrders(array_map(static fn (Order $o): int => $o->id, $orders)) as $ticket) {
            $ticketsByOrder[$ticket->orderId][] = $ticket;
        }

        // 2. Les identifiants à charger, sans doublons (les clés d'un tableau sont uniques).
        $showIds = [];
        $customerIds = [];
        foreach ($orders as $order) {
            if (!isset($ticketsByOrder[$order->id])) {
                continue;
            }
            if ($order->customerId !== null) {
                $customerIds[$order->customerId] = true;
            }
            foreach ($ticketsByOrder[$order->id] as $ticket) {
                $showIds[$ticket->showId] = true;
            }
        }

        // 3. Un appel par table, et aucun pour une liste vide.
        $shows = $showIds === [] ? [] : $this->shows->findMany(array_keys($showIds));
        $customers = $customerIds === [] ? [] : $this->customers->findMany(array_keys($customerIds));

        // 4. Les lignes, exactement comme avant.
        $lines = [];
        foreach ($orders as $order) {
            $tickets = $ticketsByOrder[$order->id] ?? [];
            if ($tickets === []) {
                continue; // commande annulée
            }
            $customer = $order->customerId === null
                ? 'Invité'
                : ($customers[$order->customerId]->name ?? 'Client supprimé');
            $total = 0;
            $titles = [];
            foreach ($tickets as $ticket) {
                $total += $ticket->priceCents;
                $title = $shows[$ticket->showId]->title ?? 'Spectacle retiré';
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
