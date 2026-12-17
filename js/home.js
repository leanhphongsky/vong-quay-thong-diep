/* Home: topic navigation, locked/unlocked topic states, persistent theme and calm entry motion. */
(() => {
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));

  const totalEl = document.getElementById('homeTotalMessages');
  if (totalEl && typeof getTotalMessagesCount === 'function') {
    totalEl.textContent = String(getTotalMessagesCount());
  }

  function renderTopic(topic, isPrimaryFeatured) {
    const locked = typeof isTopicLocked === 'function' ? isTopicLocked(topic) : (!topic.messages || topic.messages.length === 0);
    const featured = Boolean(isPrimaryFeatured && !locked);
    const count = Array.isArray(topic.messages) ? topic.messages.length : 0;
    const topicNumLabel = `CHỦ ĐỀ ${String(topic.num).padStart(2, '0')}`;
    const thumbOne = (!locked && topic.messages[0]) ? getTopicThumbUrl(topic.messages[0], topic) : '';
    const thumbTwo = (!locked && (topic.messages[38] || topic.messages[1])) ? getTopicThumbUrl(topic.messages[38] || topic.messages[1], topic) : '';

    return `<a href="spin.html?topic=${encodeURIComponent(topic.id)}" class="topic-portal-card${featured ? ' is-featured' : ''}${locked ? ' is-locked' : ''}"
      aria-label="${escapeHtml(topic.name)} — ${locked ? 'Tạm khóa, đang cập nhật bộ tranh' : `${count} tranh thông điệp, vào vòng quay`}"
      style="--portal-color:${escapeHtml(topic.color)};--portal-ink-light:${escapeHtml(topic.inkLight)};--portal-ink-dark:${escapeHtml(topic.inkDark)};--portal-soft-light:${escapeHtml(topic.softLight)};--portal-soft-dark:${escapeHtml(topic.softDark)};">
      <div class="topic-card-content">
        <div class="topic-card-top">
          <span class="topic-icon-orb" aria-hidden="true">${Icons.get(topic.icon)}</span>
          <div class="topic-card-badges">
            <span class="topic-card-number">${topicNumLabel}</span>
            ${locked
              ? `<span class="topic-lock-pill">${Icons.get('lock')}<span>Tạm khóa</span></span>`
              : `<span class="topic-open-pill">Đang mở</span>`}
          </div>
        </div>
        <h3 class="topic-card-title">${escapeHtml(topic.name)}</h3>
        <p class="topic-card-tagline">${escapeHtml(topic.tagline)}</p>
        <p class="topic-card-desc">${escapeHtml(topic.description)}</p>
        <div class="topic-card-footer">
          <span class="topic-footer-info">${locked ? 'Đang cập nhật tranh thông điệp' : `${count} tranh thông điệp`}</span>
          <span class="topic-cta-btn">${locked ? `${Icons.get('lock')} <span>Tạm khóa</span>` : 'Vào vòng quay <span aria-hidden="true">↗</span>'}</span>
        </div>
      </div>
      ${(featured && thumbOne && thumbTwo) ? `<div class="featured-art" aria-hidden="true"><img src="${escapeHtml(thumbOne)}" alt="" width="480" height="847" loading="lazy" decoding="async"><img src="${escapeHtml(thumbTwo)}" alt="" width="480" height="847" loading="lazy" decoding="async"></div>` : ''}
    </a>`;
  }

  const topics = getAllTopics();
  const unlockedTopics = topics.filter(t => !(typeof isTopicLocked === 'function' ? isTopicLocked(t) : !t.messages?.length));
  const lockedTopics = topics.filter(t => (typeof isTopicLocked === 'function' ? isTopicLocked(t) : !t.messages?.length));
  const primaryFeatured = unlockedTopics.find(t => t.id === 'tri-tam-khai-sang') || unlockedTopics[0] || null;
  const otherUnlocked = unlockedTopics.filter(t => t !== primaryFeatured);
  const ordered = [primaryFeatured, ...otherUnlocked, ...lockedTopics].filter(Boolean);

  document.getElementById('topicsGrid').innerHTML = ordered.map(t => renderTopic(t, t === primaryFeatured)).join('');
  Icons.renderAll();

  const themeButton = document.getElementById('themeToggleBtn');
  const themeIcon = document.getElementById('themeIcon');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  function syncThemeControl() {
    const dark = document.documentElement.classList.contains('dark');
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.setAttribute('aria-label', dark ? 'Bật giao diện sáng' : 'Bật giao diện tối');
    themeIcon.innerHTML = Icons.get(dark ? 'moon' : 'sun');
    themeMeta?.setAttribute('content', dark ? '#0a0d14' : '#fffdf9');
  }
  syncThemeControl();
  themeButton.addEventListener('click', () => {
    const dark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('vqtd_theme', dark ? 'dark' : 'light'); } catch (_) {}
    syncThemeControl();
  });

  if (typeof window.initBackgroundPaths === 'function') {
    window.initBackgroundPaths('bgPathsCanvas', { count: 18, spread: .95, angle: -8, speed: .4, interactive: false });
  }
  if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.from('.home-hero-copy, .home-hero-art', { opacity: 0, y: 16, duration: .7, stagger: .1, ease: 'power2.out', clearProps: 'opacity,transform' });
  }
})();
