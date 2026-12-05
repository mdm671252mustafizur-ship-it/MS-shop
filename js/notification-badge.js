(() => {
  const storageKey = 'msshop-notifications';
  const badges = document.querySelectorAll('[data-unread-notifications]');

  function updateBadges() {
    let items;
    try {
      items = JSON.parse(localStorage.getItem(storageKey));
    } catch {
      items = null;
    }

    // Notifications use unread sample items until the user has a saved list.
    const hasUnread = Array.isArray(items)
      ? items.some(item => item?.unread === true)
      : true;

    badges.forEach(badge => badge.classList.toggle('is-visible', hasUnread));
  }

  updateBadges();
  window.addEventListener('storage', event => {
    if (event.key === storageKey) updateBadges();
  });
  window.addEventListener('msshop-notifications-change', updateBadges);
})();
