<?php
declare(strict_types=1);
require_once __DIR__ . '/includes.php';
start_corebite_session();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$user = $_SESSION['account_id'] ?? null;
if (!is_string($user)) {
    http_response_code(401);
    exit();
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit();
}
if (!is_string($_POST['csrf'] ?? null) || !hash_equals($_SESSION['csrf'], $_POST['csrf'])) {
    http_response_code(403);
    exit();
}
session_write_close();

/* -------------------- Acceso a la conversación -------------------- */

$kind = $_POST['kind'] ?? null;
$action = $_POST['action'] ?? null;
if (!in_array($action, ['list', 'send'], true)) {
    http_response_code(400);
    exit();
}
if ($kind === 'dm') {
    $friend = $_POST['friend'] ?? null;
    $allowed = with_accounts(static function (array &$accounts) use ($user, $friend): bool {
        if (!is_string($friend) || $friend === $user) {
            return false;
        }
        $byId = array_column($accounts, null, 'id');
        return in_array($friend, $byId[$user]['friends'] ?? [], true) &&
            in_array($user, $byId[$friend]['friends'] ?? [], true);
    });
    if (!$allowed) {
        http_response_code(403);
        exit();
    }
    $path = chat_history_path('dm', $user, $friend);
} elseif ($kind === 'channel') {
    $server = $_POST['server'] ?? null;
    $channel = $_POST['channel'] ?? null;
    if (
        !in_array($server, array_column(workspace_servers(), 'name'), true) ||
        !in_array($channel, array_column(array_merge(...array_values(workspace_channels())), 0), true)
    ) {
        http_response_code(400);
        exit();
    }
    // Los servidores de demostración pertenecen a la vista previa de cada cuenta.
    $path = chat_history_path('channel', $user, $server, $channel);
} else {
    http_response_code(400);
    exit();
}

/* -------------------- Lectura y envío del historial -------------------- */

if ($action === 'list') {
    echo json_encode(['messages' => chat_messages(chat_days($path))], JSON_THROW_ON_ERROR);
    exit();
}
$text = is_string($_POST['text'] ?? null) ? trim($_POST['text']) : '';
$id = $_POST['id'] ?? null;
$zone = $_POST['zone'] ?? null;
if (
    $text === '' ||
    mb_strlen($text, 'UTF-8') > 1000 ||
    !is_string($id) ||
    !preg_match('/^[a-f0-9]{32}$/D', $id) ||
    !is_string($zone) ||
    !in_array($zone, DateTimeZone::listIdentifiers(DateTimeZone::ALL_WITH_BC), true)
) {
    http_response_code(422);
    exit();
}
echo json_encode(
    ['message' => chat_store($path, $user, $id, $text, new DateTimeZone($zone))],
    JSON_THROW_ON_ERROR
);
