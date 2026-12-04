<?php
if (!isset($account)) {
    http_response_code(404);
    exit();
}
?>
<main class="chat-main" id="server-chat">
    <header class="chat-header">
        <div class="current-channel">
            <button
                class="icon-button"
                type="button"
                id="channels-toggle"
                aria-label="Abrir menú de canales"
                aria-expanded="false"
            >
                <span class="svg-icon icon-menu" aria-hidden="true"></span>
            </button>
            <span class="svg-icon icon-hash" aria-hidden="true"></span>
            <strong id="current-channel-name">general</strong>
            <span class="header-subtitle">Un lugar para conversar</span>
        </div>
        <div class="chat-actions">
            <button
                class="icon-button"
                type="button"
                id="members-toggle"
                aria-controls="member-sidebar"
                aria-pressed="true"
                title="Mostrar u ocultar miembros"
                aria-label="Mostrar u ocultar miembros"
            >
                <span class="svg-icon icon-users" aria-hidden="true"></span>
            </button>
            <button
                class="icon-button settings-trigger"
                type="button"
                aria-label="Personalizar apariencia"
                title="Personalizar apariencia"
            >
                <span class="svg-icon icon-settings" aria-hidden="true"></span>
            </button>
        </div>
    </header>
    <section class="message-scroll" id="message-scroll" aria-label="Mensajes del canal">
        <div class="channel-welcome">
            <div class="welcome-symbol"><span class="svg-icon icon-hash" aria-hidden="true"></span></div>
            <h1 data-ascii-reveal>
                Te damos la bienvenida a
                <span id="welcome-channel">general</span>
            </h1>
            <p>Este es el comienzo de este canal.</p>
        </div>
        <div id="sample-channel-messages">
            <p class="prototype-hint">Mensajes de ejemplo</p>
            <div class="message-list">
                <?php foreach ($messages as $message): ?>
                    <article class="message">
                        <div class="user-avatar message-avatar <?= h($message['color']) ?>"><?= h($message['initial']) ?></div>
                        <div class="message-body">
                            <div class="message-meta">
                                <strong><?= h($message['name']) ?></strong>
                                <time><?= h($message['time']) ?></time>
                            </div>
                            <p><?= h($message['text']) ?></p>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>
        </div>
        <div class="message-list" id="message-list"></div>
    </section>
    <form class="message-composer" id="message-form">
        <button
            class="icon-button attach-button"
            type="button"
            data-toast="Los archivos adjuntos estarán disponibles más adelante"
            aria-label="Adjuntar archivo"
        >
            <span class="svg-icon icon-plus" aria-hidden="true"></span>
        </button>
        <label class="visually-hidden" for="message-input">Escribe un mensaje</label>
        <input
            id="message-input"
            name="message"
            autocomplete="off"
            maxlength="1000"
            placeholder="Enviar mensaje a #general"
            required
        />
        <button class="send-button" type="submit" aria-label="Enviar mensaje" title="Enviar">
            <span class="svg-icon icon-send" aria-hidden="true"></span>
        </button>
    </form>
    <p class="prototype-hint" id="prototype-hint">
        Canal de muestra. El historial de este canal solo es visible para ti.
    </p>
</main>
