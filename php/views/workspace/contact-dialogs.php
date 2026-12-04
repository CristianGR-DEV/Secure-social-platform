<?php
if (!isset($account)) {
    http_response_code(404);
    exit();
}
?>
<div
    class="dm-search-popover"
    id="dm-search-popover"
    role="search"
    aria-label="Buscar en esta conversación"
    hidden
>
    <label class="visually-hidden" for="dm-message-search">Buscar mensajes de esta conversación</label>
    <span class="svg-icon icon-search" aria-hidden="true"></span>
    <input id="dm-message-search" type="search" placeholder="Buscar en la conversación" autocomplete="off" />
</div>

<dialog id="friend-invite-dialog" aria-labelledby="invite-title">
    <form id="friend-invite-form">
        <h2 id="invite-title">Enviar solicitud de amistad</h2>
        <p>
            Introduce el código de seis dígitos que te haya compartido
            <strong id="invite-name"></strong>
            .
        </p>
        <label for="invite-code">Código de amistad</label>
        <input
            id="invite-code"
            type="text"
            inputmode="numeric"
            pattern="[0-9]{6}"
            maxlength="6"
            required
            autocomplete="off"
            placeholder="000000"
        />
        <p id="invite-error" role="status"></p>
        <div class="invite-actions">
            <button type="button" id="invite-cancel">Cancelar</button>
            <button type="submit">Enviar solicitud</button>
        </div>
    </form>
</dialog>
<dialog class="public-profile-dialog" id="public-profile-dialog" aria-labelledby="public-profile-name">
    <button class="dialog-close" type="button" id="public-profile-close" aria-label="Cerrar perfil">
        <span class="svg-icon icon-close" aria-hidden="true"></span>
    </button>
    <div class="public-profile-identity">
        <img id="public-profile-avatar" src="../Media/IMG/default-avatar.png" alt="" />
        <div>
            <h2 id="public-profile-name"></h2>
            <p id="public-profile-member-since">Miembro de Corebite</p>
        </div>
    </div>
    <section class="public-profile-section">
        <h3>Sobre mí</h3>
        <p id="public-profile-about"></p>
    </section>
    <section class="public-profile-section">
        <h3>Actividad reciente</h3>
        <ul id="public-profile-activities"></ul>
    </section>
</dialog>
