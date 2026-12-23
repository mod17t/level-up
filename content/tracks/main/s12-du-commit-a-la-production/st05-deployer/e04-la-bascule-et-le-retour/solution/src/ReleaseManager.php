<?php

final class ReleaseManager
{
    public function __construct(private Server $server, private Clock $clock, private int $keep = 5) {}

    public function deploy(string $version): string
    {
        if (preg_match('/^v\d+\.\d+\.\d+\z/', $version) !== 1) {
            throw new InvalidArgumentException("version invalide : $version");
        }
        $name = $this->clock->now()->format('YmdHis') . '-' . $version;
        if (in_array($name, $this->server->releases(), true)) {
            throw new DeployError("version déjà présente : $name");
        }

        $previous = $this->server->current();
        $this->server->upload($name, $version);
        $this->server->link($name);

        if (!$this->server->healthy()) {
            if ($previous === null) {
                throw new DeployError('sonde en échec, aucune version précédente');
            }
            $this->server->link($previous);
            $this->server->remove($name);
            throw new DeployError("sonde en échec, retour à $previous");
        }

        $releases = $this->sorted();
        foreach (array_slice($releases, 0, max(0, count($releases) - $this->keep)) as $old) {
            $this->server->remove($old);
        }
        return $name;
    }

    public function rollback(): string
    {
        $current = $this->server->current();
        $releases = $this->sorted();
        $position = $current === null ? false : array_search($current, $releases, true);
        if ($position === false || $position === 0) {
            throw new DeployError('aucune version précédente');
        }

        $target = $releases[$position - 1];
        $this->server->link($target);
        if (!$this->server->healthy()) {
            throw new DeployError('sonde en échec après retour arrière');
        }
        return $target;
    }

    /** @return list<string> */
    private function sorted(): array
    {
        $releases = $this->server->releases();
        sort($releases);
        return $releases;
    }
}
