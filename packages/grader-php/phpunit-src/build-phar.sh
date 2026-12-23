#!/usr/bin/env bash
# Regénère ou vérifie assets/phpunit-10.5.phar : PHPUnit et ses dépendances (fichiers .php et .xsd seulement).
#
#   ./build-phar.sh           reconstruit l'archive depuis composer.lock, puis met à jour son empreinte SHA-256
#   ./build-phar.sh --verify  reconstruit les sources dans un dossier temporaire et vérifie, fichier par fichier,
#                             que l'archive commitée contient exactement le code publié (provenance)
#
# Prérequis : PHP 8.1+ natif et Composer 2, accès à Packagist et à GitHub.
# Les versions exactes (et les commits Git) de chaque paquet sont figées dans composer.lock : une reconstruction
# donne le même contenu. Les octets de l'archive changent (dates des fichiers), d'où la vérification par contenu.
# Pour changer de version de PHPUnit : modifier composer.json, lancer `composer update --no-install`, puis ce script.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
assets="$(cd "$here/../assets" && pwd)"
phar="$assets/phpunit-10.5.phar"
mode="${1:-build}"

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cp "$here/composer.json" "$here/composer.lock" "$work/"
cd "$work"
# --prefer-source : les archives « dist » de GitHub ne sont pas toujours joignables ; le code vient alors des dépôts
# Git, au commit exact noté dans composer.lock. Aucun script Composer n'est exécuté.
composer install --no-dev --prefer-source --no-interaction --no-progress --no-scripts --no-plugins --no-autoloader
composer dump-autoload --optimize --no-interaction --no-scripts --no-plugins

# Liste triée « empreinte  chemin » des fichiers retenus, pour l'archive ou pour la comparaison.
manifest_vendor() {
  php -r '
$base = getcwd(); $out = [];
$it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator("$base/vendor", FilesystemIterator::SKIP_DOTS));
foreach ($it as $f) {
  if (str_contains($f->getPathname(), "/.git/")) continue;
  if (preg_match("/\\.(php|xsd)$/", $f->getFilename())) $out[substr($f->getPathname(), strlen($base) + 1)] = hash_file("sha256", $f->getPathname());
}
ksort($out, SORT_STRING);
foreach ($out as $k => $v) echo "$v  $k\n";'
}

manifest_phar() {
  php -r '
$path = $argv[1]; $root = "phar://$path/"; $out = [];
foreach (new RecursiveIteratorIterator(new Phar($path)) as $f) $out[substr($f->getPathname(), strlen($root))] = hash("sha256", file_get_contents($f->getPathname()));
ksort($out, SORT_STRING);
foreach ($out as $k => $v) echo "$v  $k\n";' "$1"
}

if [ "$mode" = "--verify" ]; then
  manifest_vendor > expected.txt
  manifest_phar "$phar" > actual.txt
  if diff -u expected.txt actual.txt; then
    echo "Archive conforme : $(wc -l < actual.txt) fichiers identiques au code publié (composer.lock)."
  else
    echo "L'archive diffère du code publié : voir les lignes ci-dessus." >&2
    exit 1
  fi
  (cd "$assets" && sha256sum -c phpunit-10.5.phar.sha256)
  exit 0
fi

manifest_vendor > files.txt
php -d phar.readonly=0 -r '
[$_, $out, $list] = $argv; @unlink($out);
$p = new Phar($out);
$p->startBuffering();
foreach (file($list, FILE_IGNORE_NEW_LINES) as $line) { $rel = substr($line, 66); $p->addFile(getcwd() . "/$rel", $rel); }
$p->setStub("<?php __HALT_COMPILER();");
$p->compressFiles(Phar::GZ);
$p->stopBuffering();
echo "phar : ", filesize($out), " octets, ", count($p), " fichiers\n";' "$phar" files.txt
(cd "$assets" && sha256sum phpunit-10.5.phar > phpunit-10.5.phar.sha256 && cat phpunit-10.5.phar.sha256)
