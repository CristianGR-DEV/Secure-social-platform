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
    addCopyButton(row);
    return row;
}


async function copyMessageText(text) {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
    }
    // El servidor de desarrollo también se usa por HTTP desde el móvil.
    const previous = document.activeElement;
    const field = document.createElement('textarea');
    field.className = 'visually-hidden';
    field.value = text;
    field.readOnly = true;
    document.body.append(field);
    try {
        field.select();
        if (!document.execCommand('copy')) throw new Error('copy');
    } finally {
        field.remove();
        previous?.focus({ preventScroll: true });
    }
}

let activeRow;
function selectRow(row) {
    if (row === activeRow) return;
    activeRow?.classList.remove('show-copy');
    activeRow = row;
    row?.classList.add('show-copy');
}

function addCopyButton(row) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'message-copy';
    function label(value) {
        button.title = value;
        button.setAttribute('aria-label', value);
    }
    label('Copiar mensaje');
    let timer;
    button.addEventListener('click', async () => {
        try {
            await copyMessageText(row.querySelector('.message-body p').textContent);
            button.classList.add('is-copied');
            label('Mensaje copiado');
            clearTimeout(timer);
            timer = setTimeout(() => {
                button.classList.remove('is-copied');
                label('Copiar mensaje');
            }, 1800);
        } catch {
            window.dispatchEvent(new Event('message-copy-failed'));
        }
    });
    row.querySelector('.message-body').append(button);
}

document.querySelectorAll('#sample-channel-messages .message').forEach(addCopyButton);
document.addEventListener('click', event => {
    const row = event.target.closest('.message-list .message, .dm-message-group');
    selectRow(row?.matches('.dm-message-group') ? row.querySelector('.message:not([hidden])') : row);
});
