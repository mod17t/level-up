<?php

final class VehicleState
{
    public function __construct(
        public readonly int $id,
        public readonly int $odometer,
        public readonly string $status,
        public readonly int $version,
    ) {}

    public function withOdometer(int $odometer): self
    {
        return new self($this->id, $odometer, $this->status, $this->version);
    }

    public function withStatus(string $status): self
    {
        return new self($this->id, $this->odometer, $status, $this->version);
    }
}

final class VehicleNotFound extends RuntimeException {}

final class StaleVehicle extends RuntimeException {}
