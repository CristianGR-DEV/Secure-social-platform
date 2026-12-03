(() => {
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
  const themeColorInputs = Object.fromEntries([...document.querySelectorAll('[data-theme-color]')].map(input => [input.dataset.themeColor, input]));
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
  const dmConversationJump = document.querySelector('#dm-conversation-jump');
  const storageKey = 'corebite.appearance.v1';
  const legacyDmKey = 'corebite.dm-chat-settings.v1';
  const dmChatStorageKey = legacyDmKey + '.' + document.querySelector('#dm-list').dataset.accountId;
  let activeContactId = null;
  const dmContacts = new Map();
  const dmList = document.querySelector('#dm-list');
  let dmChatSettings = {};
  try {
    const savedChats = JSON.parse(localStorage.getItem(dmChatStorageKey) ?? localStorage.getItem(legacyDmKey) ?? '{}');
    if (savedChats && typeof savedChats === 'object' && !Array.isArray(savedChats)) dmChatSettings = savedChats;
  } catch { /* Los ajustes de chat vuelven a sus valores iniciales. */ }
  let toastTimer;

  const defaultThemeColors = { background: '#10141c', surface: '#191b27', accent: '#ac9bdb', text: '#f7f4fc' };
  let preferences = { theme: 'discord', channelPosition: 'left', serverPosition: 'left', showMembers: true, dmCardSize: 'standard', colors: { ...defaultThemeColors } };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    if (themeChoices.some(input => input.value === saved.theme)) preferences.theme = saved.theme;
    if (['left', 'right'].includes(saved.channelPosition)) preferences.channelPosition = saved.channelPosition;
    if (['left', 'right'].includes(saved.serverPosition)) preferences.serverPosition = saved.serverPosition;
    if (typeof saved.showMembers === 'boolean') preferences.showMembers = saved.showMembers;
    if (['standard', 'compact'].includes(saved.dmCardSize)) preferences.dmCardSize = saved.dmCardSize;
    if (saved.colors && typeof saved.colors === 'object') {
      Object.keys(defaultThemeColors).forEach(key => {
        if (typeof saved.colors[key] === 'string' && /^#[0-9a-f]{6}$/i.test(saved.colors[key])) preferences.colors[key] = saved.colors[key];
      });
    }
  } catch { /* Usa los valores iniciales cuando el almacenamiento del navegador no esté disponible. */ }

  function applyPreferences(save = false) {
    document.body.dataset.theme = preferences.theme;
    const customProperties = ['--app-bg', '--panel', '--panel-deep', '--raised', '--line', '--text', '--muted', '--accent', '--input'];
    const preset = presetColors.get(preferences.theme);
    document.body.toggleAttribute('data-preset-palette', Boolean(preset));
    const colors = preset || (preferences.theme === 'custom' ? preferences.colors : null);
    if (colors) {
      const light = getLuminance(colors.background) > .58;
      const surfaceWeight = preset ? (light ? 92 : 84) : 78;
      document.body.style.setProperty('--app-bg', colors.background);
      document.body.style.setProperty('--panel', colors.surface);
      document.body.style.setProperty('--panel-deep', `color-mix(in srgb, ${colors.background} 58%, ${colors.surface})`);
      document.body.style.setProperty('--raised', `color-mix(in srgb, ${colors.surface} ${surfaceWeight}%, ${colors.accent})`);
      document.body.style.setProperty('--line', `color-mix(in srgb, ${colors.accent} 36%, ${colors.surface})`);
      document.body.style.setProperty('--text', colors.text);
      document.body.style.setProperty('--muted', `color-mix(in srgb, ${colors.text} ${preset ? 84 : 64}%, ${colors.surface})`);
      document.body.style.setProperty('--accent', colors.accent);
      document.body.style.setProperty('--input', `color-mix(in srgb, ${colors.background} 58%, ${colors.surface})`);
      document.body.style.colorScheme = light ? 'light' : 'dark';
    } else {
      customProperties.forEach(property => document.body.style.removeProperty(property));
      document.body.style.removeProperty('color-scheme');
    }
    shell.dataset.channelPosition = preferences.channelPosition;
    shell.dataset.serverPosition = preferences.serverPosition;
    shell.dataset.dmCardSize = preferences.dmCardSize;
    shell.classList.toggle('members-hidden', !preferences.showMembers);
    themeChoices.forEach(input => {
      input.checked = input.value === preferences.theme;
      input.closest('[data-theme-card]')?.classList.toggle('is-selected', input.checked);
    });
    channelChoices.forEach(input => {
      input.checked = input.value === preferences.channelPosition;
      input.closest('[data-layout-card]')?.classList.toggle('is-selected', input.checked);
    });
    serverChoices.forEach(input => {
      input.checked = input.value === preferences.serverPosition;
      input.closest('[data-layout-card]')?.classList.toggle('is-selected', input.checked);
    });
    dmCardSizeChoices.forEach(input => {
      input.checked = input.value === preferences.dmCardSize;
      input.closest('[data-dm-card-choice]')?.classList.toggle('is-selected', input.checked);
    });
    Object.entries(themeColorInputs).forEach(([key, input]) => { input.value = preferences.colors[key]; });
    if (customThemePreview) {
      customThemePreview.style.setProperty('--preview-bg', preferences.colors.background);
      customThemePreview.style.setProperty('--preview-panel', preferences.colors.surface);
      customThemePreview.style.setProperty('--preview-accent', preferences.colors.accent);
      customThemePreview.style.setProperty('--preview-text', preferences.colors.text);
    }
    memberSelect.checked = preferences.showMembers;
    membersToggle.setAttribute('aria-pressed', String(preferences.showMembers));
    if (save) {
      try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch { showToast('No se pudieron guardar los ajustes en este navegador.'); }
    }
  }

  function applyCurrentProfile(profile) {
    document.querySelectorAll('[data-current-username]').forEach(element => { element.textContent = profile.username; });
    document.querySelectorAll('[data-self-avatar]').forEach(avatar => {
      const image = avatar.querySelector('[data-avatar-image]');
      const initial = avatar.querySelector('[data-avatar-initial]');
      if (image) { image.src = profile.avatar; image.hidden = !profile.hasCustomAvatar; }
      if (initial) { initial.textContent = profile.initial; initial.hidden = profile.hasCustomAvatar; }
      else if (!profile.hasCustomAvatar && avatar.children.length === 0) avatar.textContent = profile.initial;
    });
    document.querySelectorAll('[data-current-profile-photo]').forEach(image => { image.src = profile.avatar; });
    if (profileAvatarPreview.src.startsWith('blob:')) URL.revokeObjectURL(profileAvatarPreview.src);
    profileAvatarPreview.src = profile.avatar;
    profileAvatarPreview.dataset.savedSrc = profile.avatar;
    const ownCard = document.querySelector('[data-current-profile-card]');
    if (ownCard) {
      const card = JSON.parse(ownCard.dataset.userProfile || '{}');
      ownCard.dataset.userProfile = JSON.stringify({ ...card, username: profile.username, initial: profile.initial, avatar: profile.avatar, hasCustomAvatar: profile.hasCustomAvatar, about: profile.about, activities: profile.activities });
      const name = ownCard.querySelector('[data-current-username]');
      if (name) name.textContent = profile.username;
    }
  }

  const presenceLabels = { online: 'En línea', away: 'Ausente', busy: 'No molestar', offline: 'Invisible' };
  function paintPresence(status) {
    const label = presenceLabels[status] || presenceLabels.online;
    const statusClass = status === 'online' ? '' : status;
    document.querySelectorAll('[data-current-presence-label]').forEach(element => { element.textContent = label; });
    document.querySelectorAll('[data-current-presence-dot]').forEach(dot => {
      dot.classList.remove('away', 'busy', 'offline');
      if (statusClass) dot.classList.add(statusClass);
    });
    userStatusTrigger.setAttribute('aria-label', `Cambiar estado (${label})`);
    presenceOptions.forEach(option => {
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
    presenceOptions.forEach(option => { option.disabled = true; });
    try {
      const response = await fetch('status-update.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', Accept: 'application/json' },
        body: new URLSearchParams({ csrf, status }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.message || 'No se pudo actualizar el estado.');
      paintPresence(result.status);
      closeUserStatusMenu();
    } catch (error) {
      showToast(error.message || 'No se pudo actualizar el estado.');
    } finally {
      presenceOptions.forEach(option => { option.disabled = false; });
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
  presenceOptions.forEach(option => option.addEventListener('click', () => choosePresence(option.dataset.presenceOption)));
  document.addEventListener('click', event => {
    if (!userStatusMenu.hidden && !userStatusMenu.contains(event.target) && !userStatusTrigger.contains(event.target)) closeUserStatusMenu();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !userStatusMenu.hidden) closeUserStatusMenu(); });

  function showPublicProfile(profile) {
    document.querySelector('#public-profile-name').textContent = profile.username || 'Miembro';
    document.querySelector('#public-profile-avatar').src = profile.avatar || '../Media/IMG/default-avatar.png';
    document.querySelector('#public-profile-avatar').alt = profile.username ? `Foto de perfil de ${profile.username}` : '';
    document.querySelector('#public-profile-about').textContent = profile.about || 'Este miembro todavía no ha escrito una presentación.';
    const joined = profile.joined ? new Date(profile.joined) : null;
    document.querySelector('#public-profile-member-since').textContent = joined && !Number.isNaN(joined.getTime()) ? `Miembro desde ${joined.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}` : 'Miembro de Corebite';
    const list = document.querySelector('#public-profile-activities');
    list.replaceChildren();
    const activities = Array.isArray(profile.activities) ? profile.activities.slice(0, 3) : [];
    if (activities.length === 0) {
      const empty = document.createElement('li');
      empty.textContent = 'Todavía no hay notas de actividad.';
      list.append(empty);
    } else activities.forEach(activity => {
      const item = document.createElement('li');
      item.textContent = activity;
      list.append(item);
    });
    if (!publicProfileDialog.open) publicProfileDialog.showModal();
  }

  function getLuminance(hex) {
    const channels = hex.slice(1).match(/.{2}/g).map(value => parseInt(value, 16) / 255);
    const linear = channels.map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
    return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2800);
  }

  const wallpaperFile = document.querySelector('#dm-wallpaper-file');
  const removeWallpaper = document.querySelector('#dm-wallpaper-remove');
  const wallpaperStatus = document.querySelector('#dm-wallpaper-status');
  let wallpaperDatabase;
  let wallpaperUrl;
  let wallpaperRevision = 0;

  async function wallpaperRecord(contact, action, file) {
    if (!wallpaperDatabase) {
      wallpaperDatabase = new Promise((resolve, reject) => {
        const open = indexedDB.open('corebite-chat-backgrounds', 1);
        open.onupgradeneeded = () => open.result.createObjectStore('images');
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      }).catch(error => { wallpaperDatabase = null; throw error; });
    }
    const db = await wallpaperDatabase;
    const key = [dmList.dataset.accountId, contact];
    return new Promise((resolve, reject) => {
      const tx = db.transaction('images', action === 'get' ? 'readonly' : 'readwrite');
      const images = tx.objectStore('images');
      const request = action === 'put' ? images.put(file, key) : images[action](key);
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  }

  function displayWallpaper(file) {
    if (wallpaperUrl) URL.revokeObjectURL(wallpaperUrl);
    wallpaperUrl = file ? URL.createObjectURL(file) : null;
    if (wallpaperUrl) dmChat.style.setProperty('--dm-wallpaper', 'url("' + wallpaperUrl + '")');
    else dmChat.style.removeProperty('--dm-wallpaper');
    removeWallpaper.hidden = !file;
    wallpaperStatus.textContent = file?.name || '';
  }

  async function loadWallpaper(contact) {
    const revision = ++wallpaperRevision;
    displayWallpaper(null);
    try {
      const file = await wallpaperRecord(contact, 'get');
      if (revision === wallpaperRevision && contact === activeContactId) displayWallpaper(file);
    } catch { /* El chat puede abrirse aunque el almacenamiento local esté bloqueado. */ }
  }

  async function changeWallpaper(file) {
    const contact = activeContactId;
    if (!contact) return;
    if (file && !['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
      wallpaperStatus.textContent = 'Elige una imagen PNG, JPG, WebP o GIF.';
      return;
    }
    const revision = ++wallpaperRevision;
    try {
      if (file) {
        const url = URL.createObjectURL(file);
        try {
          const image = new Image();
          image.src = url;
          await image.decode();
        } finally { URL.revokeObjectURL(url); }
        if (revision !== wallpaperRevision || contact !== activeContactId) return;
      }
      await wallpaperRecord(contact, file ? 'put' : 'delete', file);
      if (revision === wallpaperRevision && contact === activeContactId) displayWallpaper(file);
    } catch {
      if (revision === wallpaperRevision) wallpaperStatus.textContent = 'No se pudo guardar el fondo. Prueba con otra imagen.';
    }
  }

  wallpaperFile.addEventListener('change', () => {
    const file = wallpaperFile.files[0];
    wallpaperFile.value = '';
    if (file) changeWallpaper(file);
  });
  removeWallpaper.addEventListener('click', () => changeWallpaper(null));

  const chatSizes = { small: '12px', normal: '14px', large: '16px', xlarge: '18px' };
  const chatFamilies = { system: 'system-ui, sans-serif', arial: 'Arial, sans-serif', verdana: 'Verdana, sans-serif', trebuchet: '"Trebuchet MS", sans-serif', georgia: 'Georgia, serif' };
  const validColor = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : null;
  const validStyle = value => ['classic', 'bubbles', 'compact'].includes(value) ? value : 'classic';

  function bubbleSettings(saved, side) {
    const bubble = saved[side];
    const legacyText = saved.customTextColor || saved.textColor?.toLowerCase?.() !== '#f2f3f5'
      ? validColor(saved.textColor) : null;
    return {
      name: validColor(bubble?.name),
      text: bubble ? validColor(bubble.text) : legacyText,
      fill: validColor(bubble?.fill),
      outline: validColor(bubble?.outline),
      border: ['solid', 'dashed', 'none'].includes(bubble?.border) ? bubble.border : 'auto',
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
      peer: bubbleSettings(saved, 'peer'),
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
    return '#' + Array.from(rgb.slice(0, 3), n => n.toString(16).padStart(2, '0')).join('');
  }

  let currentDmAppearance;
  function applyDmChatSettings() {
    const settings = currentDmAppearance = getDmChatSettings();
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
    for (const [choices, selected] of [[chatDialog.querySelectorAll('[name="dm-chat-style"]'), settings.style], [dmChatFontSizeChoices, settings.fontSize], [dmChatFontFamilyChoices, settings.fontFamily]]) {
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
      const shellColor = getComputedStyle(settings.style === 'compact' ? preview.firstElementChild : preview);
      const colors = {
        name: getComputedStyle(preview.querySelector('.message-meta strong')).color,
        text: getComputedStyle(preview.querySelector('p')).color,
        fill: shellColor.backgroundColor,
        outline: bubble.outline || (settings.style === 'classic' ? shellColor.borderBottomColor : shellColor.borderLeftColor),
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
    for (const group of dmChat.querySelectorAll('.dm-message-group')) {
      setBubbleAppearance(group, settings[group.dataset.side], settings.style);
    }
  }

  function saveDmChatSettings(settings) {
    if (!activeContactId) return;
    dmChatSettings[activeContactId] = settings;
    applyDmChatSettings();
    try { localStorage.setItem(dmChatStorageKey, JSON.stringify(dmChatSettings)); }
    catch { showToast('No se pudieron guardar los ajustes de este chat en el navegador.'); }
  }

  applyPreferences();
  applyDmChatSettings();
  function openSettings(tab) {
    if (!userStatusMenu.hidden) {
      closeUserStatusMenu();
      userStatusTrigger.focus();
    }
    document.querySelectorAll('[data-settings-panel]').forEach(panel => {
      const active = panel.dataset.settingsPanel === tab;
      panel.hidden = !active;
      panel.classList.toggle('active', active);
    });
    document.querySelectorAll('[data-settings-tab]').forEach(button => button.classList.toggle('active', button.dataset.settingsTab === tab));
    if (!dialog.open) dialog.showModal();
  }
  document.querySelectorAll('.settings-trigger').forEach(button => button.addEventListener('click', () => openSettings(button.dataset.settingsStart || 'personalization')));
  document.querySelectorAll('[data-settings-tab]').forEach(button => button.addEventListener('click', () => openSettings(button.dataset.settingsTab)));
  document.querySelectorAll('[data-settings-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
  accountDataToggle.addEventListener('click', () => {
    const reveal = accountDataDetails.hidden;
    accountDataDetails.hidden = !reveal;
    accountDataToggle.setAttribute('aria-expanded', String(reveal));
    accountDataToggle.querySelector('.account-data-toggle-label').textContent = reveal ? 'Ocultar datos de la cuenta' : 'Mostrar datos de la cuenta';
  });
  profileAvatarInput.addEventListener('change', () => {
    const file = profileAvatarInput.files?.[0];
    if (!file) return;
    if ((file.type && !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) || file.size > 5 * 1024 * 1024) {
      profileAvatarInput.value = '';
      profileAvatarPreview.src = profileAvatarPreview.dataset.savedSrc;
      profileSaveStatus.textContent = 'Elige una imagen PNG, JPG o WebP de hasta 5 MB.';
      return;
    }
    if (profileAvatarPreview.src.startsWith('blob:')) URL.revokeObjectURL(profileAvatarPreview.src);
    profileAvatarPreview.src = URL.createObjectURL(file);
    profileSaveStatus.textContent = '';
  });
  profileForm.addEventListener('submit', async event => {
    event.preventDefault();
    profileSaveStatus.textContent = 'Guardando perfil…';
    const submit = profileForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      const response = await fetch(profileForm.action, { method: 'POST', body: new FormData(profileForm), headers: { Accept: 'application/json' } });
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
  document.querySelectorAll('.profile-member-button').forEach(button => button.addEventListener('click', () => {
    try { showPublicProfile(JSON.parse(button.dataset.userProfile || '{}')); }
    catch { showToast('No se pudo cargar el perfil.'); }
  }));
  document.querySelector('#public-profile-close').addEventListener('click', () => publicProfileDialog.close());
  publicProfileDialog.addEventListener('click', event => { if (event.target === publicProfileDialog) publicProfileDialog.close(); });
  themeChoices.forEach(input => input.addEventListener('change', () => {
    if (!input.checked) return;
    preferences.theme = input.value;
    applyPreferences(true);
  }));
  Object.entries(themeColorInputs).forEach(([key, input]) => input.addEventListener('input', () => {
    preferences.theme = 'custom';
    preferences.colors[key] = input.value;
    applyPreferences(true);
  }));
  channelChoices.forEach(input => input.addEventListener('change', () => {
    if (!input.checked) return;
    preferences.channelPosition = input.value;
    applyPreferences(true);
  }));
  serverChoices.forEach(input => input.addEventListener('change', () => {
    if (!input.checked) return;
    preferences.serverPosition = input.value;
    applyPreferences(true);
  }));
  dmCardSizeChoices.forEach(input => input.addEventListener('change', () => {
    if (!input.checked) return;
    preferences.dmCardSize = input.value;
    applyPreferences(true);
  }));
  memberSelect.addEventListener('change', () => { preferences.showMembers = memberSelect.checked; applyPreferences(true); });
  chatDialog.addEventListener('input', event => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const settings = getDmChatSettings();
    const side = input.closest('[data-dm-side]')?.dataset.dmSide;
    const field = input.dataset.dmField;
    if (side && field) {
      settings[side][field] = input.value;
      if (field === 'outline' && (settings[side].border === 'none' ||
          (settings[side].border === 'auto' && settings.style === 'compact'))) {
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
  chatDialog.addEventListener('click', event => {
    const reset = event.target.closest('[data-dm-reset]')?.dataset.dmReset;
    if (!reset) return;
    const settings = getDmChatSettings();
    if (reset === 'background') settings.background = null;
    else settings[reset] = bubbleSettings({}, reset);
    saveDmChatSettings(settings);
  });
  document.querySelector('#dm-chat-settings-open').addEventListener('click', () => {
    applyDmChatSettings();
    chatDialog.showModal();
  });
  document.querySelector('#chat-settings-close').addEventListener('click', () => chatDialog.close());
  membersToggle.addEventListener('click', () => { preferences.showMembers = !preferences.showMembers; applyPreferences(true); });

  const friendsToggle = document.querySelector('#friends-toggle');
  const friendView = document.querySelector('#friends-view');
  const friendQuery = document.querySelector('#friend-query');
  const feedback = document.querySelector('#friend-feedback');
  const codeHelp = document.querySelector('#friend-code-help');
  const codeTip = document.querySelector('#friend-code-tip');
  function setCodeHelp(open) {
    codeTip.hidden = !open;
    codeHelp.setAttribute('aria-expanded', String(open));
  }
  codeHelp.addEventListener('click', () => setCodeHelp(codeTip.hidden));
  document.addEventListener('click', event => {
    if (!codeHelp.contains(event.target) && !codeTip.contains(event.target)) setCodeHelp(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !codeTip.hidden) {
      setCodeHelp(false);
      codeHelp.focus();
    }
  });
  const roster = document.querySelector('#friend-roster');
  const results = friendView.querySelector('.friend-results');
  let showAllFriends = false;
  function renderRoster() {
    const groups = {online: 'En línea', away: 'Ausentes', busy: 'No molestar'};
    if (showAllFriends) groups.offline = 'Desconectados';
    const list = document.createDocumentFragment();
    for (const [status, label] of Object.entries(groups)) {
      const members = [...dmContacts.values()].filter(profile => profile.status === status)
        .sort((a, b) => a.username.localeCompare(b.username, 'es'));
      if (!members.length) continue;
      const heading = document.createElement('h2');
      heading.textContent = label + ' · ' + members.length;
      list.append(heading);
      for (const profile of members) {
        const row = document.querySelector('#roster-contact').content.firstElementChild.cloneNode(true);
        row.dataset.rosterId = profile.id;
        row.setAttribute('aria-label', 'Abrir chat con ' + profile.username);
        row.querySelector('img').src = profile.avatar;
        row.querySelector('.presence-dot').classList.add(status);
        row.querySelector('strong').textContent = profile.username;
        row.querySelector('small').textContent = status === 'offline' ? 'Desconectado' : profile.statusLabel;
        list.append(row);
      }
    }
    if (!list.childElementCount) {
      const empty = document.createElement('p');
      empty.textContent = dmContacts.size ? 'Ahora mismo no hay amigos activos.' : 'Busca a alguien por su nombre para añadir tu primer amigo.';
      list.append(empty);
    }
    roster.replaceChildren(list);
  }
  roster.addEventListener('click', event => {
    const id = event.target.closest('[data-roster-id]')?.dataset.rosterId;
    const contact = id && dmList.querySelector('[data-contact-id="account-' + CSS.escape(id) + '"]');
    if (contact) selectContact(contact);
  });
  for (const filter of friendView.querySelectorAll('[data-roster-filter]')) {
    filter.addEventListener('click', () => {
      showAllFriends = filter.dataset.rosterFilter === 'all';
      for (const button of friendView.querySelectorAll('[data-roster-filter]')) button.setAttribute('aria-pressed', String(button === filter));
      friendQuery.value = '';
      renderRoster();
      filterFriends();
    });
  }
  let searchRevision = 0;
  async function filterFriends() {
    const revision = ++searchRevision;
    const query = friendQuery.value.trim().toLocaleLowerCase('es');
    roster.hidden = Boolean(query);
    results.hidden = !query;
    const tagged = query.includes('#');
    let matchedId = null;
    if (tagged) {
      for (const card of friendView.querySelectorAll('.friend-results .friend-result')) card.hidden = true;
      if (!/^.+#[0-9]{6}$/.test(query)) {
        feedback.textContent = 'Escribe el nombre y los seis dígitos del código.';
        return;
      }
      feedback.textContent = 'Buscando…';
      try {
        const response = await fetch('friend-lookup.php', {
          method: 'POST',
          body: new URLSearchParams({tag:query, csrf:document.querySelector('#csrf-token').value})
        });
        if (!response.ok) throw new Error();
        matchedId = (await response.json()).id;
      } catch {
        if (revision === searchRevision) feedback.textContent = 'No se pudo completar la búsqueda.';
        return;
      }
      if (revision !== searchRevision) return;
    }
    let count = 0;
    for (const card of friendView.querySelectorAll('.friend-results .friend-result')) {
      const name = card.dataset.name.toLocaleLowerCase('es');
      const matches = tagged ? card.querySelector('[data-request-to]').dataset.requestTo === matchedId : name.includes(query);
      card.hidden = !query || !matches;
      if (!card.hidden) count++;
    }
    feedback.textContent = query ? (count ? 'Resultados · ' + count : 'No se encontraron usuarios.') : '';
  }
  friendsToggle.addEventListener('click', () => {
    setView('friends');
    friendQuery.value = '';
    filterFriends();
    friendView.dispatchEvent(new Event('home-open'));
  });
  friendQuery.addEventListener('input', filterFriends);
  const inviteDialog = document.querySelector('#friend-invite-dialog');
  const inviteForm = document.querySelector('#friend-invite-form');
  const inviteCode = document.querySelector('#invite-code');
  const inviteError = document.querySelector('#invite-error');
  const inviteSubmit = inviteForm.querySelector('[type="submit"]');
  let inviteTarget;
  friendView.addEventListener('click', event => {
    const button = event.target.closest('[data-request-to]');
    if (!button || button.disabled) return;
    inviteTarget = button;
    document.querySelector('#invite-name').textContent = button.closest('[data-name]').dataset.name;
    inviteError.textContent = '';
    inviteForm.reset();
    inviteDialog.showModal();
    inviteCode.focus();
  });
  document.querySelector('#invite-cancel').addEventListener('click', () => inviteDialog.close());
  inviteDialog.addEventListener('close', () => { inviteForm.reset(); inviteTarget = null; });
  inviteForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = inviteTarget;
    if (!button || inviteSubmit.disabled) return;
    inviteSubmit.disabled = true;
    inviteError.textContent = '';
    try {
      const response = await fetch('friend-request.php', {
        method: 'POST',
        body: new URLSearchParams({target: button.dataset.requestTo, code: inviteCode.value, csrf: document.querySelector('#csrf-token').value})
      });
      if (!response.ok) throw new Error(response.status === 422 ? 'El código no coincide. Pídele a esa persona que lo compruebe.' : response.status === 429 ? 'Demasiados intentos. Espera un minuto.' : 'No se pudo enviar la solicitud.');
      const result = await response.json();
      button.disabled = true;
      button.textContent = result.friends ? 'Amigos' : result.incoming ? 'Solicitud recibida' : 'Solicitud enviada';
      if (button === inviteTarget) inviteDialog.close();
      showToast(button.textContent);
    } catch (error) {
      if (inviteTarget === button) {
        inviteError.textContent = error.message;
        inviteCode.select();
      }
    } finally { inviteSubmit.disabled = false; }
  });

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
  document.querySelectorAll('.server-icon').forEach(button => button.addEventListener('click', () => setView('server')));

  channelsToggle.addEventListener('click', () => {
    const open = shell.classList.toggle('mobile-channels-open');
    channelsToggle.setAttribute('aria-expanded', String(open));
    channelsToggle.setAttribute('aria-label', open ? 'Volver al chat' : 'Abrir menú de canales');
  });

  function closeDmSearch(clear = false) {
    dmSearchPopover.hidden = true;
    if (clear) {
      dmMessageSearch.value = '';
      dmMessageSearch.dispatchEvent(new Event('input'));
    }
  }
  function positionDmSearchPopover() {
    if (dmSearchPopover.hidden) return;
    const button = dmSearchToggle.getBoundingClientRect();
    const width = dmSearchPopover.offsetWidth;
    const height = dmSearchPopover.offsetHeight;
    let left = button.left - width - 9;
    if (left < 8) left = Math.min(window.innerWidth - width - 8, button.right + 9);
    const top = Math.max(8, Math.min(button.top + (button.height - height) / 2, window.innerHeight - height - 8));
    dmSearchPopover.style.left = Math.max(8, left) + 'px';
    dmSearchPopover.style.top = top + 'px';
  }
  dmSearchToggle.addEventListener('click', () => {
    if (!dmSearchPopover.hidden) {
      closeDmSearch(true);
      return;
    }
    dmSearchPopover.hidden = false;
    positionDmSearchPopover();
    dmMessageSearch.focus();
  });
  document.addEventListener('pointerdown', event => {
    if (!dmSearchPopover.hidden && !dmSearchPopover.contains(event.target) && !dmSearchToggle.contains(event.target)) closeDmSearch(true);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !dmSearchPopover.hidden) {
      closeDmSearch(true);
      dmSearchToggle.focus();
    }
  });
  window.addEventListener('resize', positionDmSearchPopover);

  const dmExamples = JSON.parse(document.querySelector('#dm-examples').textContent);
  const dmTime = new Intl.DateTimeFormat('es-ES', {hour: '2-digit', minute: '2-digit'});
  const minute = 60_000;
  const readKeyPrefix = 'corebite.dm-read.' + dmList.dataset.accountId + '.';
  const readThrough = new Map();

  function readTime(id) {
    if (!readThrough.has(id)) {
      let stored = 0;
      try { stored = Number(localStorage.getItem(readKeyPrefix + id)) || 0; } catch {}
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
    const count = history.filter(message => !message.own && message.sentAt > since).length;
    const badge = button.querySelector('.dm-unread');
    badge.hidden = count === 0;
    badge.textContent = String(count);
    badge.setAttribute('aria-label', count === 1 ? '1 mensaje sin leer' : count + ' mensajes sin leer');
  }

  function sortDmContacts() {
    const ordered = [...dmList.children].sort((a, b) => Number(b.dataset.lastMessageAt) - Number(a.dataset.lastMessageAt));
    ordered.forEach((button, index) => {
      const current = dmList.children[index];
      if (current !== button) dmList.insertBefore(button, current);
    });
  }

  function markVisibleDmRead() {
    if (!activeContactId || document.hidden || !dmChat.getClientRects().length) return;
    const button = dmList.querySelector('.active');
    if (!button || button.dataset.contactId !== activeContactId) return;
    const latest = (dmExamples[activeContactId] || []).findLast(message => !message.own);
    if (!latest || latest.sentAt <= readTime(activeContactId)) return;
    readThrough.set(activeContactId, latest.sentAt);
    try { localStorage.setItem(readKeyPrefix + activeContactId, String(latest.sentAt)); } catch {}
    updateDmSummary(button);
  }

  new IntersectionObserver(markVisibleDmRead).observe(dmChat);
  document.addEventListener('visibilitychange', markVisibleDmRead);
  window.addEventListener('storage', event => {
    if (!event.key?.startsWith(readKeyPrefix)) return;
    const id = event.key.slice(readKeyPrefix.length);
    readThrough.delete(id);
    const button = dmList.querySelector('[data-contact-id="' + CSS.escape(id) + '"]');
    if (button) updateDmSummary(button);
  });

  function messageIdentity(side) {
    if (side === 'own') {
      const photo = userStatusTrigger.querySelector('[data-avatar-image]:not([hidden])');
      return {name: document.querySelector('.user-summary strong').textContent.trim(), src: photo?.getAttribute('src')};
    }
    const contact = dmContacts.get(activeContactId);
    return {name: contact?.username || 'Contacto', src: contact?.hasCustomAvatar ? contact.avatar : null};
  }

  function fillMessageAvatar(avatar, name, src) {
    if (src) {
      if (avatar.firstElementChild?.getAttribute('src') === src) return;
      const image = document.createElement('img');
      image.alt = '';
      image.dataset.avatarImage = '';
      image.src = src;
      image.addEventListener('error', () => { if (image.parentElement === avatar) avatar.textContent = name.slice(0, 1).toUpperCase(); }, {once: true});
      avatar.replaceChildren(image);
    } else {
      avatar.textContent = name.slice(0, 1).toUpperCase();
    }
  }

  function makeMessageRow(authorName, text, sentAt, avatarSrc) {
    const row = document.createElement('article'); row.className = 'message';
    const avatar = document.createElement('div'); avatar.className = 'user-avatar message-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    fillMessageAvatar(avatar, authorName, avatarSrc);
    const content = document.createElement('div'); content.className = 'message-body';
    const meta = document.createElement('div'); meta.className = 'message-meta';
    const name = document.createElement('strong'); name.textContent = authorName;
    const timestamp = document.createElement('time'); timestamp.textContent = dmTime.format(sentAt);
    timestamp.dateTime = new Date(sentAt).toISOString();
    const message = document.createElement('p'); message.textContent = text;
    meta.append(name, timestamp); content.append(meta, message); row.append(avatar, content);
    return row;
  }

  function appendPrivateMessage(message, identity) {
    const {own, text, sentAt} = message;
    const author = own ? 'own' : 'peer';
    const row = makeMessageRow(identity.name, text, sentAt, identity.src);
    const list = document.querySelector('#dm-message-list');
    const day = startMessageDay(list, sentAt);
    let card = list.lastElementChild;
    const canJoin = Number.isFinite(sentAt) && card?.dataset.author === author
      && sentAt >= Number(card.dataset.lastAt)
      && sentAt - Number(card.dataset.lastAt) < minute
      && sentAt - Number(card.dataset.firstAt) < 10 * minute;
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
    document.querySelector('#dm-overview-description').textContent = contactProfile.about || 'Este usuario todavía no ha escrito una presentación.';
    const overviewAvatar = document.querySelector('#dm-overview-avatar');
    overviewAvatar.src = contactProfile.avatar;
    overviewAvatar.alt = `Foto de perfil de ${name}`;
    const activityList = document.querySelector('#dm-activity-list'); activityList.replaceChildren();
    const activities = contactProfile.activities;
    (Array.isArray(activities) ? activities : []).slice(0, 3).forEach(activity => { const item = document.createElement('li'); item.textContent = activity; activityList.append(item); });
    renderDmMessages();
    dmMessageSearch.value = ''; dmMessageSearch.dispatchEvent(new Event('input'));
    document.querySelector('#dm-message-input').placeholder = `Enviar mensaje a ${name}`;
    shell.classList.remove('mobile-channels-open');
    document.querySelector('#dm-message-scroll').scrollTop = document.querySelector('#dm-message-scroll').scrollHeight;
    requestAnimationFrame(markVisibleDmRead);
  }
  function renderDmMessages() {
    const own = messageIdentity('own');
    const peer = messageIdentity('peer');
    document.querySelector('#dm-message-list').replaceChildren();
    for (const message of dmExamples[activeContactId] || []) appendPrivateMessage(message, message.own ? own : peer);
  }

  const dmSearch = document.querySelector('#dm-search');
  function filterDmContacts() {
    const query = dmSearch.value.trim().toLocaleLowerCase('es');
    let visible = 0;
    for (const button of dmList.children) {
      button.hidden = !dmContacts.get(button.dataset.contactId).username.toLocaleLowerCase('es').includes(query);
      if (!button.hidden) visible++;
    }
    const empty = document.querySelector('#dm-empty');
    empty.textContent = dmContacts.size ? 'Ningún amigo coincide con la búsqueda.' : 'Tus amigos aparecerán aquí cuando se acepte una solicitud.';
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
    const allowed = new Set(profiles.map(profile => 'account-' + profile.id));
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
  dmList.addEventListener('click', event => {
    const button = event.target.closest('.dm-contact');
    if (button) selectContact(button);
  });
  dmSearch.addEventListener('input', filterDmContacts);
  friendView.addEventListener('dm-friends-updated', event => updateDmContacts(event.detail.contacts, event.detail.histories));
  updateDmContacts(JSON.parse(document.querySelector('#dm-friends').textContent));
  dmMessageSearch.addEventListener('input', () => {
    const query = dmMessageSearch.value.trim().toLocaleLowerCase('es');
    document.querySelectorAll('#dm-message-list .message').forEach(row => {
      row.hidden = query !== '' && !row.textContent.toLocaleLowerCase('es').includes(query);
    });
    const visibleDays = new Set([...document.querySelectorAll('#dm-message-list .message:not([hidden])')].map(row => row.parentElement.dataset.day));
    document.querySelectorAll('#dm-message-list .message-day').forEach(divider => { divider.hidden = !visibleDays.has(divider.dataset.day); });
  });
  dmConversationJump.addEventListener('click', () => {
    document.querySelector('#dm-message-scroll').scrollTop = document.querySelector('#dm-message-scroll').scrollHeight;
    document.querySelector('#dm-message-input').focus();
  });

  const dayFormat = new Intl.DateTimeFormat('es-ES', {day:'2-digit', month:'2-digit', year:'numeric'});

  function startMessageDay(list, sentAt) {
    const date = new Date(sentAt);
    const day = dayFormat.format(date);
    if (list.lastElementChild?.dataset.day !== day) {
      const separator = document.createElement('div');
      separator.className = 'message-day';
      separator.dataset.day = day;
      const label = document.createElement('time');
      label.dateTime = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
      label.textContent = day;
      separator.append(label);
      list.append(separator);
    }
    return day;
  }

  async function chatRequest(params) {
    const response = await fetch('chat-history.php', {
      method:'POST', body:new URLSearchParams({csrf:document.querySelector('#csrf-token').value, ...params})
    });
    if (!response.ok) throw new Error('No se pudo acceder al historial.');
    return response.json();
  }

  const pendingSends = new Set();
  const retries = new Map();
  function bindMessageForm(formId, getTarget, onSaved) {
    const form = document.getElementById(formId);
    const input = form.elements.message;
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const target = getTarget();
      const text = input.value.trim();
      if (!target || !text) return;
      const key = JSON.stringify(target);
      if (pendingSends.has(key)) return;
      pendingSends.add(key);
      const retry = retries.get(key);
      const id = retry?.text === text ? retry.id : Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
      retries.set(key, {text, id});
      try {
        const {message} = await chatRequest({...target, action:'send', text, id, zone:Intl.DateTimeFormat().resolvedOptions().timeZone});
        retries.delete(key);
        if (JSON.stringify(getTarget()) === key && input.value.trim() === text) input.value = '';
        onSaved(target, message);
      } catch {
        showToast('No se pudo confirmar el envío. Vuelve a intentarlo.');
      } finally {
        pendingSends.delete(key);
      }
    });
  }

  const channelList = document.querySelector('#message-list');
  const channelTarget = () => ({
    kind:'channel', server:document.querySelector('.server-icon.selected').dataset.server,
    channel:document.querySelector('.channel-link.active').dataset.channel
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
    document.querySelector('#sample-channel-messages').hidden = target.server !== 'Corebite' || target.channel !== 'general';
    try {
      const {messages} = await chatRequest({...target, action:'list'});
      if (version !== channelVersion) return;
      channelList.replaceChildren();
      for (const message of messages) renderChannelMessage(message);
      const scroll = document.querySelector('#message-scroll');
      scroll.scrollTop = scroll.scrollHeight;
    } catch {
      if (version === channelVersion) showToast('No se pudo cargar el historial del canal.');
    }
  }

  function renderChannelMessage(message) {
    const day = startMessageDay(channelList, message.sentAt);
    const author = document.querySelector('.user-summary strong').textContent.trim();
    const row = makeMessageRow(author, message.text, message.sentAt);
    row.dataset.day = day;
    channelList.append(row);
  }

  bindMessageForm('dm-message-form', () => !dmChat.hidden && dmContacts.has(activeContactId)
    ? {kind:'dm', friend:activeContactId.slice('account-'.length)} : null, (target, message) => {
    const id = 'account-' + target.friend;
    if (!dmContacts.has(id)) return;
    const history = dmExamples[id] ||= [];
    if (!history.some(item => item.id === message.id && item.own)) {
      history.push({...message, own:true});
      history.sort((a,b) => a.sentAt - b.sentAt);
    }
    updateDmSummary(dmList.querySelector('[data-contact-id="' + CSS.escape(id) + '"]'));
    sortDmContacts();
    if (activeContactId === id) {
      renderDmMessages();
      dmMessageSearch.dispatchEvent(new Event('input'));
      const scroll = document.querySelector('#dm-message-scroll');
      scroll.scrollTop = scroll.scrollHeight;
    }
  });
  bindMessageForm('message-form', channelTarget, target => {
    if (JSON.stringify(target) === channelKey) loadChannel();
  });

  document.querySelectorAll('.channel-link').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.channel-link').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    loadChannel();
    const name = button.dataset.label;
    document.querySelector('#current-channel-name').textContent = name;
    document.querySelector('#welcome-channel').textContent = name;
    document.querySelector('#message-input').placeholder = `Enviar mensaje a #${name}`;
    shell.classList.remove('mobile-channels-open');
    channelsToggle.setAttribute('aria-expanded', 'false');
    channelsToggle.setAttribute('aria-label', 'Abrir menú de canales');
  }));

  document.querySelectorAll('.server-icon').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.server-icon').forEach(item => item.classList.remove('selected'));
    button.classList.add('selected');
    document.querySelector('#server-name').textContent = button.dataset.server;
    loadChannel();
  }));
  document.querySelectorAll('[data-toast]').forEach(button => button.addEventListener('click', () => showToast(button.dataset.toast)));

  setView('friends');
  filterFriends();
})();
