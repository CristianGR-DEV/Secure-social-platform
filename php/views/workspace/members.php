<?php
if (!isset($account)) {
    http_response_code(404);
    exit();
}
?>
<aside class="member-sidebar" id="member-sidebar" aria-label="Miembros del servidor">
    <section id="server-members">
        <h2>En línea — <?= count($publicMembers) + 2 ?></h2>
        <div class="member-group-label">Administradores — 1</div>
        <div class="member-row">
            <span class="user-avatar small-avatar lavender">L</span>
            <span>
                <strong>Luna</strong>
                <small>Administradora</small>
            </span>
            <i class="online-dot"></i>
        </div>
        <div class="member-group-label">Miembros — <?= count($publicMembers) + 1 ?></div>
        <div class="member-row">
            <span class="user-avatar small-avatar mint">M</span>
            <span>
                <strong>Marcos</strong>
                <small>En línea</small>
            </span>
            <i class="online-dot"></i>
        </div>
        <?php foreach ($publicMembers as $member): ?>
            <?php $profileCardData = $member; unset($profileCardData['id']); $publicProfileJson = json_encode($profileCardData, JSON_UNESCAPED_UNICODE | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_TAG | JSON_HEX_AMP); ?>
            <button
                class="member-row profile-member-button"
                type="button"
                data-user-profile="<?= h($publicProfileJson === false ? '{}' : $publicProfileJson) ?>"
                <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'data-current-profile-card' : '' ?>
                aria-label="Ver perfil de <?= h($member['username']) ?>"
            >
                <span class="user-avatar small-avatar" <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'data-self-avatar' : '' ?>>
                    <?php if (($member['id'] ?? '') === ($account['id'] ?? null) && !$member['hasCustomAvatar']): ?>
                        <span data-avatar-initial><?= h($member['initial']) ?></span>
                    <?php elseif (!$member['hasCustomAvatar']): ?><?= h($member['initial']) ?><?php endif; ?>
                    <img <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'data-avatar-image' : '' ?> src="<?= h($member['avatar']) ?>" alt="" <?= $member['hasCustomAvatar'] ? '' : 'hidden' ?> />
                </span>
                <span>
                    <strong <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'data-current-username' : '' ?>><?= h($member['username']) ?></strong>
                    <small <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'data-current-presence-label' : '' ?>><?= h($member['statusLabel']) ?></small>
                </span>
                <i class="online-dot <?= h($member['statusClass']) ?> <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'user-current-presence-dot' : '' ?>" <?= ($member['id'] ?? '') === ($account['id'] ?? null) ? 'data-current-presence-dot' : '' ?>></i>
            </button>
        <?php endforeach; ?>
    </section>
</aside>
