<?php
declare(strict_types=1);

// Cada conversación se guarda fuera del sitio público. Solo se crean días al enviar.
function chat_history_path(string $kind, string ...$members): string
{
    $root = getenv('COREBITE_DATA_DIR') ?: dirname(__DIR__, 3) . DIRECTORY_SEPARATOR . 'corebite-private';
    if ($kind === 'dm') {
        sort($members, SORT_STRING);
    }
    return $root .
        DIRECTORY_SEPARATOR .
        'messages' .
        DIRECTORY_SEPARATOR .
        $kind .
        '-' .
        hash('sha256', json_encode($members, JSON_THROW_ON_ERROR)) .
        '.json';
}

function chat_days(string $path): array
{
    clearstatcache(true, $path);
    if (!is_file($path)) {
        return [];
    }
    $json = file_get_contents($path);
    if ($json === false) {
        throw new RuntimeException('No se pudo leer la conversación.');
    }
    return json_decode($json, true, 512, JSON_THROW_ON_ERROR);
}

function chat_messages(array $days): array
{
    $messages = $days ? array_merge(...array_values($days)) : [];
    usort($messages, static fn($a, $b) => $a['sentAt'] <=> $b['sentAt']);
    return $messages;
}

/* -------------------- Escritura de mensajes por fecha -------------------- */

function chat_store(string $path, string $sender, string $requestId, string $text, DateTimeZone $zone): array
{
    $directory = dirname($path);
    if (!is_dir($directory) && !mkdir($directory, 0700, true) && !is_dir($directory)) {
        throw new RuntimeException('No se pudo crear el historial.');
    }
    $lock = fopen($path . '.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) {
        throw new RuntimeException('No se pudo bloquear la conversación.');
    }
    $temp = null;
    try {
        $days = chat_days($path);
        foreach ($days as $messages) {
            foreach ($messages as $existing) {
                if ($existing['sender'] === $sender && $existing['id'] === $requestId) {
                    return $existing;
                }
            }
        }
        $now = new DateTimeImmutable('now', $zone);
        $message = [
            'sender' => $sender,
            'id' => $requestId,
            'sentAt' => (int) $now->format('Uv'),
            'text' => $text
        ];
        $days[$now->format('Y-m-d')][] = $message;
        $json = json_encode($days, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        $temp = tempnam($directory, 'msg');
        if ($temp === false || file_put_contents($temp, $json) !== strlen($json) || !rename($temp, $path)) {
            throw new RuntimeException('No se pudo guardar el mensaje.');
        }
        return $message;
    } finally {
        if (is_string($temp) && is_file($temp)) {
            unlink($temp);
        }
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

/* -------------------- Servidores y canales de muestra -------------------- */

function workspace_servers(): array
{
    return [
        ['name' => 'Corebite', 'badge' => 'C'],
        ['name' => 'Comunidad', 'badge' => 'C'],
        ['name' => 'Gaming', 'badge' => 'G']
    ];
}

function workspace_channels(): array
{
    return [
        'INFORMACIÓN' => [['rules', 'Reglas'], ['news', 'Novedades']],
        'GENERAL' => [['general', 'general'], ['memes', 'memes'], ['media', 'imágenes-y-vídeos']],
        'VOZ' => [['voice-general', 'Voz general'], ['gaming-room', 'Partida en grupo']]
    ];
}
