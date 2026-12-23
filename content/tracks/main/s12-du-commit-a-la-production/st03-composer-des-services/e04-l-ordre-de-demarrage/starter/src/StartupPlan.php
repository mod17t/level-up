<?php

final class StartupPlan
{
    /**
     * @param array<string, array<string, mixed>> $services
     * @return list<list<string>>
     */
    public static function waves(array $services): array
    {
        $names = array_keys($services);
        sort($names);
        return [$names];
    }

    /**
     * @param array<string, array<string, mixed>> $services
     * @return list<string>
     */
    public static function stopOrder(array $services): array
    {
        return array_merge(...array_reverse(self::waves($services)));
    }
}
