<?php

/** Des dépôts en mémoire qui notent chaque appel, pour les tests. */
final class InMemorySales
{
    /** @var list<string> */
    public static array $calls = [];

    /**
     * @param list<Order> $orders
     * @param list<Ticket> $tickets
     * @param array<int, string> $titles
     * @param array<int, string> $names
     */
    public static function report(array $orders, array $tickets, array $titles, array $names): SalesReport
    {
        self::$calls = [];
        $orderRepo = new class ($orders) implements OrderRepository {
            public function __construct(private array $orders) {}
            public function forDay(string $day): array { InMemorySales::$calls[] = 'orders.forDay'; return $this->orders; }
        };
        $ticketRepo = new class ($tickets) implements TicketRepository {
            public function __construct(private array $tickets) {}
            public function forOrder(int $orderId): array
            {
                InMemorySales::$calls[] = 'tickets.forOrder';
                return array_values(array_filter($this->tickets, fn (Ticket $t) => $t->orderId === $orderId));
            }
            public function forOrders(array $orderIds): array
            {
                if (!array_is_list($orderIds)) { throw new InvalidArgumentException('forOrders attend une liste : des clés 0, 1, 2…'); }
                InMemorySales::$calls[] = 'tickets.forOrders(' . implode(',', $orderIds) . ')';
                return array_values(array_filter($this->tickets, fn (Ticket $t) => in_array($t->orderId, $orderIds, true)));
            }
        };
        $showRepo = new class ($titles) implements ShowRepository {
            public function __construct(private array $titles) {}
            public function find(int $id): ?Show
            {
                InMemorySales::$calls[] = 'shows.find';
                return isset($this->titles[$id]) ? new Show($id, $this->titles[$id]) : null;
            }
            public function findMany(array $ids): array
            {
                if (!array_is_list($ids)) { throw new InvalidArgumentException('findMany attend une liste : des clés 0, 1, 2…'); }
                InMemorySales::$calls[] = 'shows.findMany(' . implode(',', $ids) . ')';
                $found = [];
                foreach ($ids as $id) {
                    if (isset($this->titles[$id])) { $found[$id] = new Show($id, $this->titles[$id]); }
                }
                return $found;
            }
        };
        $customerRepo = new class ($names) implements CustomerRepository {
            public function __construct(private array $names) {}
            public function find(int $id): ?Customer
            {
                InMemorySales::$calls[] = 'customers.find';
                return isset($this->names[$id]) ? new Customer($id, $this->names[$id]) : null;
            }
            public function findMany(array $ids): array
            {
                if (!array_is_list($ids)) { throw new InvalidArgumentException('findMany attend une liste : des clés 0, 1, 2…'); }
                InMemorySales::$calls[] = 'customers.findMany(' . implode(',', $ids) . ')';
                $found = [];
                foreach ($ids as $id) {
                    if (isset($this->names[$id])) { $found[$id] = new Customer($id, $this->names[$id]); }
                }
                return $found;
            }
        };
        return new SalesReport($orderRepo, $ticketRepo, $showRepo, $customerRepo);
    }
}
