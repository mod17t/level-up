<?php

final class StartupPlan
{
    private const CONDITIONS = ['service_started', 'service_healthy', 'service_completed_successfully'];

    /**
     * @param array<string, array<string, mixed>> $services
     * @return list<list<string>>
     */
    public static function waves(array $services): array
    {
        $dependencies = self::dependencies($services);

        $placed = [];
        $waves = [];
        while (count($placed) < count($dependencies)) {
            $wave = [];
            foreach ($dependencies as $name => $needs) {
                if (!isset($placed[$name]) && array_diff(array_keys($needs), array_keys($placed)) === []) {
                    $wave[] = $name;
                }
            }
            if ($wave === []) {
                $blocked = array_diff(array_keys($dependencies), array_keys($placed));
                sort($blocked);
                throw new ComposeError('dépendance circulaire : ' . implode(', ', $blocked));
            }
            sort($wave);
            foreach ($wave as $name) {
                $placed[$name] = true;
            }
            $waves[] = $wave;
        }
        return $waves;
    }

    /**
     * @param array<string, array<string, mixed>> $services
     * @return list<string>
     */
    public static function stopOrder(array $services): array
    {
        return array_merge([], ...array_reverse(self::waves($services)));
    }

    /**
     * @param array<string, array<string, mixed>> $services
     * @return array<string, array<string, string>> service => (dépendance => condition)
     */
    private static function dependencies(array $services): array
    {
        $names = array_keys($services);
        sort($names);
        $result = [];
        foreach ($names as $name) {
            $needs = [];
            foreach ($services[$name]['depends_on'] ?? [] as $key => $value) {
                if (is_int($key)) {
                    $needs[$value] = 'service_started';
                } else {
                    $needs[$key] = $value['condition'] ?? 'service_started';
                }
            }
            ksort($needs);
            foreach ($needs as $dependency => $condition) {
                if (!array_key_exists($dependency, $services)) {
                    throw new ComposeError("$name dépend de $dependency, service inconnu");
                }
                if (!in_array($condition, self::CONDITIONS, true)) {
                    throw new ComposeError("condition inconnue pour $name → $dependency : $condition");
                }
                if ($condition === 'service_healthy' && !self::hasProbe($services[$dependency])) {
                    throw new ComposeError("$name attend que $dependency soit en bonne santé, mais $dependency n'a pas de sonde");
                }
            }
            $result[$name] = $needs;
        }
        return $result;
    }

    /** @param array<string, mixed> $service */
    private static function hasProbe(array $service): bool
    {
        return array_key_exists('healthcheck', $service) && ($service['healthcheck']['disable'] ?? false) !== true;
    }
}
