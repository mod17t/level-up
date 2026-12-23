<?php

interface FileReader
{
    /** Le contenu du fichier, ou null s'il n'existe pas. */
    public function read(string $path): ?string;
}

interface ReadingSink
{
    public function save(string $plate, string $readOn, int $km): void;
}
