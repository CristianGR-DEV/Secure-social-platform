export async function chatRequest(params) {
    const response = await fetch('chat-history.php', {
        method: 'POST',
        body: new URLSearchParams({ csrf: document.querySelector('#csrf-token').value, ...params })
    });
    if (!response.ok) throw new Error('No se pudo acceder al historial.');
    return response.json();
}

const pendingSends = new Set();
const retries = new Map();
export function bindMessageForm(formId, getTarget, onSaved, onError) {
    const form = document.getElementById(formId);
    const input = form.elements.message;
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const target = getTarget();
        const text = input.value.trim();
        if (!target || !text) return;
        const key = JSON.stringify(target);
        if (pendingSends.has(key)) return;
        pendingSends.add(key);
        const retry = retries.get(key);
        const id =
            retry?.text === text
                ? retry.id
                : Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
                      n.toString(16).padStart(2, '0')
                  ).join('');
        retries.set(key, { text, id });
        try {
            const { message } = await chatRequest({
                ...target,
                action: 'send',
                text,
                id,
                zone: Intl.DateTimeFormat().resolvedOptions().timeZone
            });
            retries.delete(key);
            if (JSON.stringify(getTarget()) === key && input.value.trim() === text) input.value = '';
            onSaved(target, message);
        } catch {
            onError('No se pudo confirmar el envío. Vuelve a intentarlo.');
        } finally {
            pendingSends.delete(key);
        }
    });
}
