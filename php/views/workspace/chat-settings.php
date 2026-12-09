<?php
if (!isset($account)) {
    http_response_code(404);
    exit();
}
?>
<dialog class="chat-settings-dialog" id="chat-settings-dialog" aria-labelledby="chat-settings-title">
    <header class="chat-settings-header">
        <span class="chat-settings-avatar" aria-hidden="true">
            <span class="svg-icon icon-messages"></span>
        </span>
        <div class="chat-settings-heading">
            <h2 id="chat-settings-title">Ajustes del chat</h2>
            <p>
                Conversación con
                <strong id="chat-settings-contact"></strong>
            </p>
        </div>
        <button
            class="dialog-close"
            type="button"
            id="chat-settings-close"
            aria-label="Cerrar ajustes del chat"
            autofocus
        >
            <span class="svg-icon icon-close" aria-hidden="true"></span>
        </button>
    </header>
    <div class="chat-settings-content">
        <fieldset class="chat-setting-section">
            <legend>Fondo de la conversación</legend>
            <div class="dm-wallpaper-controls">
                <label for="dm-wallpaper-file">Imagen o GIF</label>
                <input
                    type="file"
                    id="dm-wallpaper-file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                />
                <button class="dm-reset" id="dm-wallpaper-remove" type="button" hidden>Quitar imagen</button>
                <span id="dm-wallpaper-status" role="status"></span>
            </div>
            <div class="dm-background-controls">
                <label class="dm-color-field">
                    Color de fondo
                    <input type="color" data-dm-field="background" />
                </label>
                <button class="dm-reset" type="button" data-dm-reset="background">Usar el tema</button>
            </div>
        </fieldset>
        <fieldset class="chat-setting-section">
            <legend>Estilo de los mensajes</legend>
            <div class="chat-choice-grid chat-style-choices" role="group" aria-label="Estilo del bocadillo">
                <?php foreach (['classic' => 'Clásico', 'bubbles' => 'Tarjeta', 'compact' => 'Burbuja'] as $style => $label): ?>
                    <label class="chat-choice">
                        <input type="radio" name="dm-chat-style" data-dm-field="style" value="<?= $style ?>" />
                        <span class="chat-style-preview" data-style-preview="<?= $style ?>" aria-hidden="true">
                            <i></i>
                            <i></i>
                        </span>
                        <strong><?= $label ?></strong>
                    </label>
                <?php endforeach; ?>
            </div>
            <label class="dm-avatar-option">
                <input class="cb-switch" type="checkbox" role="switch" data-dm-field="showAvatars" />
                Mostrar avatares
            </label>
            <small class="dm-avatar-note" hidden>El estilo Burbuja siempre oculta los avatares.</small>
        </fieldset>
        <?php foreach (['own' => 'Mis mensajes', 'peer' => 'Mensajes de la otra persona'] as $side => $heading): ?>
            <fieldset class="chat-setting-section" data-dm-side="<?= $side ?>">
                <legend><?= $heading ?></legend>
                <div class="dm-color-fields">
                    <?php foreach (['name' => 'Color del nombre', 'text' => 'Texto y hora', 'fill' => 'Fondo del bocadillo', 'outline' => 'Color del borde'] as $field => $label): ?>
                        <label class="dm-color-field">
                            <?= $label ?>
                            <input type="color" data-dm-field="<?= $field ?>" />
                        </label>
                    <?php endforeach; ?>
                </div>
                <div class="dm-border-choices" role="group" aria-label="Tipo de borde">
                    <?php foreach (['auto' => 'Del estilo', 'none' => 'Sin borde', 'solid' => 'Continuo', 'dashed' => 'Discontinuo'] as $value => $label): ?>
                        <label>
                            <input type="radio" name="dm-border-<?= $side ?>" data-dm-field="border" value="<?= $value ?>" />
                            <span class="dm-border-mark" data-border-mark="<?= $value ?>" aria-hidden="true"></span>
                            <?= $label ?>
                        </label>
                    <?php endforeach; ?>
                </div>
                <div class="dm-bubble-preview" aria-label="Vista previa">
                    <div class="dm-message-group" data-side="<?= $side ?>">
                        <article class="message">
                            <div class="user-avatar message-avatar" aria-hidden="true"></div>
                            <div class="message-body">
                                <div class="message-meta">
                                    <strong></strong>
                                    <time datetime="12:30">12:30</time>
                                </div>
                                <p><?= $side === 'own' ? 'Así se ven mis mensajes.' : 'Así se ven los mensajes que recibo.' ?></p>
                            </div>
                        </article>
                    </div>
                </div>
                <button class="dm-reset" type="button" data-dm-reset="<?= $side ?>">
                    Restablecer estos bocadillos
                </button>
            </fieldset>
        <?php endforeach; ?>
        <fieldset class="chat-setting-section">
            <legend>Tamaño del texto</legend>
            <div class="chat-choice-grid chat-size-choices">
                <?php foreach (['small' => ['Pequeño', 12], 'normal' => ['Normal', 14], 'large' => ['Grande', 16], 'xlarge' => ['Muy grande', 18]] as $value => [$label, $size]): ?>
                    <label class="chat-choice">
                        <input type="radio" name="dm-chat-font-size" value="<?= $value ?>" <?= $value === 'normal' ? 'checked' : '' ?> />
                        <span class="chat-size-sample" style="--sample-size: <?= $size ?>px" aria-hidden="true">
                            Hola
                        </span>
                        <strong><?= $label ?></strong>
                        <small><?= $size ?> px</small>
                    </label>
                <?php endforeach; ?>
            </div>
        </fieldset>
        <fieldset class="chat-setting-section">
            <legend>Tipografía</legend>
            <div class="chat-choice-grid chat-font-choices">
                <label class="chat-choice is-selected">
                    <input type="radio" name="dm-chat-font-family" value="system" checked />
                    <span class="chat-font-sample" style="font-family:system-ui,sans-serif">Ag</span>
                    <strong>Sistema</strong>
                </label>
                <label class="chat-choice">
                    <input type="radio" name="dm-chat-font-family" value="arial" />
                    <span class="chat-font-sample" style="font-family:Arial,sans-serif">Ag</span>
                    <strong>Arial</strong>
                </label>
                <label class="chat-choice">
                    <input type="radio" name="dm-chat-font-family" value="verdana" />
                    <span class="chat-font-sample" style="font-family:Verdana,sans-serif">Ag</span>
                    <strong>Verdana</strong>
                </label>
                <label class="chat-choice">
                    <input type="radio" name="dm-chat-font-family" value="trebuchet" />
                    <span class="chat-font-sample" style="font-family:'Trebuchet MS',sans-serif">Ag</span>
                    <strong>Trebuchet</strong>
                </label>
                <label class="chat-choice">
                    <input type="radio" name="dm-chat-font-family" value="georgia" />
                    <span class="chat-font-sample" style="font-family:Georgia,serif">Ag</span>
                    <strong>Georgia</strong>
                </label>
            </div>
        </fieldset>
        <p class="settings-note">Los cambios se guardan automáticamente solo para esta conversación.</p>
    </div>
</dialog>
