<?php

final class ImportCommand
{
    public function __construct(private FileReader $files, private ReadingSink $sink) {}

    /**
     * @param list<string> $args
     * @param resource $out
     * @param resource $err
     */
    public function run(array $args, $out, $err): int
    {
        $path = end($args);
        $content = $this->files->read($path);
        $lines = explode("\n", (string) $content);
        array_shift($lines);
        $count = 0;
        foreach ($lines as $line) {
            [$plate, $readOn, $km] = explode(',', $line);
            $this->sink->save($plate, $readOn, (int) $km);
            $count++;
        }
        fwrite($out, "$count relevé(s) importé(s)\n");
        return 0;
    }
}
