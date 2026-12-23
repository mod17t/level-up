<?php

final class ReleaseManager
{
    public function __construct(private Server $server, private Clock $clock, private int $keep = 5) {}

    public function deploy(string $version): string
    {
        $name = $this->clock->now()->format('YmdHis') . '-' . $version;
        $this->server->upload($name, $version);
        $this->server->link($name);
        return $name;
    }

    public function rollback(): string
    {
        throw new DeployError('aucune version précédente');
    }
}
