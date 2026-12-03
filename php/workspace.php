<?php
declare(strict_types=1);
require_once __DIR__ . '/includes.php';
$account = require_login();
$csrf = h($_SESSION['csrf']);
$username = h($account['username']);
$initial = h(mb_strtoupper(mb_substr($account['username'], 0, 1, 'UTF-8'), 'UTF-8'));
$profileAvatarSrc = profile_image_src($account);
$hasCustomAvatar = profile_image_file($account) !== null;
$currentPresence = account_presence($account);
$currentPresenceLabel = presence_label($currentPresence);
$currentPresenceClass = presence_class($currentPresence);
$dmExamples = [];
$publicMembers = with_accounts(static function (array &$accounts) use ($account, &$dmExamples): array {
    $members = [];
    foreach ($accounts as $entry) {
        if (!is_array($entry) || !is_string($entry['id'] ?? null) || !is_string($entry['username'] ?? null)) continue;
        $isFriend = in_array($entry['id'], $account['friends'] ?? [], true) && in_array($account['id'], $entry['friends'] ?? [], true);
        if ($isFriend && $entry['id'] !== $account['id']) {
            $history = dm_preview_history($account, $entry);
            if ($history) {
                $dmExamples['account-' . $entry['id']] = $history;
            }
        }
        $members[] = public_member_profile($entry) + [
            'requested' => in_array($account['id'], $entry['friend_requests'] ?? [], true),
            'isFriend' => $isFriend,
        ];
    }
    return $members;
});
$dmFriends = array_values(array_filter($publicMembers, static fn($member) => $member['isFriend'] && $member['id'] !== $account['id']));
$servers = workspace_servers();
$channels = workspace_channels();
$messages = [
    ['name' => 'Luna', 'initial' => 'L', 'color' => 'lavender', 'time' => '10:42', 'text' => '¡Bienvenidos al servidor! Este es el canal general para charlar y compartir ideas.'],
    ['name' => 'Marcos', 'initial' => 'M', 'color' => 'mint', 'time' => '10:46', 'text' => '¡Qué bien tener un espacio para la comunidad!'],
    ['name' => 'Luna', 'initial' => 'L', 'color' => 'lavender', 'time' => '10:49', 'text' => 'Podemos organizar canales por temas y dejar las conversaciones más ordenadas.'],
];
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#17191f">
    <title>Chat | Corebite</title>
    <link rel="icon" href="../Media/SVG/corebite-mark.svg?v=20261112" type="image/svg+xml">
    <link rel="stylesheet" href="../Media/CSS/estilo.css?v=20261113-scrollbars1">
    <link rel="stylesheet" href="../Media/CSS/workspace.css?v=chat-avatar-name1">
    <script src="../Media/JS/workspace.js?v=chat-avatar-name1" defer></script>
    <script src="../Media/JS/ascii-background.js?v=friends-directory1" defer></script>
    <script src="../Media/JS/home-folders.js?v=dm-bubbles2" defer></script>
    <link rel="stylesheet" href="../Media/CSS/site-cursor.css?v=20261112-cursor2">
    <link rel="stylesheet" href="../Media/CSS/design-system.css?v=20261113-design10">
</head>
<body class="chat-page" data-theme="discord" data-channel-position="left" data-server-position="left">
    <div class="app-shell" id="app-shell">
        <aside class="server-rail" aria-label="Servidores">
            <div class="rail-links">
            <button class="home-server" id="friends-toggle" type="button" aria-label="Inicio de Corebite" title="Inicio de Corebite" aria-controls="friends-view" aria-pressed="false"><img src="../Media/SVG/corebite-mark.svg?v=20261112" alt=""></button>
            <button class="home-bell" id="home-bell" type="button" aria-label="Notificaciones" hidden><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 6-2 7-2 8h16c0-1-2-2-2-8ZM10 20a2 2 0 0 0 4 0" stroke-linecap="round" stroke-linejoin="round"/></svg><b></b></button>
            <button class="dm-rail-button" type="button" id="dm-view-toggle" aria-label="Mensajes directos" title="Mensajes directos"><span class="svg-icon icon-messages" aria-hidden="true"></span></button>
            <span class="rail-divider"></span>
            <?php foreach ($servers as $index => $server): ?>
                <button class="server-icon <?= $index === 0 ? 'selected' : '' ?>" type="button" data-server="<?= h($server['name']) ?>" title="<?= h($server['name']) ?>" aria-label="Servidor <?= h($server['name']) ?>"><span><?= h($server['badge']) ?></span></button>
            <?php endforeach; ?>
            <button class="server-add" type="button" data-toast="La creación de servidores llegará en una próxima etapa." aria-label="Añadir servidor"><span class="svg-icon icon-plus" aria-hidden="true"></span></button>
            </div>
        </aside>

        <aside class="channel-sidebar" aria-label="Navegación">
            <div class="server-navigation" id="server-navigation">
            <button class="server-heading" type="button" data-toast="Ajustes del servidor próximamente"><span id="server-name">Corebite</span><span class="svg-icon icon-chevron" aria-hidden="true"></span></button>
            <button class="server-search" type="button" data-toast="La búsqueda del servidor estará disponible más adelante"><span class="svg-icon icon-search" aria-hidden="true"></span> Buscar en el servidor</button>
            <nav class="channel-list" aria-label="Canales">
                <?php foreach ($channels as $category => $items): ?>
                    <div class="channel-category"><span><?= h($category) ?></span><button type="button" data-toast="La creación de canales llegará en una próxima etapa." aria-label="Añadir canal a <?= h($category) ?>"><span class="svg-icon icon-plus" aria-hidden="true"></span></button></div>
                    <?php foreach ($items as $index => [$id, $label]): ?>
                        <button class="channel-link <?= $id === 'general' ? 'active' : '' ?>" type="button" data-channel="<?= h($id) ?>" data-label="<?= h($label) ?>"><span class="svg-icon <?= $category === 'VOZ' ? 'icon-headphones' : 'icon-hash' ?>" aria-hidden="true"></span><span><?= h($label) ?></span></button>
                    <?php endforeach; ?>
                <?php endforeach; ?>
            </nav>
            </div>
            <section class="dm-navigation" id="dm-navigation" aria-label="Conversaciones privadas" hidden>
                <div class="dm-sidebar-heading"><h2>Mensajes directos</h2><button type="button" class="icon-button" id="dm-new" aria-label="Nueva conversación"><span class="svg-icon icon-plus" aria-hidden="true"></span></button></div>
                <label class="visually-hidden" for="dm-search">Buscar conversaciones</label>
                <input class="dm-search" id="dm-search" type="search" placeholder="Buscar o iniciar conversación">
                <div class="dm-list" id="dm-list" data-account-id="<?= h($account['id']) ?>">
                </div>
                <template id="dm-contact-template">
                    <button type="button" class="dm-contact">
                        <span class="user-avatar dm-avatar lavender"><span data-avatar-initial></span><img data-avatar-image alt=""><i class="presence-dot"></i></span>
                        <span class="dm-contact-copy"><strong></strong><small></small></span>
                        <span class="dm-unread" hidden></span>
                        <span class="dm-preview"></span>
                    </button>
                </template>
                <script type="application/json" id="dm-examples"><?= json_encode($dmExamples, JSON_HEX_TAG | JSON_THROW_ON_ERROR) ?></script>
                <script type="application/json" id="dm-friends"><?= json_encode($dmFriends, JSON_HEX_TAG | JSON_THROW_ON_ERROR) ?></script>
                <p class="dm-empty" id="dm-empty" hidden></p>
                <div class="dm-prototype-note">Solo tus amigos pueden enviarte mensajes privados.</div>
            </section>
            <div class="user-panel" id="user-panel">
                <input type="hidden" id="csrf-token" value="<?= $csrf ?>">
                <button class="user-avatar small-avatar user-status-trigger" id="user-status-trigger" type="button" data-self-avatar aria-haspopup="true" aria-expanded="false" aria-controls="user-status-menu" aria-label="Cambiar estado (<?= h($currentPresenceLabel) ?>)" title="Cambiar estado">
                    <span data-avatar-initial <?= $hasCustomAvatar ? 'hidden' : '' ?>><?= $initial ?></span><img data-avatar-image src="<?= h($profileAvatarSrc) ?>" alt="" <?= $hasCustomAvatar ? '' : 'hidden' ?>><i class="presence-dot <?= h($currentPresenceClass) ?> user-current-presence-dot" data-current-presence-dot aria-hidden="true"></i>
                </button>
                <div class="user-summary"><strong data-current-username><?= $username ?></strong><span data-current-presence-label><?= h($currentPresenceLabel) ?></span></div>
                <div class="user-status-menu" id="user-status-menu" role="menu" aria-label="Estado para los demás" hidden>
                    <p>Mostrar como</p>
                    <?php foreach ([['online', 'En línea'], ['away', 'Ausente'], ['busy', 'No molestar'], ['offline', 'Invisible']] as [$presenceValue, $presenceText]): ?>
                        <button type="button" role="menuitemradio" aria-checked="<?= $currentPresence === $presenceValue ? 'true' : 'false' ?>" data-presence-option="<?= h($presenceValue) ?>" class="user-status-option <?= $currentPresence === $presenceValue ? 'selected' : '' ?>"><i class="presence-dot <?= h(presence_class($presenceValue)) ?>" aria-hidden="true"></i><span><?= h($presenceText) ?></span><span class="status-option-check" aria-hidden="true">✓</span></button>
                    <?php endforeach; ?>
                </div>
                <div class="account-actions"><button class="icon-button settings-trigger account-menu-trigger" type="button" data-settings-start="account" title="Ajustes de cuenta" aria-label="Ajustes de cuenta"><span class="svg-icon icon-settings" aria-hidden="true"></span><span class="account-action-label">Ajustes</span></button>
                <form action="auth.php" method="post" class="logout-mini"><input type="hidden" name="csrf" value="<?= $csrf ?>"><input type="hidden" name="action" value="logout"><button class="icon-button" type="submit" title="Cerrar sesión" aria-label="Cerrar sesión"><span class="svg-icon icon-logout" aria-hidden="true"></span><span class="account-action-label">Cerrar sesión</span></button></form></div>
            </div>
        </aside>

        <section class="chat-main friends-view" id="friends-view" aria-label="Inicio de Corebite" hidden>
            <nav class="folder-tabs" aria-label="Secciones de inicio">
                <button type="button" data-folder="people" aria-current="page">Buscar amigos</button>
                <button type="button" data-folder="servers">Servidores públicos</button>
                <button type="button" data-folder="inbox">Notificaciones</button>
            </nav>
            <section class="folder-content" data-folder-panel="servers" hidden>
                <h2>Buscar servidores públicos</h2>
                <label for="server-query">Nombre del servidor</label>
                <input type="search" id="server-query" autocomplete="off">
                <p>Servidores de muestra</p>
                <?php foreach ($servers as $server): ?>
                    <button type="button" class="directory-server" data-directory-server="<?= h($server['name']) ?>"><?= h($server['name']) ?></button>
                <?php endforeach; ?>
                <p id="server-empty" hidden>No se encontraron servidores.</p>
            </section>
            <section class="folder-content" data-folder-panel="inbox" hidden>
                <h2>Notificaciones</h2><div id="home-inbox"></div><p role="status" id="inbox-feedback"></p>
            </section>
            <section class="folder-content" data-folder-panel="people">
            <canvas class="friends-ascii" data-ascii-background="friends" aria-hidden="true"></canvas>
            <div class="people-toolbar">
                <h1 id="friends-title"><span class="svg-icon icon-users" aria-hidden="true"></span> Amigos</h1>
                <div role="group" aria-label="Filtrar amistades">
                    <button type="button" data-roster-filter="active" aria-pressed="true">Activos</button>
                    <button type="button" data-roster-filter="all" aria-pressed="false">Todos</button>
                </div>
            </div>
            <label class="visually-hidden" for="friend-query">Buscar usuarios por nombre</label>
            <div class="friend-query-row">
                <input type="search" id="friend-query" placeholder="Buscar usuarios por nombre" maxlength="40" autocomplete="off">
                <button id="friend-code-help" type="button" aria-label="Dónde ver mi código de amistad" aria-controls="friend-code-tip" aria-expanded="false"></button>
                <p id="friend-code-tip" hidden>Para ver tu código, abre <strong>Ajustes de cuenta → Mi perfil</strong> y pulsa <strong>Mostrar datos de la cuenta</strong>.</p>
            </div>
            <p id="friend-feedback" role="status"></p>
            <div class="people-list-area">
            <section id="friend-roster" aria-label="Mis amigos"></section>
            <template id="roster-contact">
                <button type="button" class="roster-row">
                    <span class="roster-avatar"><img alt="" width="40" height="40"><i class="presence-dot"></i></span>
                    <span class="roster-copy"><strong></strong><small></small></span>
                    <span class="svg-icon icon-messages" aria-hidden="true"></span>
                </button>
            </template>
            <div class="friend-results" hidden>
                <?php foreach ($publicMembers as $member): if ($member['id'] === $account['id']) continue;
                    $incoming = in_array($member['id'], $account['friend_requests'] ?? [], true);
                ?>
                    <article class="friend-result" data-name="<?= h($member['username']) ?>" data-incoming="<?= $incoming ? '1' : '0' ?>" hidden>
                        <img src="<?= h($member['avatar']) ?>" width="40" height="40" alt="">
                        <div><strong><?= h($member['username']) ?></strong></div>
                        <button type="button" data-request-to="<?= h($member['id']) ?>" <?= $member['isFriend'] || $member['requested'] || $incoming ? 'disabled' : '' ?>><?= $member['isFriend'] ? 'Amigos' : ($incoming ? 'Solicitud recibida' : ($member['requested'] ? 'Solicitud enviada' : 'Enviar solicitud de amistad')) ?></button>
                    </article>
                <?php endforeach; ?>
            </div>
            </div>
        </section>
        </section>
        <main class="chat-main" id="server-chat">
            <header class="chat-header">
                <div class="current-channel"><button class="icon-button" type="button" id="channels-toggle" aria-label="Abrir menú de canales" aria-expanded="false"><span class="svg-icon icon-menu" aria-hidden="true"></span></button><span class="svg-icon icon-hash" aria-hidden="true"></span><strong id="current-channel-name">general</strong><span class="header-subtitle">Un lugar para conversar</span></div>
                <div class="chat-actions"><button class="icon-button" type="button" id="members-toggle" aria-controls="member-sidebar" aria-pressed="true" title="Mostrar u ocultar miembros" aria-label="Mostrar u ocultar miembros"><span class="svg-icon icon-users" aria-hidden="true"></span></button><button class="icon-button settings-trigger" type="button" aria-label="Personalizar apariencia" title="Personalizar apariencia"><span class="svg-icon icon-settings" aria-hidden="true"></span></button></div>
            </header>
            <section class="message-scroll" id="message-scroll" aria-label="Mensajes del canal">
                <div class="channel-welcome"><div class="welcome-symbol"><span class="svg-icon icon-hash" aria-hidden="true"></span></div><h1 data-ascii-reveal>Te damos la bienvenida a <span id="welcome-channel">general</span></h1><p>Este es el comienzo de este canal.</p></div>
                <div id="sample-channel-messages"><p class="prototype-hint">Mensajes de ejemplo</p><div class="message-list">
                    <?php foreach ($messages as $message): ?>
                        <article class="message"><div class="user-avatar message-avatar <?= h($message['color']) ?>"><?= h($message['initial']) ?></div><div class="message-body"><div class="message-meta"><strong><?= h($message['name']) ?></strong><time><?= h($message['time']) ?></time></div><p><?= h($message['text']) ?></p></div></article>
                    <?php endforeach; ?>
                </div></div>
                <div class="message-list" id="message-list"></div>
            </section>
            <form class="message-composer" id="message-form">
                <button class="icon-button attach-button" type="button" data-toast="Los archivos adjuntos estarán disponibles más adelante" aria-label="Adjuntar archivo"><span class="svg-icon icon-plus" aria-hidden="true"></span></button>
                <label class="visually-hidden" for="message-input">Escribe un mensaje</label>
                <input id="message-input" name="message" autocomplete="off" maxlength="1000" placeholder="Enviar mensaje a #general" required>
                <button class="send-button" type="submit" aria-label="Enviar mensaje" title="Enviar"><span class="svg-icon icon-send" aria-hidden="true"></span></button>
            </form>
            <p class="prototype-hint" id="prototype-hint">Canal de muestra. El historial de este canal solo es visible para ti.</p>
        </main>

        <main class="chat-main dm-main" id="dm-chat" hidden>
            <div class="dm-top-shell">
            <section class="dm-profile-overview" aria-label="Información del contacto">
                <div class="dm-overview-person">
                    <img class="dm-overview-avatar" id="dm-overview-avatar" src="../Media/IMG/default-avatar.png" alt="">
                <div class="dm-overview-nameblock"><h1 id="dm-overview-name"></h1><p><i class="presence-dot"></i><span id="dm-overview-status"></span></p></div>
                </div>
                <section class="dm-overview-card dm-about-card"><h2>Sobre mí</h2><p id="dm-overview-description"></p></section>
                <section class="dm-overview-card dm-activity-card"><h2>Actividad reciente</h2><ul id="dm-activity-list"></ul></section>
                <div class="dm-chat-tools" aria-label="Herramientas de conversación">
                    <button class="icon-button" type="button" id="dm-search-toggle" aria-label="Buscar en conversación" title="Buscar"><span class="svg-icon icon-search" aria-hidden="true"></span></button>
                    <button class="icon-button" type="button" id="dm-call-button" data-toast="Las llamadas estarán disponibles más adelante" aria-label="Llamar" title="Llamar"><span class="svg-icon icon-phone" aria-hidden="true"></span></button>
                    <button class="icon-button" type="button" id="dm-chat-settings-open" aria-label="Ajustes de este chat" title="Ajustes de este chat"><span class="svg-icon icon-settings" aria-hidden="true"></span></button>
                    <button class="icon-button" type="button" id="dm-conversation-jump" aria-label="Ir a los mensajes" title="Ir a los mensajes"><span class="svg-icon icon-messages" aria-hidden="true"></span></button>
                </div>
            </section>
            </div>
            <section class="message-scroll dm-message-scroll" id="dm-message-scroll" aria-label="Mensajes privados">
                <div class="message-list" id="dm-message-list"></div>
            </section>
            <form class="message-composer" id="dm-message-form">
                <button class="icon-button attach-button" type="button" data-toast="Los archivos adjuntos estarán disponibles más adelante" aria-label="Adjuntar archivo"><span class="svg-icon icon-plus" aria-hidden="true"></span></button>
                <label class="visually-hidden" for="dm-message-input">Escribe un mensaje privado</label>
                <input id="dm-message-input" name="message" autocomplete="off" maxlength="1000" placeholder="Escribe un mensaje" required>
                <button class="send-button" type="submit" aria-label="Enviar mensaje" title="Enviar"><span class="svg-icon icon-send" aria-hidden="true"></span></button>
            </form>
        </main>

        <aside class="member-sidebar" id="member-sidebar" aria-label="Miembros del servidor">
            <section id="server-members">
            <h2>En línea — <?= count($publicMembers) + 2 ?></h2>
            <div class="member-group-label">Administradores — 1</div>
            <div class="member-row"><span class="user-avatar small-avatar lavender">L</span><span><strong>Luna</strong><small>Administradora</small></span><i class="online-dot"></i></div>
            <div class="member-group-label">Miembros — <?= count($publicMembers) + 1 ?></div>
            <div class="member-row"><span class="user-avatar small-avatar mint">M</span><span><strong>Marcos</strong><small>En línea</small></span><i class="online-dot"></i></div>
            <?php foreach ($publicMembers as $member): ?>
                <?php $profileCardData = $member; unset($profileCardData['id']); $publicProfileJson = json_encode($profileCardData, JSON_UNESCAPED_UNICODE | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_TAG | JSON_HEX_AMP); ?>
                <button class="member-row profile-member-button" type="button" data-user-profile="<?= h($publicProfileJson === false ? '{}' : $publicProfileJson) ?>" <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'data-current-profile-card' : '' ?> aria-label="Ver perfil de <?= h($member['username']) ?>">
                    <span class="user-avatar small-avatar" <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'data-self-avatar' : '' ?>>
                        <?php if (($member['id'] ?? '') === ($account['id'] ?? null) && !$member['hasCustomAvatar']): ?><span data-avatar-initial><?= h($member['initial']) ?></span>
                        <?php elseif (!$member['hasCustomAvatar']): ?><?= h($member['initial']) ?><?php endif; ?>
                        <img <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'data-avatar-image' : '' ?> src="<?= h($member['avatar']) ?>" alt="" <?= $member['hasCustomAvatar'] ? '' : 'hidden' ?>>
                    </span>
                    <span><strong <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'data-current-username' : '' ?>><?= h($member['username']) ?></strong><small <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'data-current-presence-label' : '' ?>><?= h($member['statusLabel']) ?></small></span><i class="online-dot <?= h($member['statusClass']) ?> <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'user-current-presence-dot' : '' ?>" <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'data-current-presence-dot' : '' ?>></i>
                </button>
            <?php endforeach; ?>
            </section>
        </aside>
    </div>

    <div class="dm-search-popover" id="dm-search-popover" role="search" aria-label="Buscar en esta conversación" hidden>
        <label class="visually-hidden" for="dm-message-search">Buscar mensajes de esta conversación</label>
        <span class="svg-icon icon-search" aria-hidden="true"></span>
        <input id="dm-message-search" type="search" placeholder="Buscar en la conversación" autocomplete="off">
    </div>

    <dialog id="friend-invite-dialog" aria-labelledby="invite-title">
        <form id="friend-invite-form">
            <h2 id="invite-title">Enviar solicitud de amistad</h2>
            <p>Introduce el código de seis dígitos que te haya compartido <strong id="invite-name"></strong>.</p>
            <label for="invite-code">Código de amistad</label>
            <input id="invite-code" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off" placeholder="000000">
            <p id="invite-error" role="status"></p>
            <div class="invite-actions"><button type="button" id="invite-cancel">Cancelar</button><button type="submit">Enviar solicitud</button></div>
        </form>
    </dialog>
    <dialog class="public-profile-dialog" id="public-profile-dialog" aria-labelledby="public-profile-name">
        <button class="dialog-close" type="button" id="public-profile-close" aria-label="Cerrar perfil"><span class="svg-icon icon-close" aria-hidden="true"></span></button>
        <div class="public-profile-identity"><img id="public-profile-avatar" src="../Media/IMG/default-avatar.png" alt=""><div><h2 id="public-profile-name"></h2><p id="public-profile-member-since">Miembro de Corebite</p></div></div>
        <section class="public-profile-section"><h3>Sobre mí</h3><p id="public-profile-about"></p></section>
        <section class="public-profile-section"><h3>Actividad reciente</h3><ul id="public-profile-activities"></ul></section>
    </dialog>
    <dialog class="account-dialog" id="account-settings-dialog" aria-labelledby="account-settings-title">
        <button class="dialog-close settings-window-close" type="button" data-settings-close aria-label="Cerrar ajustes"><span class="svg-icon icon-close" aria-hidden="true"></span></button>
        <span class="visually-hidden" id="account-settings-title">Ajustes de perfil</span>
        <header class="settings-profile-header">
            <div class="settings-profile-avatar"><img data-current-profile-photo src="<?= h($profileAvatarSrc) ?>" alt=""></div>
            <div class="settings-profile-info"><h2 data-current-username><?= $username ?></h2><p>Tu perfil público</p></div>
        </header>
        <aside class="account-settings-nav" aria-label="Secciones de ajustes">
            <button class="settings-nav-button active" type="button" data-settings-tab="account"><span class="svg-icon icon-user" aria-hidden="true"></span> Mi perfil</button>
            <button class="settings-nav-button" type="button" data-settings-tab="security"><span class="svg-icon icon-shield" aria-hidden="true"></span> Seguridad</button>
            <button class="settings-nav-button" type="button" data-settings-tab="personalization"><span class="svg-icon icon-palette" aria-hidden="true"></span> Apariencia</button>
            <button class="settings-nav-button" type="button" data-settings-tab="layout"><span class="svg-icon icon-panel" aria-hidden="true"></span> Distribución</button>
            <form action="auth.php" method="post" class="settings-logout-form"><input type="hidden" name="csrf" value="<?= $csrf ?>"><input type="hidden" name="action" value="logout"><button class="settings-logout-button" type="submit"><span>Cerrar sesión</span><span class="svg-icon icon-logout" aria-hidden="true"></span></button></form>
        </aside>
        <div class="account-settings-content">
            <section class="settings-panel active" id="account" data-settings-panel="account">
                <p class="dialog-eyebrow">Tu espacio en Corebite</p><h2>Mi perfil</h2>
                <div class="account-data-box">
                    <button class="account-data-toggle" id="account-data-toggle" type="button" aria-expanded="false" aria-controls="account-data-details"><span class="svg-icon icon-eye" aria-hidden="true"></span><span class="account-data-toggle-label">Mostrar datos de la cuenta</span></button>
                    <dl class="account-data-details" id="account-data-details" hidden>
                        <div><dt>Mi código de amistad</dt><dd>#<?= h($account['friend_code']) ?></dd></div>
                        <div><dt>Correo electrónico</dt><dd><?= h((string)($account['email'] ?? '')) ?></dd></div>
                        <div><dt>Teléfono</dt><dd><?= h((string)($account['phone'] ?? '')) ?: 'No indicado' ?></dd></div>
                        <div><dt>Fecha de nacimiento</dt><dd><?= !empty($account['birthdate']) ? h(date('d/m/Y', strtotime((string)$account['birthdate']))) : 'No indicada' ?></dd></div>
                        <div><dt>Miembro desde</dt><dd><?= !empty($account['created_at']) ? h(date('F Y', strtotime((string)$account['created_at']))) : '—' ?></dd></div>
                    </dl>
                </div>
                <p class="profile-public-note">El nombre, la imagen, «Sobre mí» y las notas aparecerán en tu ficha pública para los demás miembros.</p>
                <form class="profile-edit-form" id="profile-form" action="profile-update.php" method="post" enctype="multipart/form-data">
                    <input type="hidden" name="csrf" value="<?= $csrf ?>">
                    <fieldset class="profile-edit-group">
                        <legend>Datos públicos</legend>
                        <label for="profile-username">Nombre de usuario</label>
                        <input id="profile-username" name="username" type="text" value="<?= $username ?>" minlength="4" maxlength="32" autocomplete="nickname" required>
                        <label for="profile-avatar">Imagen de perfil</label>
                        <div class="profile-avatar-field">
                            <img id="profile-avatar-preview" data-saved-src="<?= h($profileAvatarSrc) ?>" src="<?= h($profileAvatarSrc) ?>" alt="Vista previa de la imagen de perfil">
                            <label class="profile-file-button" for="profile-avatar">Elegir imagen</label>
                            <input id="profile-avatar" name="avatar" type="file" accept="image/png,image/jpeg,image/webp">
                            <small>PNG, JPG o WebP · máximo 5 MB</small>
                        </div>
                        <label for="profile-about">Sobre mí</label>
                        <textarea id="profile-about" name="about" rows="3" maxlength="300" placeholder="Cuéntales algo sobre ti (máximo 300 caracteres)"><?= h(is_string($account['about'] ?? null) ? $account['about'] : '') ?></textarea>
                        <label for="profile-activities">Notas de actividad reciente</label>
                        <textarea id="profile-activities" name="activities" rows="3" maxlength="273" placeholder="Añade hasta tres notas, una por línea"><?= h(implode("\n", is_array($account['recent_activities'] ?? null) ? array_slice(array_filter($account['recent_activities'], 'is_string'), 0, 3) : [])) ?></textarea>
                        <small class="profile-field-hint">Hasta 3 notas, con un máximo de 90 caracteres cada una.</small>
                    </fieldset>
                    <button class="profile-save-button" type="submit">Guardar perfil</button>
                    <p class="profile-save-status" id="profile-save-status" role="status" aria-live="polite"></p>
                </form>
            </section>
            <section class="settings-panel" data-settings-panel="personalization" hidden>
                <p class="dialog-eyebrow">Tu espacio, a tu manera</p><h2>Apariencia</h2>
                <h3 class="settings-section-heading">Colores</h3>
                <fieldset class="theme-card-grid" aria-label="Paleta de color">
                    <legend class="visually-hidden">Selecciona un estilo de color</legend>
                    <label class="theme-card is-selected" data-theme-card>
                        <input type="radio" name="theme-choice" value="discord" checked>
                        <span class="theme-preview" style="--preview-bg:#10141c;--preview-panel:#191b27;--preview-accent:#7966ac;--preview-text:#f7f4fc" aria-hidden="true"><i></i><i></i><b></b></span>
                        <strong>Corebite oscuro</strong><small>La paleta original</small>
                    </label>
                    <label class="theme-card" data-theme-card>
                        <input type="radio" name="theme-choice" value="midnight">
                        <span class="theme-preview" style="--preview-bg:#17212d;--preview-panel:#111b27;--preview-accent:#4c9aff;--preview-text:#e8f1fb" aria-hidden="true"><i></i><i></i><b></b></span>
                        <strong>Medianoche azul</strong><small>Azul profundo</small>
                    </label>
                    <label class="theme-card" data-theme-card>
                        <input type="radio" name="theme-choice" value="light">
                        <span class="theme-preview" style="--preview-bg:#f2f3f5;--preview-panel:#e5e7eb;--preview-accent:#5865f2;--preview-text:#25272c" aria-hidden="true"><i></i><i></i><b></b></span>
                        <strong>Claro</strong><small>Superficies luminosas</small>
                    </label>
                    <div class="theme-card theme-card-custom" data-theme-card>
                        <label class="theme-card-custom-title">
                            <input type="radio" name="theme-choice" value="custom">
                            <span class="theme-preview" data-theme-preview="custom" style="--preview-bg:#10141c;--preview-panel:#191b27;--preview-accent:#ac9bdb;--preview-text:#f7f4fc" aria-hidden="true"><i></i><i></i><b></b></span>
                            <span><strong>Personalizado</strong><small>Elige tus propios colores</small></span>
                        </label>
                        <div class="theme-color-grid">
                            <label for="theme-color-background"><span>Fondo</span><input id="theme-color-background" type="color" data-theme-color="background" value="#10141c"></label>
                            <label for="theme-color-surface"><span>Paneles</span><input id="theme-color-surface" type="color" data-theme-color="surface" value="#191b27"></label>
                            <label for="theme-color-accent"><span>Acento</span><input id="theme-color-accent" type="color" data-theme-color="accent" value="#ac9bdb"></label>
                            <label for="theme-color-text"><span>Texto</span><input id="theme-color-text" type="color" data-theme-color="text" value="#f7f4fc"></label>
                        </div>
                    </div>
                </fieldset>
                <?php foreach (require __DIR__ . '/theme-palettes.php' as $family => $palettes): ?>
                    <fieldset class="theme-card-grid palette-family">
                        <legend><?= h($family) ?></legend>
                        <?php foreach ($palettes as $id => [$name, $bg, $panel, $accent, $ink]): ?>
                            <label class="theme-card" data-theme-card>
                                <input type="radio" name="theme-choice" value="<?= h($id) ?>">
                                <span class="theme-preview" data-preset-preview style="--preview-bg:<?= h($bg) ?>;--preview-panel:<?= h($panel) ?>;--preview-accent:<?= h($accent) ?>;--preview-text:<?= h($ink) ?>" aria-hidden="true"><i></i><i></i><b></b></span>
                                <strong><?= h($name) ?></strong>
                            </label>
                        <?php endforeach; ?>
                    </fieldset>
                <?php endforeach; ?>
            </section>
            <section class="settings-panel" data-settings-panel="layout" hidden>
                <h2>Distribución</h2>
                <h3 class="settings-section-heading">Posición de los menús</h3>
                <fieldset class="settings-choice-group" aria-label="Posición del menú de canales">
                    <legend><span class="svg-icon icon-panel" aria-hidden="true"></span> Posición del menú de canales</legend>
                    <div class="layout-choice-grid">
                        <label class="layout-choice is-selected" data-layout-card>
                            <input type="radio" name="channel-position" value="left" checked>
                            <svg class="layout-mini" viewBox="0 0 100 50" aria-hidden="true" focusable="false"><rect class="mini-shell" x="2" y="2" width="96" height="46" rx="4"/><rect class="mini-servers" x="5" y="5" width="9" height="40" rx="2"/><rect class="mini-channels is-target" x="17" y="5" width="20" height="40" rx="2"/><rect class="mini-chat" x="40" y="5" width="55" height="40" rx="2"/><path class="mini-lines" d="M45 14h30M45 20h42M45 27h35M45 34h25"/></svg>
                            <span><strong>Izquierda</strong><small>Junto a la barra de servidores</small></span>
                        </label>
                        <label class="layout-choice" data-layout-card>
                            <input type="radio" name="channel-position" value="right">
                            <svg class="layout-mini" viewBox="0 0 100 50" aria-hidden="true" focusable="false"><rect class="mini-shell" x="2" y="2" width="96" height="46" rx="4"/><rect class="mini-servers" x="5" y="5" width="9" height="40" rx="2"/><rect class="mini-chat" x="17" y="5" width="55" height="40" rx="2"/><rect class="mini-channels is-target" x="75" y="5" width="20" height="40" rx="2"/><path class="mini-lines" d="M22 14h30M22 20h42M22 27h35M22 34h25"/></svg>
                            <span><strong>Derecha</strong><small>Al otro lado del chat</small></span>
                        </label>
                    </div>
                </fieldset>
                <fieldset class="settings-choice-group" aria-label="Posición de la barra de servidores">
                    <legend><span class="svg-icon icon-server" aria-hidden="true"></span> Posición de la barra de servidores</legend>
                    <div class="layout-choice-grid">
                        <label class="layout-choice is-selected" data-layout-card>
                            <input type="radio" name="server-position" value="left" checked>
                            <svg class="layout-mini" viewBox="0 0 100 50" aria-hidden="true" focusable="false"><rect class="mini-shell" x="2" y="2" width="96" height="46" rx="4"/><rect class="mini-servers is-target" x="5" y="5" width="9" height="40" rx="2"/><rect class="mini-channels" x="17" y="5" width="20" height="40" rx="2"/><rect class="mini-chat" x="40" y="5" width="55" height="40" rx="2"/><path class="mini-lines" d="M45 14h30M45 20h42M45 27h35M45 34h25"/></svg>
                            <span><strong>Izquierda</strong><small>Al inicio de las barras</small></span>
                        </label>
                        <label class="layout-choice" data-layout-card>
                            <input type="radio" name="server-position" value="right">
                            <svg class="layout-mini" viewBox="0 0 100 50" aria-hidden="true" focusable="false"><rect class="mini-shell" x="2" y="2" width="96" height="46" rx="4"/><rect class="mini-channels" x="5" y="5" width="20" height="40" rx="2"/><rect class="mini-chat" x="28" y="5" width="55" height="40" rx="2"/><rect class="mini-servers is-target" x="86" y="5" width="9" height="40" rx="2"/><path class="mini-lines" d="M33 14h30M33 20h42M33 27h35M33 34h25"/></svg>
                            <span><strong>Derecha</strong><small>Al final de las barras</small></span>
                        </label>
                    </div>
                </fieldset>
                <label class="check-setting"><input type="checkbox" id="show-members" checked><span class="svg-icon icon-users" aria-hidden="true"></span> Mostrar lista de miembros</label>
                <h3 class="settings-section-heading">Tamaño de la tarjeta en chats privados</h3>
                <fieldset class="settings-choice-group dm-card-size-group" aria-label="Tamaño de la tarjeta del usuario en chats privados">
                    <legend class="visually-hidden">Elige entre tamaño normal y reducido</legend>
                    <div class="dm-card-size-grid">
                        <label class="layout-choice dm-card-size-choice is-selected" data-dm-card-choice>
                            <input type="radio" name="dm-card-size" value="standard" checked>
                            <span class="dm-card-size-preview" data-preview-size="standard" aria-hidden="true"><i></i><i></i><b></b></span>
                            <span><strong>Normal</strong><small>Diseño actual · predeterminado</small></span>
                        </label>
                        <label class="layout-choice dm-card-size-choice" data-dm-card-choice>
                            <input type="radio" name="dm-card-size" value="compact">
                            <span class="dm-card-size-preview" data-preview-size="compact" aria-hidden="true"><i></i><i></i><b></b></span>
                            <span><strong>Reducido</strong><small>Perfil y controles en una fila</small></span>
                        </label>
                    </div>
                </fieldset>
            </section>
            <section class="settings-panel" data-settings-panel="security" hidden>
                <p class="dialog-eyebrow">Protección de tu perfil</p><h2>Seguridad</h2>
                <div class="account-detail"><span>Contraseña</span><strong>••••••••••</strong></div>
                <p class="settings-note">El cambio de contraseña y la verificación en dos pasos se añadirán cuando completemos las funciones de cuenta.</p>
            </section>
        </div>
    </dialog>
    <dialog class="chat-settings-dialog" id="chat-settings-dialog" aria-labelledby="chat-settings-title">
        <header class="chat-settings-header">
            <span class="chat-settings-avatar" aria-hidden="true"><span class="svg-icon icon-messages"></span></span>
            <div class="chat-settings-heading">
                <h2 id="chat-settings-title">Ajustes del chat</h2>
                <p>Conversación con <strong id="chat-settings-contact"></strong></p>
            </div>
            <button class="dialog-close" type="button" id="chat-settings-close" aria-label="Cerrar ajustes del chat" autofocus><span class="svg-icon icon-close" aria-hidden="true"></span></button>
        </header>
        <div class="chat-settings-content">
            <fieldset class="chat-setting-section">
                <legend>Fondo de la conversación</legend>
                <div class="dm-wallpaper-controls">
                    <label for="dm-wallpaper-file">Imagen o GIF</label>
                    <input type="file" id="dm-wallpaper-file" accept="image/png,image/jpeg,image/webp,image/gif">
                    <button class="dm-reset" id="dm-wallpaper-remove" type="button" hidden>Quitar imagen</button>
                    <span id="dm-wallpaper-status" role="status"></span>
                </div>
                <div class="dm-background-controls">
                    <label class="dm-color-field">Color de fondo <input type="color" data-dm-field="background"></label>
                    <button class="dm-reset" type="button" data-dm-reset="background">Usar el tema</button>
                </div>
            </fieldset>
            <fieldset class="chat-setting-section">
                <legend>Estilo de los mensajes</legend>
                <div class="chat-choice-grid chat-style-choices" role="group" aria-label="Estilo del bocadillo">
                    <?php foreach (['classic' => 'Clásico', 'bubbles' => 'Tarjeta', 'compact' => 'Burbuja'] as $style => $label): ?>
                    <label class="chat-choice">
                        <input type="radio" name="dm-chat-style" data-dm-field="style" value="<?= $style ?>">
                        <span class="chat-style-preview" data-style-preview="<?= $style ?>" aria-hidden="true"><i></i><i></i></span>
                        <strong><?= $label ?></strong>
                    </label>
                    <?php endforeach; ?>
                </div>
                <label class="dm-avatar-option"><input type="checkbox" data-dm-field="showAvatars"> Mostrar el avatar en cada mensaje</label>
                <small class="dm-avatar-note" hidden>El estilo Burbuja siempre oculta los avatares.</small>
            </fieldset>
            <?php foreach (['own' => 'Mis mensajes', 'peer' => 'Mensajes de la otra persona'] as $side => $heading): ?>
            <fieldset class="chat-setting-section" data-dm-side="<?= $side ?>">
                <legend><?= $heading ?></legend>
                <div class="dm-color-fields">
                    <?php foreach (['name' => 'Color del nombre', 'text' => 'Texto y hora', 'fill' => 'Fondo del bocadillo', 'outline' => 'Color del borde'] as $field => $label): ?>
                    <label class="dm-color-field"><?= $label ?> <input type="color" data-dm-field="<?= $field ?>"></label>
                    <?php endforeach; ?>
                </div>
                <div class="dm-border-choices" role="group" aria-label="Tipo de borde">
                    <?php foreach (['auto' => 'Del estilo', 'none' => 'Sin borde', 'solid' => 'Continuo', 'dashed' => 'Discontinuo'] as $value => $label): ?>
                    <label><input type="radio" name="dm-border-<?= $side ?>" data-dm-field="border" value="<?= $value ?>"><span class="dm-border-mark" data-border-mark="<?= $value ?>" aria-hidden="true"></span><?= $label ?></label>
                    <?php endforeach; ?>
                </div>
                <div class="dm-bubble-preview" aria-label="Vista previa">
                    <div class="dm-message-group" data-side="<?= $side ?>">
                        <article class="message">
                            <div class="user-avatar message-avatar" aria-hidden="true"></div>
                            <div class="message-body">
                                <div class="message-meta"><strong></strong><time datetime="12:30">12:30</time></div>
                                <p><?= $side === 'own' ? 'Así se ven mis mensajes.' : 'Así se ven los mensajes que recibo.' ?></p>
                            </div>
                        </article>
                    </div>
                </div>
                <button class="dm-reset" type="button" data-dm-reset="<?= $side ?>">Restablecer estos bocadillos</button>
            </fieldset>
            <?php endforeach; ?>
            <fieldset class="chat-setting-section">
                <legend>Tamaño del texto</legend>
                <div class="chat-choice-grid chat-size-choices">
                    <?php foreach (['small' => ['Pequeño', 12], 'normal' => ['Normal', 14], 'large' => ['Grande', 16], 'xlarge' => ['Muy grande', 18]] as $value => [$label, $size]): ?>
                    <label class="chat-choice">
                        <input type="radio" name="dm-chat-font-size" value="<?= $value ?>" <?= $value === 'normal' ? 'checked' : '' ?>>
                        <span class="chat-size-sample" style="--sample-size: <?= $size ?>px" aria-hidden="true">Hola</span>
                        <strong><?= $label ?></strong>
                        <small><?= $size ?> px</small>
                    </label>
                    <?php endforeach; ?>
                </div>
            </fieldset>
            <fieldset class="chat-setting-section">
                <legend>Tipografía</legend>
                <div class="chat-choice-grid chat-font-choices">
                    <label class="chat-choice is-selected"><input type="radio" name="dm-chat-font-family" value="system" checked><span class="chat-font-sample" style="font-family:system-ui,sans-serif">Ag</span><strong>Sistema</strong></label>
                    <label class="chat-choice"><input type="radio" name="dm-chat-font-family" value="arial"><span class="chat-font-sample" style="font-family:Arial,sans-serif">Ag</span><strong>Arial</strong></label>
                    <label class="chat-choice"><input type="radio" name="dm-chat-font-family" value="verdana"><span class="chat-font-sample" style="font-family:Verdana,sans-serif">Ag</span><strong>Verdana</strong></label>
                    <label class="chat-choice"><input type="radio" name="dm-chat-font-family" value="trebuchet"><span class="chat-font-sample" style="font-family:'Trebuchet MS',sans-serif">Ag</span><strong>Trebuchet</strong></label>
                    <label class="chat-choice"><input type="radio" name="dm-chat-font-family" value="georgia"><span class="chat-font-sample" style="font-family:Georgia,serif">Ag</span><strong>Georgia</strong></label>
                </div>
            </fieldset>
            <p class="settings-note">Los cambios se guardan automáticamente solo para esta conversación.</p>
        </div>
    </dialog>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>
    <script src="../Media/JS/ascii-dissolve.js?v=20261113-3" defer></script>
</body>
</html>
