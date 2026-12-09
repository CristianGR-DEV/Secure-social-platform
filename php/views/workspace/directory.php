<?php
if (!isset($account)) {
    http_response_code(404);
    exit();
}
?>
<section class="chat-main friends-view" id="friends-view" aria-label="Inicio de Corebite" hidden>
    <canvas class="friends-ascii" data-ascii-background="friends" aria-hidden="true"></canvas>
    <nav class="folder-tabs" aria-label="Secciones de inicio">
        <button type="button" data-folder="people" aria-current="page">Buscar amigos</button>
        <button type="button" data-folder="servers">Servidores públicos</button>
        <button type="button" data-folder="inbox">Notificaciones</button>
    </nav>
    <section class="folder-content" data-folder-panel="servers" hidden>
        <h2>Buscar servidores públicos</h2>
        <label for="server-query">Nombre del servidor</label>
        <input type="search" id="server-query" autocomplete="off" />
        <p>Servidores de muestra</p>
        <?php foreach ($servers as $server): ?>
            <button type="button" class="directory-server" data-directory-server="<?= h($server['name']) ?>"><?= h($server['name']) ?></button>
        <?php endforeach; ?>
        <p id="server-empty" hidden>No se encontraron servidores.</p>
    </section>
    <section class="folder-content" data-folder-panel="inbox" hidden>
        <h2>Notificaciones</h2>
        <div id="home-inbox"></div>
        <section id="home-inbox-ignored" aria-labelledby="ignored-requests-title" hidden>
            <h3 id="ignored-requests-title">Ignoradas</h3>
            <div id="ignored-requests-list"></div>
        </section>
        <p role="status" id="inbox-feedback"></p>
    </section>
    <section class="folder-content" data-folder-panel="people">
        <div class="people-toolbar">
            <h1 id="friends-title">
                <span class="svg-icon icon-users" aria-hidden="true"></span>
                Amigos
            </h1>
            <div role="group" aria-label="Filtrar amistades">
                <button type="button" data-roster-filter="active" aria-pressed="true">Activos</button>
                <button type="button" data-roster-filter="all" aria-pressed="false">Todos</button>
            </div>
        </div>
        <label class="visually-hidden" for="friend-query">Buscar usuarios por nombre</label>
        <div class="friend-query-row">
            <input
                type="search"
                id="friend-query"
                placeholder="Buscar usuarios por nombre"
                maxlength="40"
                autocomplete="off"
            />
            <button
                id="friend-code-help"
                type="button"
                aria-label="Dónde ver mi código de amistad"
                aria-controls="friend-code-tip"
                aria-expanded="false"
            ></button>
            <p id="friend-code-tip" hidden>
                Para ver tu código, abre
                <strong>Ajustes de cuenta → Mi perfil</strong>
                y pulsa
                <strong>Mostrar datos de la cuenta</strong>
                .
            </p>
        </div>
        <p id="friend-feedback" role="status"></p>
        <div class="people-list-area">
            <section id="friend-roster" aria-label="Mis amigos"></section>
            <template id="roster-contact">
                <button type="button" class="roster-row">
                    <span class="roster-avatar">
                        <img alt="" width="40" height="40" />
                        <i class="presence-dot"></i>
                    </span>
                    <span class="roster-copy">
                        <strong></strong>
                        <small></small>
                    </span>
                    <span class="svg-icon icon-messages" aria-hidden="true"></span>
                </button>
            </template>
            <div class="friend-results" hidden>
                <?php foreach ($publicMembers as $member): if ($member['id'] === $account['id']) continue;
                    $incoming = has_incoming_friend_request($account, $member['id']);
                ?>
                <article class="friend-result" data-name="<?= h($member['username']) ?>" data-incoming="<?= $incoming ? '1' : '0' ?>" hidden>
                    <img loading="lazy" decoding="async" src="<?= h($member['avatar']) ?>" width="40" height="40" alt="" />
                    <div><strong><?= h($member['username']) ?></strong></div>
                    <button type="button" data-request-to="<?= h($member['id']) ?>" <?= $member['isFriend'] || $member['requested'] || $incoming ? 'disabled' : '' ?>><?= $member['isFriend'] ? 'Amigos' : ($incoming ? 'Solicitud recibida' : ($member['requested'] ? 'Solicitud enviada' : 'Enviar solicitud de amistad')) ?></button>
                </article>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
</section>
