import { initFriendsDirectory } from './friends-directory.js';
import { initChatWallpaper } from './chat-wallpaper.js';
import { fillMessageAvatar, makeMessageRow, startMessageDay } from './chat-messages.js?v=copy2';
import { bindMessageForm, chatRequest } from './chat-history.js';

/* -------------------- Paneles y controles -------------------- */

const shell = document.querySelector('#app-shell');
const dialog = document.querySelector('#account-settings-dialog');
const chatDialog = document.querySelector('#chat-settings-dialog');
const toast = document.querySelector('#toast');
const themeChoices = [...document.querySelectorAll('input[name="theme-choice"]')];
const presetColors = new Map();
for (const input of themeChoices) {
    const preview = input.parentElement.querySelector('[data-preset-preview]');
    if (preview) {
        presetColors.set(input.value, {
            background: preview.style.getPropertyValue('--preview-bg'),
            surface: preview.style.getPropertyValue('--preview-panel'),
            accent: preview.style.getPropertyValue('--preview-accent'),
            text: preview.style.getPropertyValue('--preview-text')
        });
    }
}
const themeColorInputs = Object.fromEntries(
    [...document.querySelectorAll('[data-theme-color]')].map((input) => [input.dataset.themeColor, input])
);
const customThemePreview = document.querySelector('[data-theme-preview="custom"]');
const channelChoices = [...document.querySelectorAll('input[name="channel-position"]')];
const serverChoices = [...document.querySelectorAll('input[name="server-position"]')];
const dmCardSizeChoices = [...document.querySelectorAll('input[name="dm-card-size"]')];
const memberSelect = document.querySelector('#show-members');
const profileForm = document.querySelector('#profile-form');
const profileSaveStatus = document.querySelector('#profile-save-status');
const profileAvatarInput = document.querySelector('#profile-avatar');
const profileAvatarPreview = document.querySelector('#profile-avatar-preview');
const accountDataToggle = document.querySelector('#account-data-toggle');
const accountDataDetails = document.querySelector('#account-data-details');
const userStatusTrigger = document.querySelector('#user-status-trigger');
const userStatusMenu = document.querySelector('#user-status-menu');
const presenceOptions = [...document.querySelectorAll('[data-presence-option]')];
const publicProfileDialog = document.querySelector('#public-profile-dialog');
const dmChatFontSizeChoices = [...document.querySelectorAll('input[name="dm-chat-font-size"]')];
const dmChatFontFamilyChoices = [...document.querySelectorAll('input[name="dm-chat-font-family"]')];
const bubbleEditors = [...chatDialog.querySelectorAll('[data-dm-side]')];
const dmChatSettingsContact = document.querySelector('#chat-settings-contact');
const membersToggle = document.querySelector('#members-toggle');
const channelsToggle = document.querySelector('#channels-toggle');
const dmNavigation = document.querySelector('#dm-navigation');
const serverNavigation = document.querySelector('#server-navigation');
const serverChat = document.querySelector('#server-chat');
const dmChat = document.querySelector('#dm-chat');
const serverMembers = document.querySelector('#server-members');
const dmViewToggle = document.querySelector('#dm-view-toggle');
const dmSearchToggle = document.querySelector('#dm-search-toggle');
const dmSearchPopover = document.querySelector('#dm-search-popover');
const dmMessageSearch = document.querySelector('#dm-message-search');
const dmTools = dmSearchToggle.parentElement;
const dmProfile = dmTools.parentElement;
const dmSearchHost = dmSearchPopover.parentElement;
/* -------------------- Preferencias guardadas -------------------- */

const storageKey = 'corebite.appearance.v1';
const legacyDmKey = 'corebite.dm-chat-settings.v1';
const dmChatStorageKey = legacyDmKey + '.' + document.querySelector('#dm-list').dataset.accountId;
let activeContactId = null;
const dmContacts = new Map();
const dmList = document.querySelector('#dm-list');
let dmChatSettings = {};
try {
    const savedChats = JSON.parse(
        localStorage.getItem(dmChatStorageKey) ?? localStorage.getItem(legacyDmKey) ?? '{}'
    );
    if (savedChats && typeof savedChats === 'object' && !Array.isArray(savedChats))
        dmChatSettings = savedChats;
} catch {
    /* Los ajustes de chat vuelven a sus valores iniciales. */
}
let toastTimer;
const loadWallpaper = initChatWallpaper(dmChat, dmList.dataset.accountId, () => activeContactId);

/* -------------------- Tema y distribución general -------------------- */

const defaultThemeColors = { background: '#10141c', surface: '#191b27', accent: '#ac9bdb', text: '#f7f4fc' };
let preferences = {
    theme: 'discord',
    channelPosition: 'left',
    serverPosition: 'left',
    showMembers: true,
    dmCardSize: 'standard',
    colors: { ...defaultThemeColors }
};
try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    if (themeChoices.some((input) => input.value === saved.theme)) preferences.theme = saved.theme;
    if (['left', 'right'].includes(saved.channelPosition))
        preferences.channelPosition = saved.channelPosition;
    if (['left', 'right'].includes(saved.serverPosition)) preferences.serverPosition = saved.serverPosition;
    if (typeof saved.showMembers === 'boolean') preferences.showMembers = saved.showMembers;
    if (['standard', 'compact', 'sidebar'].includes(saved.dmCardSize)) preferences.dmCardSize = saved.dmCardSize;
    if (saved.colors && typeof saved.colors === 'object') {
        Object.keys(defaultThemeColors).forEach((key) => {
            if (typeof saved.colors[key] === 'string' && /^#[0-9a-f]{6}$/i.test(saved.colors[key]))
                preferences.colors[key] = saved.colors[key];
        });
    }
} catch {
    /* Usa los valores iniciales cuando el almacenamiento del navegador no esté disponible. */
}

const compactProfileViewport = window.matchMedia('(max-width: 1000px)');

function applyDmCardLayout() {
    const selectedSize = preferences.dmCardSize;
    const visibleSize = selectedSize === 'sidebar' && compactProfileViewport.matches ? 'compact' : selectedSize;
    if (visibleSize === 'sidebar' && dmTools.parentElement !== dmChat) {
        dmChat.insertBefore(dmTools, document.querySelector('#dm-message-scroll'));
        dmSearchToggle.after(dmSearchPopover);
    } else if (visibleSize !== 'sidebar' && dmTools.parentElement === dmChat) {
        dmProfile.insertBefore(dmTools, document.querySelector('#dm-full-profile'));
        dmSearchHost.append(dmSearchPopover);
    }
    shell.dataset.dmCardSize = visibleSize;
}

compactProfileViewport.addEventListener('change', applyDmCardLayout);

function applyPreferences(save = false) {
    document.body.dataset.theme = preferences.theme;
    const customProperties = [
        '--app-bg',
        '--panel',
        '--panel-deep',
        '--raised',
        '--line',
        '--text',
        '--muted',
        '--accent',
        '--input'
    ];
    const preset = presetColors.get(preferences.theme);
    document.body.toggleAttribute('data-preset-palette', Boolean(preset));
    const colors = preset || (preferences.theme === 'custom' ? preferences.colors : null);
    if (colors) {
        const light = getLuminance(colors.background) > 0.58;
        const surfaceWeight = preset ? (light ? 92 : 84) : 78;
        document.body.style.setProperty('--app-bg', colors.background);
        document.body.style.setProperty('--panel', colors.surface);
        document.body.style.setProperty(
            '--panel-deep',
            `color-mix(in srgb, ${colors.background} 58%, ${colors.surface})`
        );
        document.body.style.setProperty(
            '--raised',
            `color-mix(in srgb, ${colors.surface} ${surfaceWeight}%, ${colors.accent})`
        );
        document.body.style.setProperty(
            '--line',
            `color-mix(in srgb, ${colors.accent} 36%, ${colors.surface})`
        );
        document.body.style.setProperty('--text', colors.text);
        document.body.style.setProperty(
            '--muted',
            `color-mix(in srgb, ${colors.text} ${preset ? 84 : 64}%, ${colors.surface})`
        );
        document.body.style.setProperty('--accent', colors.accent);
        document.body.style.setProperty(
            '--input',
            `color-mix(in srgb, ${colors.background} 58%, ${colors.surface})`
        );
        document.body.style.colorScheme = light ? 'light' : 'dark';
    } else {
        customProperties.forEach((property) => document.body.style.removeProperty(property));
        document.body.style.removeProperty('color-scheme');
    }
    shell.dataset.channelPosition = preferences.channelPosition;
    shell.dataset.serverPosition = preferences.serverPosition;
    applyDmCardLayout();
    shell.classList.toggle('members-hidden', !preferences.showMembers);
    themeChoices.forEach((input) => {
        input.checked = input.value === preferences.theme;
        input.closest('[data-theme-card]')?.classList.toggle('is-selected', input.checked);
    });
    channelChoices.forEach((input) => {
        input.checked = input.value === preferences.channelPosition;
        input.closest('[data-layout-card]')?.classList.toggle('is-selected', input.checked);
    });
    serverChoices.forEach((input) => {
        input.checked = input.value === preferences.serverPosition;
        input.closest('[data-layout-card]')?.classList.toggle('is-selected', input.checked);
    });
    dmCardSizeChoices.forEach((input) => {
        input.checked = input.value === preferences.dmCardSize;
        input.closest('[data-dm-card-choice]')?.classList.toggle('is-selected', input.checked);
    });
    Object.entries(themeColorInputs).forEach(([key, input]) => {
        input.value = preferences.colors[key];
    });
    if (customThemePreview) {
        customThemePreview.style.setProperty('--preview-bg', preferences.colors.background);
        customThemePreview.style.setProperty('--preview-panel', preferences.colors.surface);
        customThemePreview.style.setProperty('--preview-accent', preferences.colors.accent);
        customThemePreview.style.setProperty('--preview-text', preferences.colors.text);
    }
    memberSelect.checked = preferences.showMembers;
    membersToggle.setAttribute('aria-pressed', String(preferences.showMembers));
    if (save) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(preferences));
        } catch {
            showToast('No se pudieron guardar los ajustes en este navegador.');
        }
    }
}

/* -------------------- Perfil y presencia -------------------- */

function applyCurrentProfile(profile) {
    document.querySelectorAll('[data-current-username]').forEach((element) => {
        element.textContent = profile.username;
    });
    document.querySelectorAll('[data-self-avatar]').forEach((avatar) => {
        const image = avatar.querySelector('[data-avatar-image]');
        const initial = avatar.querySelector('[data-avatar-initial]');
        if (image) {
            image.src = profile.avatar;
            image.hidden = !profile.hasCustomAvatar;
        }
        if (initial) {
            initial.textContent = profile.initial;
            initial.hidden = profile.hasCustomAvatar;
        } else if (!profile.hasCustomAvatar && avatar.children.length === 0)
            avatar.textContent = profile.initial;
    });
    document.querySelectorAll('[data-current-profile-photo]').forEach((image) => {
        image.src = profile.avatar;
    });
    if (profileAvatarPreview.src.startsWith('blob:')) URL.revokeObjectURL(profileAvatarPreview.src);
    profileAvatarPreview.src = profile.avatar;
    profileAvatarPreview.dataset.savedSrc = profile.avatar;
    const ownCard = document.querySelector('[data-current-profile-card]');
    if (ownCard) {
        const card = JSON.parse(ownCard.dataset.userProfile || '{}');
        ownCard.dataset.userProfile = JSON.stringify({
            ...card,
            username: profile.username,
            initial: profile.initial,
            avatar: profile.avatar,
            hasCustomAvatar: profile.hasCustomAvatar,
            about: profile.about,
            activities: profile.activities
        });
        const name = ownCard.querySelector('[data-current-username]');
        if (name) name.textContent = profile.username;
    }
}

const presenceLabels = { online: 'En línea', away: 'Ausente', busy: 'No molestar', offline: 'Invisible' };
function paintPresence(status) {
    const label = presenceLabels[status] || presenceLabels.online;
    const statusClass = status === 'online' ? '' : status;
    document.querySelectorAll('[data-current-presence-label]').forEach((element) => {
        element.textContent = label;
    });
    document.querySelectorAll('[data-current-presence-dot]').forEach((dot) => {
        dot.classList.remove('away', 'busy', 'offline');
        if (statusClass) dot.classList.add(statusClass);
    });
    userStatusTrigger.setAttribute('aria-label', `Cambiar estado (${label})`);
    presenceOptions.forEach((option) => {
        const selected = option.dataset.presenceOption === status;
        option.classList.toggle('selected', selected);
        option.setAttribute('aria-checked', String(selected));
    });
}
function closeUserStatusMenu() {
    userStatusMenu.hidden = true;
    userStatusTrigger.setAttribute('aria-expanded', 'false');
}
async function choosePresence(status) {
    const csrf = document.querySelector('#csrf-token').value;
    presenceOptions.forEach((option) => {
        option.disabled = true;
    });
    try {
        const response = await fetch('status-update.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
                Accept: 'application/json'
            },
            body: new URLSearchParams({ csrf, status })
        });
        const result = await response.json();
        if (!response.ok || !result.ok) throw new Error(result.message || 'No se pudo actualizar el estado.');
        paintPresence(result.status);
        closeUserStatusMenu();
    } catch (error) {
        showToast(error.message || 'No se pudo actualizar el estado.');
    } finally {
        presenceOptions.forEach((option) => {
            option.disabled = false;
        });
    }
}
const mobileLayout = window.matchMedia('(max-width: 900px)');
const accountPanel = userStatusTrigger.closest('.user-panel');
const accountSidebar = accountPanel.parentElement;
const accountRail = document.querySelector('.server-rail');
const accountActions = accountPanel.querySelector('.account-actions');

function placeAccountPanel() {
    closeUserStatusMenu();
    (mobileLayout.matches ? accountRail : accountSidebar).append(accountPanel);
    (mobileLayout.matches ? userStatusMenu : accountPanel).append(accountActions);
}
placeAccountPanel();
mobileLayout.addEventListener('change', placeAccountPanel);
userStatusTrigger.addEventListener('click', () => {
    const open = userStatusMenu.hidden;
    userStatusMenu.hidden = !open;
    userStatusTrigger.setAttribute('aria-expanded', String(open));
});
presenceOptions.forEach((option) =>
    option.addEventListener('click', () => choosePresence(option.dataset.presenceOption))
);
document.addEventListener('click', (event) => {
    if (
        !userStatusMenu.hidden &&
        !userStatusMenu.contains(event.target) &&
        !userStatusTrigger.contains(event.target)
    )
        closeUserStatusMenu();
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !userStatusMenu.hidden) closeUserStatusMenu();
});

function showPublicProfile(profile) {
    document.querySelector('#public-profile-name').textContent = profile.username || 'Miembro';
    document.querySelector('#public-profile-avatar').src =
        profile.avatar || '../Media/IMG/default-avatar.png';
    document.querySelector('#public-profile-avatar').alt = profile.username
        ? `Foto de perfil de ${profile.username}`
        : '';
    document.querySelector('#public-profile-about').textContent =
        profile.about || 'Este miembro todavía no ha escrito una presentación.';
    const joined = profile.joined ? new Date(profile.joined) : null;
    document.querySelector('#public-profile-member-since').textContent =
        joined && !Number.isNaN(joined.getTime())
            ? `Miembro desde ${joined.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}`
            : 'Miembro de Corebite';
    const list = document.querySelector('#public-profile-activities');
    list.replaceChildren();
    const activities = Array.isArray(profile.activities) ? profile.activities.slice(0, 3) : [];
    if (activities.length === 0) {
        const empty = document.createElement('li');
        empty.textContent = 'Todavía no hay notas de actividad.';
        list.append(empty);
    } else
        activities.forEach((activity) => {
            const item = document.createElement('li');
            item.textContent = activity;
            list.append(item);
        });
    if (!publicProfileDialog.open) publicProfileDialog.showModal();
}

function getLuminance(hex) {
    const channels = hex
        .slice(1)
        .match(/.{2}/g)
        .map((value) => parseInt(value, 16) / 255);
    const linear = channels.map((value) =>
        value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    );
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2800);
}

/* -------------------- Apariencia de la conversación -------------------- */

const chatSizes = { small: '12px', normal: '14px', large: '16px', xlarge: '18px' };
const chatFamilies = {
    system: 'system-ui, sans-serif',
    arial: 'Arial, sans-serif',
    verdana: 'Verdana, sans-serif',
    trebuchet: '"Trebuchet MS", sans-serif',
    georgia: 'Georgia, serif'
};
const validColor = (value) => (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : null);
const validStyle = (value) => (['classic', 'bubbles', 'compact'].includes(value) ? value : 'classic');

function bubbleSettings(saved, side) {
    const bubble = saved[side];
    const legacyText =
        saved.customTextColor || saved.textColor?.toLowerCase?.() !== '#f2f3f5'
            ? validColor(saved.textColor)
            : null;
    return {
        name: validColor(bubble?.name),
        text: bubble ? validColor(bubble.text) : legacyText,
        fill: validColor(bubble?.fill),
        outline: validColor(bubble?.outline),
        border: ['solid', 'dashed', 'none'].includes(bubble?.border) ? bubble.border : 'auto'
    };
}

function getDmChatSettings() {
    const saved = dmChatSettings[activeContactId] || {};
    return {
        fontSize: Object.hasOwn(chatSizes, saved.fontSize) ? saved.fontSize : 'normal',
        fontFamily: Object.hasOwn(chatFamilies, saved.fontFamily) ? saved.fontFamily : 'system',
        showAvatars: saved.showAvatars !== false,
        style: validStyle(saved.style ?? saved.own?.style ?? saved.peer?.style),
        background: validColor(saved.background),
        own: bubbleSettings(saved, 'own'),
        peer: bubbleSettings(saved, 'peer')
    };
}

function setBubbleAppearance(group, bubble, style) {
    group.dataset.style = style;
    if (bubble.border === 'auto') delete group.dataset.border;
    else group.dataset.border = bubble.border;
    for (const key of ['name', 'text', 'fill', 'outline', 'border']) {
        const value = bubble[key];
        if (value && value !== 'auto') group.style.setProperty('--bubble-' + key, value);
        else group.style.removeProperty('--bubble-' + key);
    }
}

// Los selectores nativos necesitan un hexadecimal, incluso si el tema usa color-mix().
const colorSample = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
function colorHex(cssColor, background) {
    colorSample.fillStyle = background;
    colorSample.fillRect(0, 0, 1, 1);
    colorSample.fillStyle = cssColor;
    colorSample.fillRect(0, 0, 1, 1);
    const rgb = colorSample.getImageData(0, 0, 1, 1).data;
    return '#' + Array.from(rgb.slice(0, 3), (n) => n.toString(16).padStart(2, '0')).join('');
}

let currentDmAppearance;
function applyDmChatSettings() {
    const settings = (currentDmAppearance = getDmChatSettings());
    const avatarOption = chatDialog.querySelector('[data-dm-field="showAvatars"]');
    avatarOption.disabled = settings.style === 'compact';
    avatarOption.checked = !avatarOption.disabled && settings.showAvatars;
    chatDialog.querySelector('.dm-avatar-note').hidden = !avatarOption.disabled;
    for (const surface of [dmChat, chatDialog]) {
        surface.toggleAttribute('data-hide-avatars', !avatarOption.checked);
        surface.style.setProperty('--dm-chat-font-size', chatSizes[settings.fontSize]);
        surface.style.setProperty('--dm-chat-font-family', chatFamilies[settings.fontFamily]);
        surface.style.setProperty('--dm-background', settings.background || 'var(--app-bg)');
    }
    for (const group of dmChat.querySelectorAll('.dm-message-group')) {
        setBubbleAppearance(group, settings[group.dataset.side], settings.style);
    }
    if (!chatDialog.open) return;
    for (const [choices, selected] of [
        [chatDialog.querySelectorAll('[name="dm-chat-style"]'), settings.style],
        [dmChatFontSizeChoices, settings.fontSize],
        [dmChatFontFamilyChoices, settings.fontFamily]
    ]) {
        for (const input of choices) {
            input.checked = input.value === selected;
            input.closest('.chat-choice').classList.toggle('is-selected', input.checked);
        }
    }
    const background = getComputedStyle(dmChat).backgroundColor;
    chatDialog.querySelector('[data-dm-field="background"]').value = colorHex(background, '#ffffff');
    for (const editor of bubbleEditors) {
        const bubble = settings[editor.dataset.dmSide];
        const preview = editor.querySelector('.dm-message-group');
        const author = messageIdentity(editor.dataset.dmSide);
        preview.querySelector('.message-meta strong').textContent = author.name;
        fillMessageAvatar(preview.querySelector('.message-avatar'), author.name, author.src);
        setBubbleAppearance(preview, bubble, settings.style);
        const shellColor = getComputedStyle(
            settings.style === 'compact' ? preview.firstElementChild : preview
        );
        const colors = {
            name: getComputedStyle(preview.querySelector('.message-meta strong')).color,
            text: getComputedStyle(preview.querySelector('p')).color,
            fill: shellColor.backgroundColor,
            outline:
                bubble.outline ||
                (settings.style === 'classic' ? shellColor.borderBottomColor : shellColor.borderLeftColor)
        };
        for (const input of editor.querySelectorAll('[data-dm-field]')) {
            const key = input.dataset.dmField;
            if (input.type === 'color') input.value = bubble[key] || colorHex(colors[key], background);
            else {
                input.checked = input.value === bubble[key];
                input.closest('.chat-choice')?.classList.toggle('is-selected', input.checked);
            }
        }
    }

}

function saveDmChatSettings(settings) {
    if (!activeContactId) return;
    dmChatSettings[activeContactId] = settings;
    applyDmChatSettings();
    try {
        localStorage.setItem(dmChatStorageKey, JSON.stringify(dmChatSettings));
    } catch {
        showToast('No se pudieron guardar los ajustes de este chat en el navegador.');
    }
}

applyPreferences();
applyDmChatSettings();
/* -------------------- Ajustes de cuenta y formularios -------------------- */

function openSettings(tab) {
    if (!userStatusMenu.hidden) {
        closeUserStatusMenu();
        userStatusTrigger.focus();
    }
    document.querySelectorAll('[data-settings-panel]').forEach((panel) => {
        const active = panel.dataset.settingsPanel === tab;
        panel.hidden = !active;
        panel.classList.toggle('active', active);
    });
    document
        .querySelectorAll('[data-settings-tab]')
        .forEach((button) => button.classList.toggle('active', button.dataset.settingsTab === tab));
    if (!dialog.open) dialog.showModal();
}
document
    .querySelectorAll('.settings-trigger')
    .forEach((button) =>
        button.addEventListener('click', () =>
            openSettings(button.dataset.settingsStart || 'personalization')
        )
    );
document
    .querySelectorAll('[data-settings-tab]')
    .forEach((button) => button.addEventListener('click', () => openSettings(button.dataset.settingsTab)));
document
    .querySelectorAll('[data-settings-close]')
    .forEach((button) => button.addEventListener('click', () => dialog.close()));
accountDataToggle.addEventListener('click', () => {
    const reveal = accountDataDetails.hidden;
    accountDataDetails.hidden = !reveal;
    accountDataToggle.setAttribute('aria-expanded', String(reveal));
    accountDataToggle.querySelector('.account-data-toggle-label').textContent = reveal
        ? 'Ocultar datos de la cuenta'
        : 'Mostrar datos de la cuenta';
});
profileAvatarInput.addEventListener('change', () => {
    const file = profileAvatarInput.files?.[0];
    if (!file) return;
    if (
        (file.type && !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) ||
        file.size > 5 * 1024 * 1024
    ) {
        profileAvatarInput.value = '';
        profileAvatarPreview.src = profileAvatarPreview.dataset.savedSrc;
        profileSaveStatus.textContent = 'Elige una imagen PNG, JPG o WebP de hasta 5 MB.';
        return;
    }
    if (profileAvatarPreview.src.startsWith('blob:')) URL.revokeObjectURL(profileAvatarPreview.src);
    profileAvatarPreview.src = URL.createObjectURL(file);
    profileSaveStatus.textContent = '';
});
profileForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    profileSaveStatus.textContent = 'Guardando perfil…';
    const submit = profileForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
        const response = await fetch(profileForm.action, {
            method: 'POST',
            body: new FormData(profileForm),
            headers: { Accept: 'application/json' }
        });
        const result = await response.json();
        if (!response.ok || !result.ok) throw new Error(result.message || 'No se pudo guardar el perfil.');
        applyCurrentProfile(result.profile);
        profileSaveStatus.textContent = result.message;
        showToast(result.message);
    } catch (error) {
        profileSaveStatus.textContent = error.message || 'No se pudo guardar el perfil. Inténtalo de nuevo.';
    } finally {
        submit.disabled = false;
    }
});
document.querySelectorAll('.profile-member-button').forEach((button) =>
    button.addEventListener('click', () => {
        try {
            showPublicProfile(JSON.parse(button.dataset.userProfile || '{}'));
        } catch {
            showToast('No se pudo cargar el perfil.');
        }
    })
);
function openContactProfile() {
    const profile = dmContacts.get(activeContactId);
    if (profile) showPublicProfile(profile);
}
for (const button of dmChat.querySelectorAll('[data-open-contact-profile]')) {
    button.addEventListener('click', openContactProfile);
}
document.querySelector('#public-profile-close').addEventListener('click', () => publicProfileDialog.close());
publicProfileDialog.addEventListener('click', (event) => {
    if (event.target === publicProfileDialog) publicProfileDialog.close();
});
themeChoices.forEach((input) =>
    input.addEventListener('change', () => {
        if (!input.checked) return;
        preferences.theme = input.value;
        applyPreferences(true);
    })
);
Object.entries(themeColorInputs).forEach(([key, input]) =>
    input.addEventListener('input', () => {
        preferences.theme = 'custom';
        preferences.colors[key] = input.value;
        applyPreferences(true);
    })
);
channelChoices.forEach((input) =>
    input.addEventListener('change', () => {
        if (!input.checked) return;
        preferences.channelPosition = input.value;
        applyPreferences(true);
    })
);
serverChoices.forEach((input) =>
    input.addEventListener('change', () => {
        if (!input.checked) return;
        preferences.serverPosition = input.value;
        applyPreferences(true);
    })
);
dmCardSizeChoices.forEach((input) =>
    input.addEventListener('change', () => {
        if (!input.checked) return;
        preferences.dmCardSize = input.value;
        applyPreferences(true);
    })
);
memberSelect.addEventListener('change', () => {
    preferences.showMembers = memberSelect.checked;
    applyPreferences(true);
});
chatDialog.addEventListener('input', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const settings = getDmChatSettings();
    const side = input.closest('[data-dm-side]')?.dataset.dmSide;
    const field = input.dataset.dmField;
    if (side && field) {
        settings[side][field] = input.value;
        if (
            field === 'outline' &&
            (settings[side].border === 'none' ||
                (settings[side].border === 'auto' && settings.style === 'compact'))
        ) {
            settings[side].border = 'solid';
        }
    } else if (field === 'style') settings.style = input.value;
    else if (field === 'showAvatars') settings.showAvatars = input.checked;
    else if (field === 'background') settings.background = input.value;
    else if (input.name === 'dm-chat-font-family') settings.fontFamily = input.value;
    else if (input.name === 'dm-chat-font-size') settings.fontSize = input.value;
    else return;
    saveDmChatSettings(settings);
});
chatDialog.addEventListener('click', (event) => {
    const reset = event.target.closest('[data-dm-reset]')?.dataset.dmReset;
    if (!reset) return;
    const settings = getDmChatSettings();
    if (reset === 'background') settings.background = null;
    else settings[reset] = bubbleSettings({}, reset);
    saveDmChatSettings(settings);
});
document.querySelector('#dm-chat-settings-open').addEventListener('click', () => {
    chatDialog.showModal();
    applyDmChatSettings();
});
document.querySelector('#chat-settings-close').addEventListener('click', () => chatDialog.close());
membersToggle.addEventListener('click', () => {
    preferences.showMembers = !preferences.showMembers;
    applyPreferences(true);
});

/* -------------------- Directorio y solicitudes de amistad -------------------- */

const friendsToggle = document.querySelector('#friends-toggle');
const friendView = document.querySelector('#friends-view');
const { renderRoster, resetSearch } = initFriendsDirectory(friendView, dmContacts, openFriendChat, showToast);

function openFriendChat(id) {
    const contact = dmList.querySelector('[data-contact-id="account-' + CSS.escape(id) + '"]');
    if (contact) selectContact(contact);
}

friendsToggle.addEventListener('click', () => {
    setView('friends');
    resetSearch();
    friendView.dispatchEvent(new Event('home-open'));
});

/* -------------------- Navegación entre vistas -------------------- */

function setView(view) {
    const finding = view === 'friends';
    const isDm = finding || view === 'dm';
    friendView.hidden = !finding;
    friendsToggle.setAttribute('aria-pressed', String(finding));
    if (finding) closeDmSearch(true);
    if (!isDm) closeDmSearch(true);
    serverNavigation.hidden = isDm;
    dmNavigation.hidden = !isDm;
    serverChat.hidden = isDm;
    dmChat.hidden = finding || !isDm;
    serverMembers.hidden = isDm;
    shell.classList.toggle('dm-view', isDm);
    dmViewToggle.classList.toggle('selected', view === 'dm');
    dmViewToggle.setAttribute('aria-pressed', String(view === 'dm'));
    const isMobile = window.matchMedia('(max-width: 900px)').matches;
    shell.classList.toggle('mobile-channels-open', isMobile && !finding);
    channelsToggle.setAttribute('aria-expanded', String(isMobile));
    channelsToggle.setAttribute('aria-label', isMobile ? 'Volver al chat' : 'Abrir menú de canales');
}
dmViewToggle.addEventListener('click', () => {
    if (!dmContacts.size) {
        friendsToggle.click();
        showToast('Acepta una solicitud de amistad para iniciar un chat privado.');
        return;
    }
    if (!activeContactId) selectContact(dmList.firstElementChild);
    setView('dm');
});
document.querySelector('#dm-new').addEventListener('click', () => {
    if (dmContacts.size) document.querySelector('#dm-search').focus();
    else friendsToggle.click();
});
document
    .querySelectorAll('.server-icon')
    .forEach((button) => button.addEventListener('click', () => setView('server')));

channelsToggle.addEventListener('click', () => {
    const open = shell.classList.toggle('mobile-channels-open');
    channelsToggle.setAttribute('aria-expanded', String(open));
    channelsToggle.setAttribute('aria-label', open ? 'Volver al chat' : 'Abrir menú de canales');
});

function closeDmSearch(clear = false) {
    dmSearchPopover.hidden = true;
    dmSearchToggle.setAttribute('aria-expanded', 'false');
    if (clear) {
        dmMessageSearch.value = '';
        dmMessageSearch.dispatchEvent(new Event('input'));
    }
}
function positionDmSearchPopover() {
    if (dmSearchPopover.hidden || dmTools.contains(dmSearchPopover)) return;
    const button = dmSearchToggle.getBoundingClientRect();
    const width = dmSearchPopover.offsetWidth;
    const height = dmSearchPopover.offsetHeight;
    let left = button.left - width - 9;
    if (left < 8) left = Math.min(window.innerWidth - width - 8, button.right + 9);
    const top = Math.max(
        8,
        Math.min(button.top + (button.height - height) / 2, window.innerHeight - height - 8)
    );
    dmSearchPopover.style.left = Math.max(8, left) + 'px';
    dmSearchPopover.style.top = top + 'px';
}
dmSearchToggle.addEventListener('click', () => {
    if (!dmSearchPopover.hidden) {
        closeDmSearch(true);
        return;
    }
    dmSearchPopover.hidden = false;
    dmSearchToggle.setAttribute('aria-expanded', 'true');
    positionDmSearchPopover();
    dmMessageSearch.focus();
});
document.addEventListener('pointerdown', (event) => {
    if (
        !dmSearchPopover.hidden &&
        !dmSearchPopover.contains(event.target) &&
        !dmSearchToggle.contains(event.target)
    )
        closeDmSearch(true);
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !dmSearchPopover.hidden) {
        closeDmSearch(true);
        dmSearchToggle.focus();
    }
});
window.addEventListener('resize', positionDmSearchPopover);

/* -------------------- Bandeja de entrada y mensajes sin leer -------------------- */

const dmExamples = JSON.parse(document.querySelector('#dm-examples').textContent);
const minute = 60_000;
const readKeyPrefix = 'corebite.dm-read.' + dmList.dataset.accountId + '.';
const readThrough = new Map();

function readTime(id) {
    if (!readThrough.has(id)) {
        let stored = 0;
        try {
            stored = Number(localStorage.getItem(readKeyPrefix + id)) || 0;
        } catch {}
        readThrough.set(id, stored);
    }
    return readThrough.get(id);
}

function updateDmSummary(button) {
    const id = button.dataset.contactId;
    const history = dmExamples[id] || [];
    const last = history.at(-1);
    button.dataset.lastMessageAt = String(last?.sentAt ?? -1);
    const preview = button.querySelector('.dm-preview');
    preview.textContent = last ? (last.own ? 'Tú: ' : '') + last.text : 'Sin mensajes';
    preview.title = preview.textContent;
    const since = readTime(id);
    const count = history.filter((message) => !message.own && message.sentAt > since).length;
    const badge = button.querySelector('.dm-unread');
    badge.hidden = count === 0;
    badge.textContent = String(count);
    badge.setAttribute('aria-label', count === 1 ? '1 mensaje sin leer' : count + ' mensajes sin leer');
}

function sortDmContacts() {
    const ordered = [...dmList.children].sort(
        (a, b) => Number(b.dataset.lastMessageAt) - Number(a.dataset.lastMessageAt)
    );
    ordered.forEach((button, index) => {
        const current = dmList.children[index];
        if (current !== button) dmList.insertBefore(button, current);
    });
}

function markVisibleDmRead() {
    if (!activeContactId || document.hidden || !dmChat.getClientRects().length) return;
    const button = dmList.querySelector('.active');
    if (!button || button.dataset.contactId !== activeContactId) return;
    const latest = (dmExamples[activeContactId] || []).findLast((message) => !message.own);
    if (!latest || latest.sentAt <= readTime(activeContactId)) return;
    readThrough.set(activeContactId, latest.sentAt);
    try {
        localStorage.setItem(readKeyPrefix + activeContactId, String(latest.sentAt));
    } catch {}
    updateDmSummary(button);
}

new IntersectionObserver(markVisibleDmRead).observe(dmChat);
document.addEventListener('visibilitychange', markVisibleDmRead);
window.addEventListener('storage', (event) => {
    if (!event.key?.startsWith(readKeyPrefix)) return;
    const id = event.key.slice(readKeyPrefix.length);
    readThrough.delete(id);
    const button = dmList.querySelector('[data-contact-id="' + CSS.escape(id) + '"]');
    if (button) updateDmSummary(button);
});

/* -------------------- Historial de la conversación privada -------------------- */

function messageIdentity(side) {
    if (side === 'own') {
        const photo = userStatusTrigger.querySelector('[data-avatar-image]:not([hidden])');
        return {
            name: document.querySelector('.user-summary strong').textContent.trim(),
            src: photo?.getAttribute('src')
        };
    }
    const contact = dmContacts.get(activeContactId);
    return { name: contact?.username || 'Contacto', src: contact?.hasCustomAvatar ? contact.avatar : null };
}

function appendPrivateMessage(message, identity, list = document.querySelector('#dm-message-list')) {
    const { own, text, sentAt } = message;
    const author = own ? 'own' : 'peer';
    const row = makeMessageRow(identity.name, text, sentAt, identity.src);
    const day = startMessageDay(list, sentAt);
    let card = list.lastElementChild;
    const canJoin =
        Number.isFinite(sentAt) &&
        card?.dataset.author === author &&
        sentAt >= Number(card.dataset.lastAt) &&
        sentAt - Number(card.dataset.lastAt) < minute &&
        sentAt - Number(card.dataset.firstAt) < 10 * minute;
    if (!canJoin) {
        card = document.createElement('div');
        card.className = 'dm-message-group';
        card.dataset.author = author;
        card.dataset.side = author;
        card.dataset.day = day;
        setBubbleAppearance(card, currentDmAppearance[card.dataset.side], currentDmAppearance.style);
        if (Number.isFinite(sentAt)) card.dataset.firstAt = String(sentAt);
        list.append(card);
    }
    if (Number.isFinite(sentAt)) card.dataset.lastAt = String(sentAt);
    card.append(row);
}

function selectContact(button) {
    const contactProfile = dmContacts.get(button.dataset.contactId);
    if (!contactProfile) return;
    setView('dm');
    closeDmSearch(true);
    dmList.querySelector('.active')?.classList.remove('active');
    button.classList.add('active');
    const name = contactProfile.username;
    const statusKey = contactProfile.status;
    const status = contactProfile.statusLabel;
    if (activeContactId !== button.dataset.contactId) document.querySelector('#dm-message-input').value = '';
    activeContactId = button.dataset.contactId;
    loadWallpaper(activeContactId);
    dmChatSettingsContact.textContent = name;
    applyDmChatSettings();
    document.querySelector('#dm-overview-name').textContent = name;
    document.querySelector('#dm-overview-status').textContent = status;
    const overviewDot = document.querySelector('.dm-overview-nameblock .presence-dot');
    overviewDot.classList.remove('away', 'busy', 'offline');
    if (statusKey !== 'online') overviewDot.classList.add(statusKey);
    document.querySelector('#dm-overview-description').textContent =
        contactProfile.about || 'Este usuario todavía no ha escrito una presentación.';
    const overviewAvatar = document.querySelector('#dm-overview-avatar');
    overviewAvatar.src = contactProfile.avatar;
    overviewAvatar.alt = `Foto de perfil de ${name}`;
    const activityList = document.querySelector('#dm-activity-list');
    activityList.replaceChildren();
    const activities = contactProfile.activities;
    (Array.isArray(activities) ? activities : []).slice(0, 3).forEach((activity) => {
        const item = document.createElement('li');
        item.textContent = activity;
        activityList.append(item);
    });
    renderDmMessages();
    dmMessageSearch.value = '';
    dmMessageSearch.dispatchEvent(new Event('input'));
    document.querySelector('#dm-message-input').placeholder = `Enviar mensaje a ${name}`;
    shell.classList.remove('mobile-channels-open');
    document.querySelector('#dm-message-scroll').scrollTop =
        document.querySelector('#dm-message-scroll').scrollHeight;
    requestAnimationFrame(markVisibleDmRead);
}
function renderDmMessages() {
    const own = messageIdentity('own');
    const peer = messageIdentity('peer');
    const rows = document.createDocumentFragment();
    for (const message of dmExamples[activeContactId] || [])
        appendPrivateMessage(message, message.own ? own : peer, rows);
    document.querySelector('#dm-message-list').replaceChildren(rows);
}

const dmSearch = document.querySelector('#dm-search');
function filterDmContacts() {
    const query = dmSearch.value.trim().toLocaleLowerCase('es');
    let visible = 0;
    for (const button of dmList.children) {
        button.hidden = !dmContacts
            .get(button.dataset.contactId)
            .username.toLocaleLowerCase('es')
            .includes(query);
        if (!button.hidden) visible++;
    }
    const empty = document.querySelector('#dm-empty');
    empty.textContent = dmContacts.size
        ? 'Ningún amigo coincide con la búsqueda.'
        : 'Tus amigos aparecerán aquí cuando se acepte una solicitud.';
    empty.hidden = visible > 0;
}
let lastContactsSnapshot;
function updateDmContacts(profiles, histories = {}) {
    const snapshot = JSON.stringify(profiles);
    if (snapshot === lastContactsSnapshot && !Object.keys(histories).length) return;
    for (const [id, history] of Object.entries(histories)) {
        if (history.length >= (dmExamples[id]?.length || 0)) dmExamples[id] = history;
    }
    lastContactsSnapshot = snapshot;
    const allowed = new Set(profiles.map((profile) => 'account-' + profile.id));
    for (const id of dmContacts.keys()) {
        if (allowed.has(id)) continue;
        dmContacts.delete(id);
        delete dmExamples[id];
        dmList.querySelector(`[data-contact-id="${CSS.escape(id)}"]`)?.remove();
        if (id === activeContactId) {
            activeContactId = null;
            document.querySelector('#dm-message-list').replaceChildren();
            document.querySelector('#dm-message-input').value = '';
            if (chatDialog.open) chatDialog.close();
            if (!dmChat.hidden) setView('friends');
        }
    }
    for (const profile of profiles) {
        const id = 'account-' + profile.id;
        dmContacts.set(id, profile);
        let button = dmList.querySelector(`[data-contact-id="${CSS.escape(id)}"]`);
        if (!button) {
            button = document.querySelector('#dm-contact-template').content.firstElementChild.cloneNode(true);
            button.dataset.contactId = id;
            dmList.append(button);
        }
        button.querySelector('strong').textContent = profile.username;
        button.querySelector('small').textContent = profile.statusLabel;
        updateDmSummary(button);
        const initial = button.querySelector('[data-avatar-initial]');
        initial.textContent = profile.initial;
        initial.hidden = profile.hasCustomAvatar;
        const avatar = button.querySelector('img');
        if (avatar.getAttribute('src') !== profile.avatar) avatar.src = profile.avatar;
        avatar.hidden = !profile.hasCustomAvatar;
        button.querySelector('.presence-dot').className = 'presence-dot ' + profile.statusClass;
    }
    sortDmContacts();
    filterDmContacts();
    renderRoster();
    if (activeContactId && histories[activeContactId]) {
        renderDmMessages();
        dmMessageSearch.dispatchEvent(new Event('input'));
        markVisibleDmRead();
    }
}
dmList.addEventListener('click', (event) => {
    const button = event.target.closest('.dm-contact');
    if (button) selectContact(button);
});
dmSearch.addEventListener('input', filterDmContacts);
friendView.addEventListener('dm-friends-updated', (event) =>
    updateDmContacts(event.detail.contacts, event.detail.histories)
);
updateDmContacts(JSON.parse(document.querySelector('#dm-friends').textContent));
dmMessageSearch.addEventListener('input', () => {
    const query = dmMessageSearch.value.trim().toLocaleLowerCase('es');
    document.querySelectorAll('#dm-message-list .message').forEach((row) => {
        row.hidden = query !== '' && !row.textContent.toLocaleLowerCase('es').includes(query);
    });
    const visibleDays = new Set(
        [...document.querySelectorAll('#dm-message-list .message:not([hidden])')].map(
            (row) => row.parentElement.dataset.day
        )
    );
    document.querySelectorAll('#dm-message-list .message-day').forEach((divider) => {
        divider.hidden = !visibleDays.has(divider.dataset.day);
    });
});

/* -------------------- Historial y envío en el canal seleccionado -------------------- */

const channelList = document.querySelector('#message-list');
const channelTarget = () => ({
    kind: 'channel',
    server: document.querySelector('.server-icon.selected').dataset.server,
    channel: document.querySelector('.channel-link.active').dataset.channel
});
let channelVersion = 0;
let channelKey = '';
async function loadChannel() {
    const target = channelTarget();
    const key = JSON.stringify(target);
    const version = ++channelVersion;
    if (key !== channelKey) {
        channelList.replaceChildren();
        document.querySelector('#message-input').value = '';
        channelKey = key;
    }
    document.querySelector('#sample-channel-messages').hidden =
        target.server !== 'Corebite' || target.channel !== 'general';
    try {
        const { messages } = await chatRequest({ ...target, action: 'list' });
        if (version !== channelVersion) return;
        const rows = document.createDocumentFragment();
        for (const message of messages) renderChannelMessage(rows, message);
        channelList.replaceChildren(rows);
        const scroll = document.querySelector('#message-scroll');
        scroll.scrollTop = scroll.scrollHeight;
    } catch {
        if (version === channelVersion) showToast('No se pudo cargar el historial del canal.');
    }
}

function renderChannelMessage(list, message) {
    const day = startMessageDay(list, message.sentAt);
    const author = document.querySelector('.user-summary strong').textContent.trim();
    const row = makeMessageRow(author, message.text, message.sentAt);
    row.dataset.day = day;
    list.append(row);
}

bindMessageForm(
    'dm-message-form',
    () =>
        !dmChat.hidden && dmContacts.has(activeContactId)
            ? { kind: 'dm', friend: activeContactId.slice('account-'.length) }
            : null,
    (target, message) => {
        const id = 'account-' + target.friend;
        if (!dmContacts.has(id)) return;
        const history = (dmExamples[id] ||= []);
        const alreadyShown = history.some((item) => item.id === message.id && item.own);
        const inOrder = !history.length || message.sentAt >= history[history.length - 1].sentAt;
        const saved = { ...message, own: true };
        if (!alreadyShown) {
            history.push(saved);
            if (!inOrder) history.sort((a, b) => a.sentAt - b.sentAt);
        }
        updateDmSummary(dmList.querySelector('[data-contact-id="' + CSS.escape(id) + '"]'));
        sortDmContacts();
        if (activeContactId === id) {
            if (!alreadyShown) {
                if (inOrder) appendPrivateMessage(saved, messageIdentity('own'));
                else renderDmMessages();
                if (dmMessageSearch.value.trim()) dmMessageSearch.dispatchEvent(new Event('input'));
            }
            const scroll = document.querySelector('#dm-message-scroll');
            scroll.scrollTop = scroll.scrollHeight;
        }
    },
    showToast
);
bindMessageForm(
    'message-form',
    channelTarget,
    (target) => {
        if (JSON.stringify(target) === channelKey) loadChannel();
    },
    showToast
);

document.querySelectorAll('.channel-link').forEach((button) =>
    button.addEventListener('click', () => {
        document.querySelectorAll('.channel-link').forEach((item) => item.classList.remove('active'));
        button.classList.add('active');
        loadChannel();
        const name = button.dataset.label;
        document.querySelector('#current-channel-name').textContent = name;
        document.querySelector('#welcome-channel').textContent = name;
        document.querySelector('#message-input').placeholder = `Enviar mensaje a #${name}`;
        shell.classList.remove('mobile-channels-open');
        channelsToggle.setAttribute('aria-expanded', 'false');
        channelsToggle.setAttribute('aria-label', 'Abrir menú de canales');
    })
);

document.querySelectorAll('.server-icon').forEach((button) =>
    button.addEventListener('click', () => {
        document.querySelectorAll('.server-icon').forEach((item) => item.classList.remove('selected'));
        button.classList.add('selected');
        document.querySelector('#server-name').textContent = button.dataset.server;
        loadChannel();
    })
);
document
    .querySelectorAll('[data-toast]')
    .forEach((button) => button.addEventListener('click', () => showToast(button.dataset.toast)));

setView('friends');
resetSearch();

window.addEventListener('message-copy-failed', () => showToast('No se pudo copiar. Selecciona el texto y usa Copiar.'));
