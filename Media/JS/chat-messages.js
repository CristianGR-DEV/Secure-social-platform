const dmTime = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' });
const dayFormat = new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });

export function startMessageDay(list, sentAt) {
    const date = new Date(sentAt);
    const day = dayFormat.format(date);
    if (list.lastElementChild?.dataset.day !== day) {
        const separator = document.createElement('div');
        separator.className = 'message-day';
        separator.dataset.day = day;
        const label = document.createElement('time');
        label.dateTime = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, '0'),
            String(date.getDate()).padStart(2, '0')
        ].join('-');
        label.textContent = day;
        separator.append(label);
        list.append(separator);
    }
    return day;
}

export function fillMessageAvatar(avatar, name, src) {
    if (src) {
        if (avatar.firstElementChild?.getAttribute('src') === src) return;
        const image = document.createElement('img');
        image.alt = '';
        image.dataset.avatarImage = '';
        image.src = src;
        image.addEventListener(
            'error',
            () => {
                if (image.parentElement === avatar) avatar.textContent = name.slice(0, 1).toUpperCase();
            },
            { once: true }
        );
        avatar.replaceChildren(image);
    } else {
        avatar.textContent = name.slice(0, 1).toUpperCase();
    }
}

export function makeMessageRow(authorName, text, sentAt, avatarSrc) {
    const row = document.createElement('article');
    row.className = 'message';
    const avatar = document.createElement('div');
    avatar.className = 'user-avatar message-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    fillMessageAvatar(avatar, authorName, avatarSrc);
    const content = document.createElement('div');
    content.className = 'message-body';
    const meta = document.createElement('div');
    meta.className = 'message-meta';
    const name = document.createElement('strong');
    name.textContent = authorName;
    const timestamp = document.createElement('time');
    timestamp.textContent = dmTime.format(sentAt);
    timestamp.dateTime = new Date(sentAt).toISOString();
    const message = document.createElement('p');
    message.textContent = text;
    meta.append(name, timestamp);
    content.append(meta, message);
    row.append(avatar, content);
    return row;
}
