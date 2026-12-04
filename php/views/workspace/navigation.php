<?php
if (!isset($account)) {
    http_response_code(404);
    exit();
}
?>
<aside class="server-rail" aria-label="Servidores">
    <div class="rail-links">
        <button
            class="home-server"
            id="friends-toggle"
            type="button"
            aria-label="Inicio de Corebite"
            title="Inicio de Corebite"
            aria-controls="friends-view"
            aria-pressed="false"
        >
            <img src="../Media/SVG/corebite-mark.svg?v=20261112" alt="" />
        </button>
        <button class="home-bell" id="home-bell" type="button" aria-label="Notificaciones" hidden>
            <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                aria-hidden="true"
            >
                <path
                    d="M18 9a6 6 0 0 0-12 0c0 6-2 7-2 8h16c0-1-2-2-2-8ZM10 20a2 2 0 0 0 4 0"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                />
            </svg>
            <b></b>
        </button>
        <button
            class="dm-rail-button"
            type="button"
            id="dm-view-toggle"
            aria-label="Mensajes directos"
            title="Mensajes directos"
        >
            <span class="svg-icon icon-messages" aria-hidden="true"></span>
        </button>
        <span class="rail-divider"></span>
        <?php foreach ($servers as $index => $server): ?>
            <button
                class="server-icon <?= $index === 0 ? 'selected' : '' ?>"
                type="button"
                data-server="<?= h($server['name']) ?>"
                title="<?= h($server['name']) ?>"
                aria-label="Servidor <?= h($server['name']) ?>"
            >
                <span><?= h($server['badge']) ?></span>
            </button>
        <?php endforeach; ?>
        <button
            class="server-add"
            type="button"
            data-toast="La creación de servidores llegará en una próxima etapa."
            aria-label="Añadir servidor"
        >
            <span class="svg-icon icon-plus" aria-hidden="true"></span>
        </button>
    </div>
</aside>

<aside class="channel-sidebar" aria-label="Navegación">
    <div class="server-navigation" id="server-navigation">
        <button class="server-heading" type="button" data-toast="Ajustes del servidor próximamente">
            <span id="server-name">Corebite</span>
            <span class="svg-icon icon-chevron" aria-hidden="true"></span>
        </button>
        <button
            class="server-search"
            type="button"
            data-toast="La búsqueda del servidor estará disponible más adelante"
        >
            <span class="svg-icon icon-search" aria-hidden="true"></span>
            Buscar en el servidor
        </button>
        <nav class="channel-list" aria-label="Canales">
            <?php foreach ($channels as $category => $items): ?>
                <div class="channel-category">
                    <span><?= h($category) ?></span>
                    <button
                        type="button"
                        data-toast="La creación de canales llegará en una próxima etapa."
                        aria-label="Añadir canal a <?= h($category) ?>"
                    >
                        <span class="svg-icon icon-plus" aria-hidden="true"></span>
                    </button>
                </div>
                <?php foreach ($items as $index => [$id, $label]): ?>
                    <button
                        class="channel-link <?= $id === 'general' ? 'active' : '' ?>"
                        type="button"
                        data-channel="<?= h($id) ?>"
                        data-label="<?= h($label) ?>"
                    >
                        <span class="svg-icon <?= $category === 'VOZ' ? 'icon-headphones' : 'icon-hash' ?>" aria-hidden="true"></span>
                        <span><?= h($label) ?></span>
                    </button>
                <?php endforeach; ?>
            <?php endforeach; ?>
        </nav>
    </div>
    <section class="dm-navigation" id="dm-navigation" aria-label="Conversaciones privadas" hidden>
        <div class="dm-sidebar-heading">
            <h2>Mensajes directos</h2>
            <button type="button" class="icon-button" id="dm-new" aria-label="Nueva conversación">
                <span class="svg-icon icon-plus" aria-hidden="true"></span>
            </button>
        </div>
        <label class="visually-hidden" for="dm-search">Buscar conversaciones</label>
        <input class="dm-search" id="dm-search" type="search" placeholder="Buscar o iniciar conversación" />
        <div class="dm-list" id="dm-list" data-account-id="<?= h($account['id']) ?>"></div>
        <template id="dm-contact-template">
            <button type="button" class="dm-contact">
                <span class="user-avatar dm-avatar lavender">
                    <span data-avatar-initial></span>
                    <img data-avatar-image alt="" />
                    <i class="presence-dot"></i>
                </span>
                <span class="dm-contact-copy">
                    <strong></strong>
                    <small></small>
                </span>
                <span class="dm-unread" hidden></span>
                <span class="dm-preview"></span>
            </button>
        </template>
        <script type="application/json" id="dm-examples">
            <?= json_encode($dmExamples, JSON_HEX_TAG | JSON_THROW_ON_ERROR) ?>
        </script>
        <script type="application/json" id="dm-friends">
            <?= json_encode($dmFriends, JSON_HEX_TAG | JSON_THROW_ON_ERROR) ?>
        </script>
        <p class="dm-empty" id="dm-empty" hidden></p>
        <div class="dm-prototype-note">Solo tus amigos pueden enviarte mensajes privados.</div>
    </section>
    <div class="user-panel" id="user-panel">
        <input type="hidden" id="csrf-token" value="<?= $csrf ?>" />
        <button
            class="user-avatar small-avatar user-status-trigger"
            id="user-status-trigger"
            type="button"
            data-self-avatar
            aria-haspopup="true"
            aria-expanded="false"
            aria-controls="user-status-menu"
            aria-label="Cambiar estado (<?= h($currentPresenceLabel) ?>)"
            title="Cambiar estado"
        >
            <span data-avatar-initial <?= $hasCustomAvatar ? 'hidden' : '' ?>><?= $initial ?></span>
            <img data-avatar-image src="<?= h($profileAvatarSrc) ?>" alt="" <?= $hasCustomAvatar ? '' : 'hidden' ?> />
            <i
                class="presence-dot <?= h($currentPresenceClass) ?> user-current-presence-dot"
                data-current-presence-dot
                aria-hidden="true"
            ></i>
        </button>
        <div class="user-summary">
            <strong data-current-username><?= $username ?></strong>
            <span data-current-presence-label><?= h($currentPresenceLabel) ?></span>
        </div>
        <div
            class="user-status-menu"
            id="user-status-menu"
            role="menu"
            aria-label="Estado para los demás"
            hidden
        >
            <p>Mostrar como</p>
            <?php foreach ([['online', 'En línea'], ['away', 'Ausente'], ['busy', 'No molestar'], ['offline', 'Invisible']] as [$presenceValue, $presenceText]): ?>
                <button
                    type="button"
                    role="menuitemradio"
                    aria-checked="<?= $currentPresence === $presenceValue ? 'true' : 'false' ?>"
                    data-presence-option="<?= h($presenceValue) ?>"
                    class="user-status-option <?= $currentPresence === $presenceValue ? 'selected' : '' ?>"
                >
                    <i class="presence-dot <?= h(presence_class($presenceValue)) ?>" aria-hidden="true"></i>
                    <span><?= h($presenceText) ?></span>
                    <span class="status-option-check" aria-hidden="true">✓</span>
                </button>
            <?php endforeach; ?>
        </div>
        <div class="account-actions">
            <button
                class="icon-button settings-trigger account-menu-trigger"
                type="button"
                data-settings-start="account"
                title="Ajustes de cuenta"
                aria-label="Ajustes de cuenta"
            >
                <span class="svg-icon icon-settings" aria-hidden="true"></span>
                <span class="account-action-label">Ajustes</span>
            </button>
            <form action="auth.php" method="post" class="logout-mini">
                <input type="hidden" name="csrf" value="<?= $csrf ?>" />
                <input type="hidden" name="action" value="logout" />
                <button class="icon-button" type="submit" title="Cerrar sesión" aria-label="Cerrar sesión">
                    <span class="svg-icon icon-logout" aria-hidden="true"></span>
                    <span class="account-action-label">Cerrar sesión</span>
                </button>
            </form>
        </div>
    </div>
</aside>
