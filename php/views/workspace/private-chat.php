<?php
if (!isset($account)) {
    http_response_code(404);
    exit();
}
?>
<main class="chat-main dm-main" id="dm-chat" hidden>
    <div class="dm-top-shell">
        <section class="dm-profile-overview" aria-label="Información del contacto">
            <div class="dm-overview-person">
                <img
                    class="dm-overview-avatar"
                    id="dm-overview-avatar"
                    src="../Media/IMG/default-avatar.png"
                    alt=""
                />
                <div class="dm-overview-nameblock">
                    <h1 id="dm-overview-name"></h1>
                    <p>
                        <i class="presence-dot"></i>
                        <span id="dm-overview-status"></span>
                    </p>
                </div>
            </div>
            <section class="dm-overview-card dm-about-card">
                <h2>Sobre mí</h2>
                <p id="dm-overview-description"></p>
            </section>
            <section class="dm-overview-card dm-activity-card">
                <h2>Actividad reciente</h2>
                <ul id="dm-activity-list"></ul>
            </section>
            <div class="dm-chat-tools" aria-label="Herramientas de conversación">
                <button
                    class="icon-button"
                    type="button"
                    id="dm-search-toggle"
                    aria-controls="dm-search-popover"
                    aria-expanded="false"
                    aria-label="Buscar en conversación"
                    title="Buscar"
                >
                    <span class="svg-icon icon-search" aria-hidden="true"></span>
                </button>
                <button
                    class="icon-button"
                    type="button"
                    id="dm-call-button"
                    data-toast="Las llamadas estarán disponibles más adelante"
                    aria-label="Llamar"
                    title="Llamar"
                >
                    <span class="svg-icon icon-phone" aria-hidden="true"></span>
                </button>
                <button
                    class="icon-button dm-tools-profile"
                    type="button"
                    data-open-contact-profile
                    aria-haspopup="dialog"
                    aria-label="Ver perfil completo"
                    title="Ver perfil completo"
                >
                    <span class="svg-icon icon-user" aria-hidden="true"></span>
                </button>
                <button
                    class="icon-button"
                    type="button"
                    id="dm-chat-settings-open"
                    aria-label="Ajustes de este chat"
                    title="Ajustes de este chat"
                >
                    <span class="svg-icon icon-settings" aria-hidden="true"></span>
                </button>
            </div>
            <button type="button" class="dm-full-profile" id="dm-full-profile" data-open-contact-profile aria-haspopup="dialog">Ver perfil completo</button>
        </section>
    </div>
    <section class="message-scroll dm-message-scroll" id="dm-message-scroll" aria-label="Mensajes privados">
        <div class="message-list" id="dm-message-list"></div>
    </section>
    <form class="message-composer" id="dm-message-form">
        <button
            class="icon-button attach-button"
            type="button"
            data-toast="Los archivos adjuntos estarán disponibles más adelante"
            aria-label="Adjuntar archivo"
        >
            <span class="svg-icon icon-plus" aria-hidden="true"></span>
        </button>
        <label class="visually-hidden" for="dm-message-input">Escribe un mensaje privado</label>
        <input
            id="dm-message-input"
            name="message"
            autocomplete="off"
            maxlength="1000"
            placeholder="Escribe un mensaje"
            required
        />
        <button class="send-button" type="submit" aria-label="Enviar mensaje" title="Enviar">
            <span class="svg-icon icon-send" aria-hidden="true"></span>
        </button>
    </form>
</main>
