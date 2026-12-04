<?php
declare(strict_types=1);
require_once __DIR__ . '/includes.php';

/* -------------------- Cuenta activa -------------------- */

$account = require_login();
$csrf = h($_SESSION['csrf']);
$username = h($account['username']);
$initial = h(mb_strtoupper(mb_substr($account['username'], 0, 1, 'UTF-8'), 'UTF-8'));
$profileAvatarSrc = profile_image_src($account);
$hasCustomAvatar = profile_image_file($account) !== null;
$currentPresence = account_presence($account);
$currentPresenceLabel = presence_label($currentPresence);
$currentPresenceClass = presence_class($currentPresence);

/* -------------------- Contactos y conversaciones -------------------- */

$dmExamples = [];
$publicMembers = with_accounts(static function (array &$accounts) use ($account, &$dmExamples): array {
    $members = [];
    foreach ($accounts as $entry) {
        if (!is_array($entry) || !is_string($entry['id'] ?? null) || !is_string($entry['username'] ?? null)) {
            continue;
        }
        $isFriend =
            in_array($entry['id'], $account['friends'] ?? [], true) &&
            in_array($account['id'], $entry['friends'] ?? [], true);
        if ($isFriend && $entry['id'] !== $account['id']) {
            $history = dm_preview_history($account, $entry);
            if ($history) {
                $dmExamples['account-' . $entry['id']] = $history;
            }
        }
        $members[] = public_member_profile($entry) + [
            'requested' => in_array($account['id'], $entry['friend_requests'] ?? [], true),
            'isFriend' => $isFriend
        ];
    }
    return $members;
});
$dmFriends = array_values(
    array_filter(
        $publicMembers,
        static fn($member) => $member['isFriend'] && $member['id'] !== $account['id']
    )
);

/* -------------------- Servidores y canales -------------------- */

$servers = workspace_servers();
$channels = workspace_channels();
$messages = [
    [
        'name' => 'Luna',
        'initial' => 'L',
        'color' => 'lavender',
        'time' => '10:42',
        'text' => '¡Bienvenidos al servidor! Este es el canal general para charlar y compartir ideas.'
    ],
    [
        'name' => 'Marcos',
        'initial' => 'M',
        'color' => 'mint',
        'time' => '10:46',
        'text' => '¡Qué bien tener un espacio para la comunidad!'
    ],
    [
        'name' => 'Luna',
        'initial' => 'L',
        'color' => 'lavender',
        'time' => '10:49',
        'text' => 'Podemos organizar canales por temas y dejar las conversaciones más ordenadas.'
    ]
];
?>
<!DOCTYPE html>
<html lang="es">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#17191f" />
        <title>Chat | Corebite</title>
        <link rel="icon" href="../Media/SVG/corebite-mark.svg?v=20261112" type="image/svg+xml" />
        <link rel="stylesheet" href="../Media/CSS/estilo.css?v=20261113-scrollbars1" />
        <link rel="stylesheet" href="../Media/CSS/workspace.css?v=sections1" />
        <link rel="stylesheet" href="../Media/CSS/workspace-messages.css?v=sections1" />
        <link rel="stylesheet" href="../Media/CSS/workspace-account.css?v=sections1" />
        <link rel="stylesheet" href="../Media/CSS/workspace-chat-settings.css?v=sections1" />
        <link rel="stylesheet" href="../Media/CSS/workspace-navigation.css?v=sections1" />
        <link rel="stylesheet" href="../Media/CSS/workspace-profile.css?v=sections1" />
        <link rel="stylesheet" href="../Media/CSS/workspace-directory.css?v=sections1" />
        <script src="../Media/JS/workspace.js?v=sections1" type="module"></script>
        <script src="../Media/JS/ascii-background.js?v=friends-directory1" defer></script>
        <script src="../Media/JS/home-folders.js?v=sections1" type="module"></script>
        <link rel="stylesheet" href="../Media/CSS/site-cursor.css?v=20261112-cursor2" />
        <link rel="stylesheet" href="../Media/CSS/design-system.css?v=20261113-design10" />
    </head>
    <body class="chat-page" data-theme="discord" data-channel-position="left" data-server-position="left">
        <div class="app-shell" id="app-shell">
            <?php require __DIR__ . '/views/workspace/navigation.php'; ?>
            <?php require __DIR__ . '/views/workspace/directory.php'; ?>
            <?php require __DIR__ . '/views/workspace/server-chat.php'; ?>
            <?php require __DIR__ . '/views/workspace/private-chat.php'; ?>
            <?php require __DIR__ . '/views/workspace/members.php'; ?>
        </div>

        <?php require __DIR__ . '/views/workspace/contact-dialogs.php'; ?>
        <?php require __DIR__ . '/views/workspace/account-settings.php'; ?>
        <?php require __DIR__ . '/views/workspace/chat-settings.php'; ?>
        <div class="toast" id="toast" role="status" aria-live="polite"></div>
        <script src="../Media/JS/ascii-dissolve.js?v=20261113-3" defer></script>
    </body>
</html>
