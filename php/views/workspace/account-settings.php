<?php
if (!isset($account)) {
    http_response_code(404);
    exit();
}

$about = is_string($account['about'] ?? null) ? $account['about'] : '';
$activities = is_array($account['recent_activities'] ?? null)
    ? array_slice(array_filter($account['recent_activities'], 'is_string'), 0, 3)
    : [];
?>
<dialog class="account-dialog" id="account-settings-dialog" aria-labelledby="account-settings-title">
    <button
        class="dialog-close settings-window-close"
        type="button"
        data-settings-close
        aria-label="Cerrar ajustes"
    >
        <span class="svg-icon icon-close" aria-hidden="true"></span>
    </button>
    <span class="visually-hidden" id="account-settings-title">Ajustes de perfil</span>
    <header class="settings-profile-header">
        <div class="settings-profile-avatar"><img data-current-profile-photo src="<?= h($profileAvatarSrc) ?>" alt="" /></div>
        <div class="settings-profile-info">
            <h2 data-current-username><?= $username ?></h2>
            <p>Tu perfil público</p>
        </div>
    </header>
    <aside class="account-settings-nav" aria-label="Secciones de ajustes">
        <button class="settings-nav-button active" type="button" data-settings-tab="account">
            <span class="svg-icon icon-user" aria-hidden="true"></span>
            Mi perfil
        </button>
        <button class="settings-nav-button" type="button" data-settings-tab="security">
            <span class="svg-icon icon-shield" aria-hidden="true"></span>
            Seguridad
        </button>
        <button class="settings-nav-button" type="button" data-settings-tab="personalization">
            <span class="svg-icon icon-palette" aria-hidden="true"></span>
            Apariencia
        </button>
        <button class="settings-nav-button" type="button" data-settings-tab="layout">
            <span class="svg-icon icon-panel" aria-hidden="true"></span>
            Distribución
        </button>
        <form action="auth.php" method="post" class="settings-logout-form">
            <input type="hidden" name="csrf" value="<?= $csrf ?>" />
            <input type="hidden" name="action" value="logout" />
            <button class="settings-logout-button" type="submit">
                <span>Cerrar sesión</span>
                <span class="svg-icon icon-logout" aria-hidden="true"></span>
            </button>
        </form>
    </aside>
    <div class="account-settings-content">
        <section class="settings-panel active" id="account" data-settings-panel="account">
            <p class="dialog-eyebrow">Tu espacio en Corebite</p>
            <h2>Mi perfil</h2>
            <div class="account-data-box">
                <button
                    class="account-data-toggle"
                    id="account-data-toggle"
                    type="button"
                    aria-expanded="false"
                    aria-controls="account-data-details"
                >
                    <span class="svg-icon icon-eye" aria-hidden="true"></span>
                    <span class="account-data-toggle-label">Mostrar datos de la cuenta</span>
                </button>
                <dl class="account-data-details" id="account-data-details" hidden>
                    <div>
                        <dt>Mi código de amistad</dt>
                        <dd>#<?= h($account['friend_code']) ?></dd>
                    </div>
                    <div>
                        <dt>Correo electrónico</dt>
                        <dd><?= h((string)($account['email'] ?? '')) ?></dd>
                    </div>
                    <div>
                        <dt>Teléfono</dt>
                        <dd><?= h((string)($account['phone'] ?? '')) ?: 'No indicado' ?></dd>
                    </div>
                    <div>
                        <dt>Fecha de nacimiento</dt>
                        <dd><?= !empty($account['birthdate']) ? h(date('d/m/Y', strtotime((string)$account['birthdate']))) : 'No indicada' ?></dd>
                    </div>
                    <div>
                        <dt>Miembro desde</dt>
                        <dd><?= !empty($account['created_at']) ? h(date('F Y', strtotime((string)$account['created_at']))) : '—' ?></dd>
                    </div>
                </dl>
            </div>
            <p class="profile-public-note">
                El nombre, la imagen, «Sobre mí» y las notas aparecerán en tu ficha pública para los demás
                miembros.
            </p>
            <form
                class="profile-edit-form"
                id="profile-form"
                action="profile-update.php"
                method="post"
                enctype="multipart/form-data"
            >
                <input type="hidden" name="csrf" value="<?= $csrf ?>" />
                <fieldset class="profile-edit-group">
                    <legend>Datos públicos</legend>
                    <label for="profile-username">Nombre de usuario</label>
                    <input
                        id="profile-username"
                        name="username"
                        type="text"
                        value="<?= $username ?>"
                        minlength="4"
                        maxlength="32"
                        autocomplete="nickname"
                        required
                    />
                    <label for="profile-avatar">Imagen de perfil</label>
                    <div class="profile-avatar-field">
                        <img
                            id="profile-avatar-preview"
                            data-saved-src="<?= h($profileAvatarSrc) ?>"
                            src="<?= h($profileAvatarSrc) ?>"
                            alt="Vista previa de la imagen de perfil"
                        />
                        <label class="profile-file-button" for="profile-avatar">Elegir imagen</label>
                        <input
                            id="profile-avatar"
                            name="avatar"
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                        />
                        <small>PNG, JPG o WebP · máximo 5 MB</small>
                    </div>
                    <label for="profile-about">Sobre mí</label>
                    <textarea
                        id="profile-about"
                        name="about"
                        rows="3"
                        maxlength="300"
                        placeholder="Cuéntales algo sobre ti (máximo 300 caracteres)"
                    ><?= h($about) ?></textarea>
                    <label for="profile-activities">Notas de actividad reciente</label>
                    <textarea
                        id="profile-activities"
                        name="activities"
                        rows="3"
                        maxlength="273"
                        placeholder="Añade hasta tres notas, una por línea"
                    ><?= h(implode("\n", $activities)) ?></textarea>
                    <small class="profile-field-hint">
                        Hasta 3 notas, con un máximo de 90 caracteres cada una.
                    </small>
                </fieldset>
                <button class="profile-save-button" type="submit">Guardar perfil</button>
                <p class="profile-save-status" id="profile-save-status" role="status" aria-live="polite"></p>
            </form>
        </section>
        <section class="settings-panel" data-settings-panel="personalization" hidden>
            <p class="dialog-eyebrow">Tu espacio, a tu manera</p>
            <h2>Apariencia</h2>
            <h3 class="settings-section-heading">Colores</h3>
            <fieldset class="theme-card-grid" aria-label="Paleta de color">
                <legend class="visually-hidden">Selecciona un estilo de color</legend>
                <label class="theme-card is-selected" data-theme-card>
                    <input type="radio" name="theme-choice" value="discord" checked />
                    <span
                        class="theme-preview"
                        style="--preview-bg:#10141c;--preview-panel:#191b27;--preview-accent:#7966ac;--preview-text:#f7f4fc"
                        aria-hidden="true"
                    >
                        <i></i>
                        <i></i>
                        <b></b>
                    </span>
                    <strong>Corebite oscuro</strong>
                    <small>La paleta original</small>
                </label>
                <label class="theme-card" data-theme-card>
                    <input type="radio" name="theme-choice" value="midnight" />
                    <span
                        class="theme-preview"
                        style="--preview-bg:#17212d;--preview-panel:#111b27;--preview-accent:#4c9aff;--preview-text:#e8f1fb"
                        aria-hidden="true"
                    >
                        <i></i>
                        <i></i>
                        <b></b>
                    </span>
                    <strong>Medianoche azul</strong>
                    <small>Azul profundo</small>
                </label>
                <label class="theme-card" data-theme-card>
                    <input type="radio" name="theme-choice" value="light" />
                    <span
                        class="theme-preview"
                        style="--preview-bg:#f2f3f5;--preview-panel:#e5e7eb;--preview-accent:#5865f2;--preview-text:#25272c"
                        aria-hidden="true"
                    >
                        <i></i>
                        <i></i>
                        <b></b>
                    </span>
                    <strong>Claro</strong>
                    <small>Superficies luminosas</small>
                </label>
                <div class="theme-card theme-card-custom" data-theme-card>
                    <label class="theme-card-custom-title">
                        <input type="radio" name="theme-choice" value="custom" />
                        <span
                            class="theme-preview"
                            data-theme-preview="custom"
                            style="--preview-bg:#10141c;--preview-panel:#191b27;--preview-accent:#ac9bdb;--preview-text:#f7f4fc"
                            aria-hidden="true"
                        >
                            <i></i>
                            <i></i>
                            <b></b>
                        </span>
                        <span>
                            <strong>Personalizado</strong>
                            <small>Elige tus propios colores</small>
                        </span>
                    </label>
                    <div class="theme-color-grid">
                        <label for="theme-color-background">
                            <span>Fondo</span>
                            <input
                                id="theme-color-background"
                                type="color"
                                data-theme-color="background"
                                value="#10141c"
                            />
                        </label>
                        <label for="theme-color-surface">
                            <span>Paneles</span>
                            <input
                                id="theme-color-surface"
                                type="color"
                                data-theme-color="surface"
                                value="#191b27"
                            />
                        </label>
                        <label for="theme-color-accent">
                            <span>Acento</span>
                            <input
                                id="theme-color-accent"
                                type="color"
                                data-theme-color="accent"
                                value="#ac9bdb"
                            />
                        </label>
                        <label for="theme-color-text">
                            <span>Texto</span>
                            <input
                                id="theme-color-text"
                                type="color"
                                data-theme-color="text"
                                value="#f7f4fc"
                            />
                        </label>
                    </div>
                </div>
            </fieldset>
            <?php foreach (require dirname(__DIR__, 2) . '/theme-palettes.php' as $family => $palettes): ?>
                <fieldset class="theme-card-grid palette-family">
                    <legend><?= h($family) ?></legend>
                    <?php foreach ($palettes as $id => [$name, $bg, $panel, $accent, $ink]): ?>
                        <label class="theme-card" data-theme-card>
                            <input type="radio" name="theme-choice" value="<?= h($id) ?>" />
                            <span
                                class="theme-preview"
                                data-preset-preview
                                style="--preview-bg:<?= h($bg) ?>;--preview-panel:<?= h($panel) ?>;--preview-accent:<?= h($accent) ?>;--preview-text:<?= h($ink) ?>"
                                aria-hidden="true"
                            >
                                <i></i>
                                <i></i>
                                <b></b>
                            </span>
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
                <legend>
                    <span class="svg-icon icon-panel" aria-hidden="true"></span>
                    Posición del menú de canales
                </legend>
                <div class="layout-choice-grid">
                    <label class="layout-choice is-selected" data-layout-card>
                        <input type="radio" name="channel-position" value="left" checked />
                        <svg class="layout-mini" viewBox="0 0 100 50" aria-hidden="true" focusable="false">
                            <rect class="mini-shell" x="2" y="2" width="96" height="46" rx="4" />
                            <rect class="mini-servers" x="5" y="5" width="9" height="40" rx="2" />
                            <rect
                                class="mini-channels is-target"
                                x="17"
                                y="5"
                                width="20"
                                height="40"
                                rx="2"
                            />
                            <rect class="mini-chat" x="40" y="5" width="55" height="40" rx="2" />
                            <path class="mini-lines" d="M45 14h30M45 20h42M45 27h35M45 34h25" />
                        </svg>
                        <span>
                            <strong>Izquierda</strong>
                            <small>Junto a la barra de servidores</small>
                        </span>
                    </label>
                    <label class="layout-choice" data-layout-card>
                        <input type="radio" name="channel-position" value="right" />
                        <svg class="layout-mini" viewBox="0 0 100 50" aria-hidden="true" focusable="false">
                            <rect class="mini-shell" x="2" y="2" width="96" height="46" rx="4" />
                            <rect class="mini-servers" x="5" y="5" width="9" height="40" rx="2" />
                            <rect class="mini-chat" x="17" y="5" width="55" height="40" rx="2" />
                            <rect
                                class="mini-channels is-target"
                                x="75"
                                y="5"
                                width="20"
                                height="40"
                                rx="2"
                            />
                            <path class="mini-lines" d="M22 14h30M22 20h42M22 27h35M22 34h25" />
                        </svg>
                        <span>
                            <strong>Derecha</strong>
                            <small>Al otro lado del chat</small>
                        </span>
                    </label>
                </div>
            </fieldset>
            <fieldset class="settings-choice-group" aria-label="Posición de la barra de servidores">
                <legend>
                    <span class="svg-icon icon-server" aria-hidden="true"></span>
                    Posición de la barra de servidores
                </legend>
                <div class="layout-choice-grid">
                    <label class="layout-choice is-selected" data-layout-card>
                        <input type="radio" name="server-position" value="left" checked />
                        <svg class="layout-mini" viewBox="0 0 100 50" aria-hidden="true" focusable="false">
                            <rect class="mini-shell" x="2" y="2" width="96" height="46" rx="4" />
                            <rect class="mini-servers is-target" x="5" y="5" width="9" height="40" rx="2" />
                            <rect class="mini-channels" x="17" y="5" width="20" height="40" rx="2" />
                            <rect class="mini-chat" x="40" y="5" width="55" height="40" rx="2" />
                            <path class="mini-lines" d="M45 14h30M45 20h42M45 27h35M45 34h25" />
                        </svg>
                        <span>
                            <strong>Izquierda</strong>
                            <small>Al inicio de las barras</small>
                        </span>
                    </label>
                    <label class="layout-choice" data-layout-card>
                        <input type="radio" name="server-position" value="right" />
                        <svg class="layout-mini" viewBox="0 0 100 50" aria-hidden="true" focusable="false">
                            <rect class="mini-shell" x="2" y="2" width="96" height="46" rx="4" />
                            <rect class="mini-channels" x="5" y="5" width="20" height="40" rx="2" />
                            <rect class="mini-chat" x="28" y="5" width="55" height="40" rx="2" />
                            <rect class="mini-servers is-target" x="86" y="5" width="9" height="40" rx="2" />
                            <path class="mini-lines" d="M33 14h30M33 20h42M33 27h35M33 34h25" />
                        </svg>
                        <span>
                            <strong>Derecha</strong>
                            <small>Al final de las barras</small>
                        </span>
                    </label>
                </div>
            </fieldset>
            <label class="check-setting">
                <input class="cb-switch" type="checkbox" role="switch" id="show-members" checked />
                <span class="svg-icon icon-users" aria-hidden="true"></span>
                Mostrar lista de miembros
            </label>
            <h3 class="settings-section-heading">Vista de la tarjeta en chats privados</h3>
            <fieldset
                class="settings-choice-group dm-card-size-group"
                aria-label="Vista de la tarjeta del usuario en chats privados"
            >
                <legend class="visually-hidden">Elige la vista de la tarjeta del contacto</legend>
                <div class="layout-choice-grid">
                    <label class="layout-choice is-selected" data-dm-card-choice>
                        <input type="radio" name="dm-card-size" value="standard" checked />
                        <svg class="layout-mini" viewBox="0 0 100 50" aria-hidden="true" focusable="false">
                            <rect class="mini-shell" x="2" y="2" width="96" height="46" rx="4" />
                            <rect class="mini-channels is-target" x="5" y="5" width="90" height="18" rx="2" />
                            <rect class="mini-chat" x="5" y="26" width="90" height="19" rx="2" />
                            <path class="mini-lines" d="M11 32h45M11 38h61" />
                        </svg>
                        <span>
                            <strong>Estándar</strong>
                            <small>Ficha completa sobre el chat</small>
                        </span>
                    </label>
                    <label class="layout-choice" data-dm-card-choice>
                        <input type="radio" name="dm-card-size" value="compact" />
                        <svg class="layout-mini" viewBox="0 0 100 50" aria-hidden="true" focusable="false">
                            <rect class="mini-shell" x="2" y="2" width="96" height="46" rx="4" />
                            <rect class="mini-channels is-target" x="5" y="5" width="90" height="7" rx="2" />
                            <rect class="mini-chat" x="5" y="15" width="90" height="30" rx="2" />
                            <path class="mini-lines" d="M11 21h45M11 28h65M11 35h53M11 41h36" />
                        </svg>
                        <span>
                            <strong>Reducido</strong>
                            <small>Perfil y controles en una fila</small>
                        </span>
                    </label>
                    <label class="layout-choice" data-dm-card-choice>
                        <input type="radio" name="dm-card-size" value="sidebar" />
                        <svg class="layout-mini" viewBox="0 0 100 50" aria-hidden="true" focusable="false">
                            <rect class="mini-shell" x="2" y="2" width="96" height="46" rx="4" />
                            <rect class="mini-channels is-target" x="68" y="5" width="27" height="40" rx="2" />
                            <rect class="mini-chat" x="5" y="5" width="60" height="40" rx="2" />
                            <path class="mini-lines" d="M11 14h33M11 21h44M11 28h38M11 35h26" />
                        </svg>
                        <span><strong>Lateral</strong><small>Perfil a la derecha del chat</small></span>
                    </label>
                </div>
            </fieldset>
        </section>
        <section class="settings-panel" data-settings-panel="security" hidden>
            <p class="dialog-eyebrow">Protección de tu perfil</p>
            <h2>Seguridad</h2>
            <div class="account-detail">
                <span>Contraseña</span>
                <strong>••••••••••</strong>
            </div>
            <p class="settings-note">
                El cambio de contraseña y la verificación en dos pasos se añadirán cuando completemos las
                funciones de cuenta.
            </p>
        </section>
    </div>
</dialog>
