export function initFriendsDirectory(friendView, dmContacts, openChat, showToast) {
    const friendQuery = document.querySelector('#friend-query');
    const feedback = document.querySelector('#friend-feedback');
    const codeHelp = document.querySelector('#friend-code-help');
    const codeTip = document.querySelector('#friend-code-tip');
    function setCodeHelp(open) {
        codeTip.hidden = !open;
        codeHelp.setAttribute('aria-expanded', String(open));
    }
    codeHelp.addEventListener('click', () => setCodeHelp(codeTip.hidden));
    document.addEventListener('click', (event) => {
        if (!codeHelp.contains(event.target) && !codeTip.contains(event.target)) setCodeHelp(false);
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !codeTip.hidden) {
            setCodeHelp(false);
            codeHelp.focus();
        }
    });
    const roster = document.querySelector('#friend-roster');
    const results = friendView.querySelector('.friend-results');
    let showAllFriends = false;
    function renderRoster() {
        const groups = { online: 'En línea', away: 'Ausentes', busy: 'No molestar' };
        if (showAllFriends) groups.offline = 'Desconectados';
        const list = document.createDocumentFragment();
        for (const [status, label] of Object.entries(groups)) {
            const members = [...dmContacts.values()]
                .filter((profile) => profile.status === status)
                .sort((a, b) => a.username.localeCompare(b.username, 'es'));
            if (!members.length) continue;
            const heading = document.createElement('h2');
            heading.textContent = label + ' · ' + members.length;
            list.append(heading);
            for (const profile of members) {
                const row = document
                    .querySelector('#roster-contact')
                    .content.firstElementChild.cloneNode(true);
                row.dataset.rosterId = profile.id;
                row.setAttribute('aria-label', 'Abrir chat con ' + profile.username);
                row.querySelector('img').src = profile.avatar;
                row.querySelector('.presence-dot').classList.add(status);
                row.querySelector('strong').textContent = profile.username;
                row.querySelector('small').textContent =
                    status === 'offline' ? 'Desconectado' : profile.statusLabel;
                list.append(row);
            }
        }
        if (!list.childElementCount) {
            const empty = document.createElement('p');
            empty.textContent = dmContacts.size
                ? 'Ahora mismo no hay amigos activos.'
                : 'Busca a alguien por su nombre para añadir tu primer amigo.';
            list.append(empty);
        }
        roster.replaceChildren(list);
    }
    roster.addEventListener('click', (event) => {
        const id = event.target.closest('[data-roster-id]')?.dataset.rosterId;
        if (id) openChat(id);
    });
    for (const filter of friendView.querySelectorAll('[data-roster-filter]')) {
        filter.addEventListener('click', () => {
            showAllFriends = filter.dataset.rosterFilter === 'all';
            for (const button of friendView.querySelectorAll('[data-roster-filter]'))
                button.setAttribute('aria-pressed', String(button === filter));
            friendQuery.value = '';
            renderRoster();
            filterFriends();
        });
    }
    /* -------------------- Búsqueda por nombre o código -------------------- */

    let searchRevision = 0;
    async function filterFriends() {
        const revision = ++searchRevision;
        const query = friendQuery.value.trim().toLocaleLowerCase('es');
        roster.hidden = Boolean(query);
        results.hidden = !query;
        const tagged = query.includes('#');
        let matchedId = null;
        if (tagged) {
            for (const card of friendView.querySelectorAll('.friend-results .friend-result'))
                card.hidden = true;
            if (!/^.+#[0-9]{6}$/.test(query)) {
                feedback.textContent = 'Escribe el nombre y los seis dígitos del código.';
                return;
            }
            feedback.textContent = 'Buscando…';
            try {
                const response = await fetch('friend-lookup.php', {
                    method: 'POST',
                    body: new URLSearchParams({
                        tag: query,
                        csrf: document.querySelector('#csrf-token').value
                    })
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
            const matches = tagged
                ? card.querySelector('[data-request-to]').dataset.requestTo === matchedId
                : name.includes(query);
            card.hidden = !query || !matches;
            if (!card.hidden) count++;
        }
        feedback.textContent = query ? (count ? 'Resultados · ' + count : 'No se encontraron usuarios.') : '';
    }
    friendQuery.addEventListener('input', filterFriends);
    /* -------------------- Solicitud de amistad -------------------- */

    const inviteDialog = document.querySelector('#friend-invite-dialog');
    const inviteForm = document.querySelector('#friend-invite-form');
    const inviteCode = document.querySelector('#invite-code');
    const inviteError = document.querySelector('#invite-error');
    const inviteSubmit = inviteForm.querySelector('[type="submit"]');
    let inviteTarget;
    friendView.addEventListener('click', (event) => {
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
    inviteDialog.addEventListener('close', () => {
        inviteForm.reset();
        inviteTarget = null;
    });
    inviteForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const button = inviteTarget;
        if (!button || inviteSubmit.disabled) return;
        inviteSubmit.disabled = true;
        inviteError.textContent = '';
        try {
            const response = await fetch('friend-request.php', {
                method: 'POST',
                body: new URLSearchParams({
                    target: button.dataset.requestTo,
                    code: inviteCode.value,
                    csrf: document.querySelector('#csrf-token').value
                })
            });
            if (!response.ok)
                throw new Error(
                    response.status === 422
                        ? 'El código no coincide. Pídele a esa persona que lo compruebe.'
                        : response.status === 429
                          ? 'Demasiados intentos. Espera un minuto.'
                          : 'No se pudo enviar la solicitud.'
                );
            const result = await response.json();
            button.disabled = true;
            button.textContent = result.friends
                ? 'Amigos'
                : result.incoming
                  ? 'Solicitud recibida'
                  : 'Solicitud enviada';
            if (button === inviteTarget) inviteDialog.close();
            showToast(button.textContent);
        } catch (error) {
            if (inviteTarget === button) {
                inviteError.textContent = error.message;
                inviteCode.select();
            }
        } finally {
            inviteSubmit.disabled = false;
        }
    });

    function resetSearch() {
        friendQuery.value = '';
        filterFriends();
    }
    return { renderRoster, resetSearch };
}
