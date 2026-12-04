export function initChatWallpaper(dmChat, accountId, getActiveContact) {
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
            }).catch((error) => {
                wallpaperDatabase = null;
                throw error;
            });
        }
        const db = await wallpaperDatabase;
        const key = [accountId, contact];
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
            if (revision === wallpaperRevision && contact === getActiveContact()) displayWallpaper(file);
        } catch {
            /* El chat puede abrirse aunque el almacenamiento local esté bloqueado. */
        }
    }

    async function changeWallpaper(file) {
        const contact = getActiveContact();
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
                } finally {
                    URL.revokeObjectURL(url);
                }
                if (revision !== wallpaperRevision || contact !== getActiveContact()) return;
            }
            await wallpaperRecord(contact, file ? 'put' : 'delete', file);
            if (revision === wallpaperRevision && contact === getActiveContact()) displayWallpaper(file);
        } catch {
            if (revision === wallpaperRevision)
                wallpaperStatus.textContent = 'No se pudo guardar el fondo. Prueba con otra imagen.';
        }
    }

    wallpaperFile.addEventListener('change', () => {
        const file = wallpaperFile.files[0];
        wallpaperFile.value = '';
        if (file) changeWallpaper(file);
    });
    removeWallpaper.addEventListener('click', () => changeWallpaper(null));

    return loadWallpaper;
}
