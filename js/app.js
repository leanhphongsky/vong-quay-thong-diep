// ── BIẾN TOÀN CỤC & TRẠNG THÁI ──
let currentUser = null;
let activeTab = 'spin';
let tabTransitioning = false;
let queuedTab = null;
let currentMessageId = null;
let currentRecordDate = getTodayStr();
let selectedLibCategory = 'all';
let libSearchText = '';
let toastTimeout = null;

// ── TÙY BIẾN HÌNH NỀN (BACKGROUND CHANGER) ──
let pathsInstance = null;
let rainGlassInstance = null;
let currentBgChoice = localStorage.getItem('vqtd_bg_choice') || 'paths';

function initBackgroundEngine() {
  // 1. Khởi tạo Background Paths
  pathsInstance = window.initBackgroundPaths('bgPathsCanvas', {
    count: 18,
    spread: 0.95,
    angle: -8,
    speed: 0.35,
    interactive: true
  });

  // 2. Khởi tạo Rain Glass (nếu đã chọn)
  if (currentBgChoice === 'rainglass') {
    applyBgChoice('rainglass');
  } else {
    applyBgChoice('paths');
  }
}

function switchActiveBg(choice) {
  currentBgChoice = choice;
  localStorage.setItem('vqtd_bg_choice', choice);
  applyBgChoice(choice);
  showToast(choice === 'rainglass' ? 'Đã đổi nền Mưa Kính Mờ' : 'Đã đổi nền Dải Lụa Vũ Trụ');
}

function applyBgChoice(choice) {
  const pathsWrap = document.getElementById('bgPathsWrap');
  const rainWrap = document.getElementById('rainGlassWrap');
  const btnPaths = document.getElementById('bgChoicePaths');
  const btnRain = document.getElementById('bgChoiceRain');

  document.body.classList.toggle('rainglass-active', choice === 'rainglass');
  if (choice === 'rainglass') {
    pathsInstance?.pause();
    rainGlassInstance?.resume();
    if (pathsWrap) pathsWrap.style.display = 'none';
    if (rainWrap) {
      rainWrap.style.display = 'block';
      rainWrap.style.pointerEvents = 'auto'; // Cho phép lau kính
    }
    if (!rainGlassInstance && window.initRainGlassBackground) {
      rainGlassInstance = window.initRainGlassBackground('rainGlassCanvas', {
        rain: 0.65,
        interactive: true
      });
    }
    if (btnRain) {
      btnRain.style.borderColor = 'var(--accent)';
      btnRain.style.borderWidth = '2px';
      btnRain.style.fontWeight = '800';
    }
    if (btnPaths) {
      btnPaths.style.borderColor = 'var(--border)';
      btnPaths.style.borderWidth = '1.5px';
      btnPaths.style.fontWeight = '600';
    }
  } else {
    rainGlassInstance?.pause();
    pathsInstance?.resume();
    if (rainWrap) {
      rainWrap.style.display = 'none';
      rainWrap.style.pointerEvents = 'none';
    }
    if (pathsWrap) pathsWrap.style.display = 'block';
    if (btnPaths) {
      btnPaths.style.borderColor = 'var(--accent)';
      btnPaths.style.borderWidth = '2px';
      btnPaths.style.fontWeight = '800';
    }
    if (btnRain) {
      btnRain.style.borderColor = 'var(--border)';
      btnRain.style.borderWidth = '1.5px';
      btnRain.style.fontWeight = '600';
    }
  }
}

initBackgroundEngine();

// ── 2. TOAST NOTIFICATION ──
function showToast(text) {
  const el = document.getElementById('toastNotification');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => el.classList.remove('show'), 2300);
}

// ── 3. THEME SWITCHER (Light / Dark) ──
function initTheme() {
  const savedTheme = localStorage.getItem('vqtd_theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(savedTheme);

  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    const isDark = document.documentElement.classList.contains('dark');
    const next = isDark ? 'light' : 'dark';
    applyTheme(next);
    showToast(next === 'dark' ? 'Đã bật chế độ Đêm tĩnh mịch' : 'Đã bật chế độ Ngày an lành');
  });
}

function applyTheme(theme) {
  const themeIcon = document.getElementById('themeIcon');
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
    if (themeIcon) themeIcon.innerHTML = Icons.get('moon', 'svg-icon-md');
  } else {
    document.documentElement.classList.remove('dark');
    if (themeIcon) themeIcon.innerHTML = Icons.get('sun', 'svg-icon-md');
  }
  localStorage.setItem('vqtd_theme', theme);
  if (typeof drawWheel === 'function') drawWheel(currentRotationAngle);
  if (activeTab === 'library') renderLibrary();
}

// ── 4. ZEN BREATHE GUIDE (Hít thở sâu & Lắng đọng) ──
let isBreathing = false;
function triggerZenBreathe() {
  if (isBreathing) return;
  isBreathing = true;
  const textEl = document.getElementById('breatheText');
  const orbEl = document.querySelector('.zen-breathe-orb');
  sounds.playSingingBowl();

  if (window.AppAnimations && typeof AppAnimations.triggerBreatheCycle === 'function') {
    AppAnimations.triggerBreatheCycle(orbEl, textEl, () => {
      isBreathing = false;
      setTimeout(() => {
        if (textEl) textEl.textContent = 'Hít sâu và lắng đọng tâm trí (4s)';
      }, 3500);
    });
  } else {
    textEl.textContent = 'Hít vào thật sâu... (4s)';
    setTimeout(() => { textEl.textContent = 'Giữ lại sự bình an... (4s)'; }, 4000);
    setTimeout(() => { textEl.textContent = 'Thở ra nhẹ nhàng, thả lỏng mọi âu lo... (4s)'; }, 8000);
    setTimeout(() => {
      textEl.textContent = 'Tâm bạn đã sẵn sàng đón nhận chỉ dẫn.';
      isBreathing = false;
      setTimeout(() => { textEl.textContent = 'Hít sâu và lắng đọng tâm trí (4s)'; }, 3500);
    }, 12000);
  }
}

// ── 5. SPA TAB SWITCHING VỚI KOKONUT MORPHIC NAVBAR ──
function updateMorphicNav(tabId) {
  document.querySelectorAll('.top-nav [data-tab]').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tabId);
    b.setAttribute('aria-current', b.dataset.tab === tabId ? 'page' : 'false');
  });
  const nav = document.getElementById('morphicNavbar');
  const indicator = document.getElementById('morphicNavIndicator');
  if (!nav || !indicator) return;

  const activeBtn = nav.querySelector(`.morphic-nav-item[data-tab="${tabId}"]`);
  if (!activeBtn) return;

  nav.querySelectorAll('.morphic-nav-item').forEach(b => b.classList.remove('active'));
  activeBtn.classList.add('active');

  const navRect = nav.getBoundingClientRect();
  const btnRect = activeBtn.getBoundingClientRect();
  const left = btnRect.left - navRect.left;
  const width = btnRect.width;

  if (window.gsap) {
    gsap.to(indicator, {
      left: left,
      width: width,
      opacity: 1,
      duration: 0.42,
      ease: 'elastic.out(1, 0.75)'
    });
  } else {
    indicator.style.left = `${left}px`;
    indicator.style.width = `${width}px`;
    indicator.style.opacity = '1';
  }
}

function getViewId(tabId) {
  if (tabId === 'library') return 'viewLibrary';
  if (tabId === 'chill') return 'viewChill';
  return 'viewSpin';
}

function switchTab(tabId) {
  const validTabs = ['spin', 'library', 'chill'];
  if (!validTabs.includes(tabId)) tabId = 'spin';
  if (tabTransitioning) { queuedTab = tabId; return; }
  if (tabId === activeTab && document.getElementById(getViewId(tabId))?.classList.contains('active')) return;
  tabTransitioning = true;
  const prevTab = activeTab;
  activeTab = tabId;

  const currentPanel = document.getElementById(getViewId(prevTab));
  const targetPanel = document.getElementById(getViewId(tabId));

  const finalize = () => {
    window.location.hash = tabId;
    updateMorphicNav(tabId);
    if (tabId === 'library') renderLibrary();
    if (tabId === 'chill') renderChillView();
    document.querySelectorAll('.view-panel').forEach(panel => panel.classList.toggle('active', panel === targetPanel));
    tabTransitioning = false;
    if (queuedTab) { const next = queuedTab; queuedTab = null; switchTab(next); }
  };

  if (window.AppAnimations && typeof AppAnimations.animateViewTransition === 'function') {
    AppAnimations.animateViewTransition(currentPanel, targetPanel, finalize);
  } else {
    document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));
    if (targetPanel) targetPanel.classList.add('active');
    finalize();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('resize', () => {
  updateMorphicNav(activeTab);
  if (typeof drawWheel === 'function') {
    drawWheel(currentRotationAngle);
  }
});

// ── 6. DRAWER BOTTOM SHEET (Thêm) ──
const AVATAR_GLYPHS = ['astrolabe', 'compass', 'wisdomLotus', 'loveRadiant', 'disciplineFlame', 'flowWave', 'sparkles', 'badgeSun', 'badgeMoon', 'badgeStar'];
let currentAvatarGlyph = localStorage.getItem('vqtd_avatar_glyph') || 'astrolabe';

function openDrawer() {
  const backdrop = document.getElementById('drawerBackdrop');
  if (window.AppAnimations && typeof AppAnimations.openDrawer === 'function') {
    AppAnimations.openDrawer(backdrop, '.drawer-sheet');
  } else {
    backdrop.classList.add('show');
    document.body.style.overflow = 'hidden';
  }
  renderDrawerBadges();
  syncDrawerProfile();
  syncAdminVisibility();
}

function closeDrawer(e) {
  if (e && e.target !== document.getElementById('drawerBackdrop') && !e.target.closest('.icon-btn')) {
    return;
  }
  const backdrop = document.getElementById('drawerBackdrop');
  if (window.AppAnimations && typeof AppAnimations.closeDrawer === 'function') {
    AppAnimations.closeDrawer(backdrop, '.drawer-sheet', () => updateMorphicNav(activeTab));
  } else {
    backdrop.classList.remove('show');
    document.body.style.overflow = '';
    updateMorphicNav(activeTab);
  }
}

function cycleAvatarGlyph() {
  const idx = AVATAR_GLYPHS.indexOf(currentAvatarGlyph);
  const nextIdx = (idx + 1) % AVATAR_GLYPHS.length;
  currentAvatarGlyph = AVATAR_GLYPHS[nextIdx];
  localStorage.setItem('vqtd_avatar_glyph', currentAvatarGlyph);
  syncDrawerProfile();
  sounds.playWaxCrack();
  showToast('Đã đổi biểu tượng ấn chứng tâm thức!');
}

function syncDrawerProfile() {
  const name = currentUser?.name || 'Lữ Khách Bình An';
  document.getElementById('drawerUserName').textContent = name;
  document.getElementById('drawerUserEmail').textContent = currentUser?.email || 'Tài khoản khách';
  
  const avatarBubble = document.getElementById('profileAvatarDisplay');
  if (avatarBubble) avatarBubble.innerHTML = Icons.get(currentAvatarGlyph, 'svg-icon-xl');
  const topAvatar = document.getElementById('topAvatarIcon');
  if (topAvatar) topAvatar.innerHTML = Icons.get(currentAvatarGlyph, 'svg-icon-md');

  const cloudBadge = document.getElementById('drawerCloudBadge');
  const cloudSyncSub = document.getElementById('drawerCloudSyncSub');
  const cloudPill = document.getElementById('drawerCloudAutoPill');
  const isCloudUser = currentUser && currentUser.id && currentUser.id !== 'guest';

  if (cloudBadge) {
    if (isCloudUser) {
      cloudBadge.className = 'cloud-status-badge is-connected';
      cloudBadge.innerHTML = '<span class="cloud-dot"></span> <span>Đã kết nối</span>';
    } else {
      cloudBadge.className = 'cloud-status-badge is-guest';
      cloudBadge.innerHTML = '<span class="cloud-dot amber"></span> <span>Chế độ Khách (Lưu trên máy) · <a href="login.html">Đăng nhập lưu Cloud</a></span>';
    }
  }

  if (cloudSyncSub) {
    cloudSyncSub.textContent = isCloudUser 
      ? `Tự động lưu trữ trên Cloud cho ${currentUser.email || currentUser.name}` 
      : 'Dữ liệu lưu trên máy. Đăng nhập để tự động lưu trên Cloud';
  }

  if (cloudPill) {
    cloudPill.style.display = isCloudUser ? 'inline-flex' : 'none';
  }
}

async function autoSyncCloudData() {
  if (!currentUser || !currentUser.id || currentUser.id === 'guest') return;
  try {
    await syncDataFromSupabase(currentUser.id);
    refreshStatsStrip();
    if (!isWheelSpinning && !document.querySelector('.ritual-modal-layer.show, .story-preview-modal.show, #customShareModal.show')) checkTodaySpinStatus();
  } catch (_) {}
}

async function editUserName() {
  const current = currentUser?.name || '';
  const newName = prompt('Nhập tên hiển thị mới của bạn:', current);
  if (newName && newName.trim() && newName.trim() !== current) {
    currentUser.name = newName.trim();
    saveUser(currentUser);
    syncDrawerProfile();
    showToast('Đã cập nhật tên thành công!');
  }
}

// ── 7. KHỞI CHẠY TRANG ──
// ── 7B. HỆ THỐNG 7 CHỦ ĐỀ VÒNG QUAY NĂNG LƯỢNG ──
let activeTopic = (typeof getCurrentTopic === 'function') ? getCurrentTopic() : null;

function isActiveTopicLocked(topic = activeTopic) {
  if (typeof isTopicLocked === 'function') return isTopicLocked(topic);
  return !topic || !Array.isArray(topic.messages) || topic.messages.length === 0;
}

function switchToUnlockedTopic() {
  const unlocked = (typeof getFirstUnlockedTopic === 'function')
    ? getFirstUnlockedTopic()
    : (typeof getTopic === 'function' ? getTopic('tri-tam-khai-sang') : null);
  if (unlocked) selectTopic(unlocked.id);
}

function initTopicSystem() {
  if (typeof getCurrentTopic === 'function') {
    activeTopic = getCurrentTopic();
  }
  renderTopicSelectorPills();
  if (activeTopic) {
    applyTopicTheme(activeTopic);
  }
}

function renderTopicSelectorPills() {
  const wrap = document.getElementById('topicPillsWrap');
  if (!wrap || typeof getAllTopics !== 'function') return;
  const topics = getAllTopics();
  wrap.innerHTML = topics.map(t => {
    const isActive = activeTopic && t.id === activeTopic.id;
    const locked = isActiveTopicLocked(t);
    return `
      <button class="topic-pill-btn ${isActive ? 'active' : ''} ${locked ? 'is-locked' : ''}" 
              data-topic-id="${t.id}"
              onclick="selectTopic('${t.id}')"
              style="--btn-color:${t.color};--btn-glow:${t.glowColor};"
              title="${t.name} (${locked ? 'Tạm khóa — Đang cập nhật tranh' : `${t.messages.length} tranh thông điệp`})">
        <span class="topic-pill-dot" style="background:${t.color};"></span>
        <span>${t.name}</span>
        ${locked ? `<span class="topic-pill-lock" aria-hidden="true">${Icons.get('lock', 'svg-icon-xs')}</span>` : ''}
      </button>
    `;
  }).join('');
}

function selectTopic(topicId) {
  if (typeof getTopic !== 'function' || isWheelSpinning) return;
  const topic = getTopic(topicId);
  if (!topic) return;
  activeTopic = topic;
  if (typeof setCurrentTopic === 'function') {
    setCurrentTopic(topic.id);
  }

  if (window.history && window.history.replaceState) {
    const url = new URL(window.location);
    url.searchParams.set('topic', topic.id);
    window.history.replaceState({}, '', url);
  }

  applyTopicTheme(topic);
  updateTopicPillsUI();
  drawWheel(currentRotationAngle);
  checkTodaySpinStatus();
  refreshStatsStrip();
  if (typeof renderLibrary === 'function') {
    renderLibrary();
  }

  sounds.playClick();
  showToast(isActiveTopicLocked(topic) ? `${topic.name}: Tạm khóa (đang cập nhật tranh)` : `Vòng Quay: ${topic.name}`);
}

function updateTopicPillsUI() {
  document.querySelectorAll('.topic-pill-btn').forEach(btn => {
    const tId = btn.getAttribute('data-topic-id');
    const isActive = activeTopic && tId === activeTopic.id;
    btn.classList.toggle('active', isActive);
    if (isActive) {
      btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  });
}

function applyTopicTheme(topic) {
  if (!topic) return;
  const locked = isActiveTopicLocked(topic);
  const root = document.documentElement;
  root.style.setProperty('--hero-glow', topic.glowColor);
  root.setAttribute('data-topic', topic.id);
  document.querySelectorAll('[data-topic-id]').forEach(b => b.setAttribute('aria-pressed', b.dataset.topicId === topic.id ? 'true' : 'false'));

  document.body.className = document.body.className.replace(/\btopic-[a-z0-9-]+\b/g, '').trim();
  document.body.classList.add(`topic-${topic.id}`);

  document.title = `${topic.name}${locked ? ' (Tạm khóa)' : ''} — Vòng Quay Thông Điệp Sống`;

  const eyebrow = document.getElementById('topicEyebrow');
  if (eyebrow) eyebrow.textContent = locked ? 'Chủ đề tạm khóa · Đang cập nhật bộ tranh' : 'Một khoảng lặng cho hôm nay';

  const heroNameSpan = document.getElementById('topicNameSpan');
  if (heroNameSpan) {
    heroNameSpan.textContent = topic.shortName || topic.name;
    heroNameSpan.style.color = 'var(--accent-ink)';
  }

  const heroDesc = document.getElementById('topicHeroDesc');
  if (heroDesc) heroDesc.textContent = topic.tagline;

  const lockedTitle = document.getElementById('topicLockedTitle');
  if (lockedTitle) lockedTitle.textContent = `${topic.name} đang tạm khóa`;

  const unlockedTopic = (typeof getFirstUnlockedTopic === 'function') ? getFirstUnlockedTopic() : null;
  const switchLabel = document.getElementById('btnSwitchUnlockedLabel');
  if (switchLabel && unlockedTopic) {
    switchLabel.textContent = `Quay ${unlockedTopic.name} (${unlockedTopic.messages.length} tranh)`;
  }

  const energySection = document.getElementById('energyPillsSection');
  if (energySection) energySection.style.display = locked ? 'none' : '';

  const libTitle = document.getElementById('libTopicTitle');
  if (libTitle) {
    libTitle.textContent = locked ? `${topic.name} — Tạm Khóa` : `${topic.messages.length} Tranh ${topic.shortName}`;
  }

  const libTotalText = document.getElementById('libProgressTotalText');
  if (libTotalText) libTotalText.textContent = topic.messages.length;

  const filterAllBtn = document.getElementById('libFilterAllBtn');
  if (filterAllBtn) filterAllBtn.textContent = `Tất cả (${topic.messages.length})`;

  const statTotalTopicCount = document.getElementById('statTotalTopicCount');
  if (statTotalTopicCount) statTotalTopicCount.textContent = topic.messages.length;

  updatePointerPinColor(topic);
}

function updatePointerPinColor(topic) {
  const pinGrad = document.getElementById('breguetGoldPin');
  if (!pinGrad) return;
  const stops = pinGrad.querySelectorAll('stop');
  if (stops.length >= 4) {
    stops[0].setAttribute('stop-color', topic.secondaryColor || '#FFE8A3');
    stops[1].setAttribute('stop-color', topic.color || '#E5A638');
    stops[2].setAttribute('stop-color', topic.color || '#C27A1A');
    stops[3].setAttribute('stop-color', '#121622');
  }
}

async function initApp() {
  Icons.renderAll();
  initTheme();
  initTopicSystem();

  if (window.AppAnimations && typeof AppAnimations.init === 'function') {
    AppAnimations.init();
  }

  currentUser = await getCurrentUser();
  if (!currentUser) {
    // Tự động khởi tạo phiên Khách để người dùng trải nghiệm quay ngay mà không bị chặn điều hướng
    currentUser = { id: 'guest', name: 'Người Bạn Bình An', email: '' };
    saveLocalUser(currentUser);
  }

  syncDrawerProfile();
  await syncAdminVisibility();

  if (currentUser.id && currentUser.id !== 'guest') {
    try {
      await syncDataFromSupabase(currentUser.id);
    } catch (_) {}
  }

  const hr = new Date().getHours();
  const greeting = hr < 12 ? 'Buổi Sáng' : hr < 18 ? 'Buổi Chiều' : 'Buổi Tối';
  const greetingEl = document.getElementById('greetingTime');
  if (greetingEl) greetingEl.textContent = greeting;
  
  const viDateStr = new Date().toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const todayDateEl = document.getElementById('todayDateStr');
  if (todayDateEl) todayDateEl.textContent = viDateStr;

  drawWheel(0);
  refreshStatsStrip();
  checkTodaySpinStatus();
  initMusicBarUI();

  if (window.location.hash === '#library') {
    switchTab('library');
  } else if (window.location.hash === '#chill') {
    switchTab('chill');
  } else if (window.location.hash === '#profile' || window.location.hash === '#settings') {
    setTimeout(openDrawer, 300);
  }

  setTimeout(() => updateMorphicNav(activeTab), 150);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => updateMorphicNav(activeTab));
  }
  initHoloTilt();

  // Tự động đồng bộ dữ liệu ngầm khi người dùng quay lại tab
  window.addEventListener('focus', () => {
    autoSyncCloudData();
  });
}

// ── 8. STATS STRIP ──
function refreshStatsStrip() {
  const topicId = activeTopic ? activeTopic.id : 'tri-tam-khai-sang';
  const history = getHistory().filter(h => h.topicId === topicId);
  const streak = getStreak();
  const totalCards = activeTopic ? activeTopic.messages.length : 66;
  const unique = totalCards > 0 ? uniqueMessagesCount(topicId) : 0;

  document.getElementById('statTotalSpins').textContent = history.length;
  document.getElementById('statUnlockedCount').textContent = unique;
  document.getElementById('statStreakDays').textContent = streak.count;

  const libText = document.getElementById('libProgressText');
  if (libText) libText.textContent = unique;
  const libProgTotal = document.getElementById('libProgressTotalText');
  if (libProgTotal) libProgTotal.textContent = totalCards;
  const libFill = document.getElementById('libProgressBarFill');
  if (libFill) libFill.style.width = totalCards > 0 ? (Math.min(100, ((unique / totalCards) * 100)).toFixed(1) + '%') : '0%';
}

// ── 9. KIỂM TRA LƯỢT QUAY HÔM NAY & TRẠNG THÁI KHÓA CHỦ ĐỀ ──
function checkTodaySpinStatus() {
  const topicId = activeTopic ? activeTopic.id : null;
  const locked = isActiveTopicLocked();
  const spinBtnWrapper = document.getElementById('spinBtnWrapper');
  const alreadySpunBox = document.getElementById('alreadySpunBox');
  const lockedBox = document.getElementById('topicLockedBox');
  const breathePill = document.getElementById('zenBreathePill');
  const statsStrip = document.getElementById('statsInlineStrip');
  const discWrap = document.getElementById('wheelDiscWrap');
  const arena = document.querySelector('.wheel-arena');

  if (locked) {
    currentMessageId = null;
    clearInterval(countdownIntervalId);
    if (spinBtnWrapper) spinBtnWrapper.style.display = 'none';
    if (alreadySpunBox) alreadySpunBox.classList.remove('show');
    if (lockedBox) lockedBox.style.display = 'block';
    if (breathePill) breathePill.style.display = 'none';
    if (statsStrip) statsStrip.style.display = 'none';
    if (arena) arena.classList.remove('already-spun-mode');
    if (discWrap) {
      discWrap.classList.add('is-locked');
      discWrap.setAttribute('aria-disabled', 'true');
      discWrap.style.cursor = 'not-allowed';
      discWrap.title = 'Chủ đề này tạm khóa vì chưa có tranh thông điệp';
    }
    setTimeout(() => drawWheel(currentRotationAngle), 50);
    return;
  }

  if (lockedBox) lockedBox.style.display = 'none';
  if (breathePill) breathePill.style.display = '';
  if (statsStrip) statsStrip.style.display = '';
  if (discWrap) {
    discWrap.classList.remove('is-locked');
    discWrap.removeAttribute('aria-disabled');
    discWrap.style.cursor = 'pointer';
    discWrap.title = 'Chạm vào vòng quay để đón nhận thông điệp';
  }

  const todayRecord = getTodaySpin(topicId);
  if (todayRecord) {
    currentMessageId = todayRecord.messageId;
    const msg = getMessageById(todayRecord.messageId, topicId);

    spinBtnWrapper.style.display = 'none';
    alreadySpunBox.classList.add('show');
    if (arena) arena.classList.add('already-spun-mode');
    setTimeout(() => drawWheel(currentRotationAngle), 50);

    const thumbImg = document.getElementById('todayThumbImg');
    if (thumbImg && msg) {
      thumbImg.style.display = 'block';
      thumbImg.src = typeof getTopicThumbUrl === 'function'
        ? getTopicThumbUrl(msg, activeTopic)
        : `images/topics/${activeTopic.id}/thumbs/${String(msg.id).padStart(2, '0')}.webp`;
    }
    document.getElementById('todayMsgTitle').textContent = msg?.name || 'Thông Điệp';
    document.getElementById('todayMsgQuote').textContent = `"${msg?.desc || ''}"`;

    startCountdownTimer();
  } else {
    currentMessageId = null;
    clearInterval(countdownIntervalId);
    spinBtnWrapper.style.display = 'block';
    alreadySpunBox.classList.remove('show');
    if (arena) arena.classList.remove('already-spun-mode');
    setTimeout(() => drawWheel(currentRotationAngle), 50);
  }
}

let countdownIntervalId = null;
let countdownDate = getTodayStr();
function startCountdownTimer() {
  clearInterval(countdownIntervalId);
  countdownDate = getTodayStr();
  function tick() {
    const remaining = secondsUntilMidnight();
    const h = Math.floor(remaining / 3600);
    const m = Math.floor((remaining % 3600) / 60);
    const s = remaining % 60;
    document.getElementById('countdownTimer').textContent =
      `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    if (getTodayStr() !== countdownDate) { clearInterval(countdownIntervalId); checkTodaySpinStatus(); refreshStatsStrip(); }
  }
  tick();
  countdownIntervalId = setInterval(tick, 1000);
}

// ── 10. VẼ VÒNG QUAY LA BÀN THIÊN VĂN SACRED ASTROLABE (HIGH-DPI) ──
const canvas = document.getElementById('spinCanvas');
const ctx = canvas.getContext('2d');
const SEGMENTS = 12;

const SEGMENT_RUNES = ['✦', '✧', '☽', '☼', '♃', '♄', '☿', '♀', '♂', '★', '❂', '◈'];
const SEGMENT_LABELS = ['BÌNH AN', 'TRÍ TUỆ', 'HY VỌNG', 'CHỮA LÀNH', 'DỒI DÀO', 'TÌNH YÊU',
                        'KỶ LUẬT', 'BỀN BỈ', 'KHAI SÁNG', 'CHÁNH NIỆM', 'THONG DONG', 'PHÚC LẠC'];

let currentRotationAngle = 0;
let isWheelSpinning = false;
let lastSegmentIndex = -1;

function drawWheel(angle, highlightSegIndex = -1) {
  const container = document.getElementById('wheelDiscWrap');
  const clientW = container ? container.clientWidth : 360;
  const dpr = Math.max(window.devicePixelRatio || 1, 2);
  const size = clientW > 100 ? clientW : 360;

  if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
    canvas.width = size * dpr;
    canvas.height = size * dpr;
  }

  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const runes = (activeTopic && activeTopic.runes) ? activeTopic.runes : SEGMENT_RUNES;
  const labels = (activeTopic && activeTopic.segmentLabels) ? activeTopic.segmentLabels : SEGMENT_LABELS;
  const topicColor = activeTopic ? activeTopic.color : '#DDA73A';
  const topicSecondary = activeTopic ? activeTopic.secondaryColor : '#FDE68A';

  const CX = (size * dpr) / 2;
  const CY = (size * dpr) / 2;
  const R = (size * 0.46) * dpr;
  const s = (size / 360) * dpr;
  const isDark = document.documentElement.classList.contains('dark');
  const segAngle = (Math.PI * 2) / SEGMENTS;

  // ── Outer Celestial Border Ring ──
  ctx.beginPath();
  ctx.arc(CX, CY, R + 9 * s, 0, Math.PI * 2);
  ctx.fillStyle = isDark ? '#080A10' : '#EDE4D4';
  ctx.shadowColor = isDark ? (activeTopic?.glowColor || 'rgba(221, 167, 58, 0.45)') : 'rgba(0, 0, 0, 0.12)';
  ctx.shadowBlur = 18 * s;
  ctx.fill();
  // Only the outer rim casts a shadow; 360 blurred ticks are expensive.
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';

  // Outer Bevel (Tông màu chủ đề)
  ctx.beginPath();
  ctx.arc(CX, CY, R + 8 * s, 0, Math.PI * 2);
  ctx.strokeStyle = isDark ? topicSecondary : topicColor;
  ctx.lineWidth = 2 * s;
  ctx.stroke();

  // ── 360-degree Astronomical Chrono Ticks ──
  ctx.save();
  for (let deg = 0; deg < 360; deg++) {
    const rad = angle + (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMedium = deg % 5 === 0;
    const tickLen = (isMajor ? 10 : isMedium ? 6 : 3) * s;
    const rOuter = R + 4.5 * s;
    const rInner = rOuter - tickLen;

    const x1 = CX + Math.cos(rad) * rInner;
    const y1 = CY + Math.sin(rad) * rInner;
    const x2 = CX + Math.cos(rad) * rOuter;
    const y2 = CY + Math.sin(rad) * rOuter;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = isMajor
      ? (isDark ? topicSecondary : topicColor)
      : isMedium
        ? (isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.35)')
        : (isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(0, 0, 0, 0.15)');
    ctx.lineWidth = (isMajor ? 2 : isMedium ? 1.2 : 0.75) * s;
    ctx.stroke();
  }
  ctx.restore();

  // ── 12 Astrolabe Sectors (Dual-Tone Luxury Horology Palette) ──
  for (let i = 0; i < SEGMENTS; i++) {
    const start = angle + i * segAngle;
    const end   = start + segAngle;
    const mid   = start + segAngle / 2;
    const isEven = i % 2 === 0;

    ctx.beginPath();
    ctx.moveTo(CX, CY);
    ctx.arc(CX, CY, R, start, end);
    ctx.closePath();

    // Alternating Obsidian Slate / Alabaster Vellum
    if (isDark) {
      ctx.fillStyle = isEven ? '#101524' : '#151C2E';
    } else {
      ctx.fillStyle = isEven ? '#FFFDF9' : '#F6F0E5';
    }
    if (i === highlightSegIndex) ctx.fillStyle = isDark ? activeTopic.softDark : activeTopic.softLight;
    ctx.fill();

    // Radial Divider Line
    ctx.beginPath();
    ctx.moveTo(CX, CY);
    ctx.lineTo(CX + Math.cos(start) * R, CY + Math.sin(start) * R);
    ctx.strokeStyle = isDark ? (isEven ? topicSecondary : 'rgba(255, 255, 255, 0.25)') : (isEven ? topicColor : 'rgba(0, 0, 0, 0.18)');
    ctx.lineWidth = 1.5 * s;
    ctx.stroke();

    // Celestial Rune Sigil (Outer Orbit: R * 0.895)
    const rx = CX + Math.cos(mid) * (R * 0.895);
    const ry = CY + Math.sin(mid) * (R * 0.895);
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(mid + Math.PI / 2);
    ctx.font = `bold ${Math.round(12.5 * s)}px sans-serif`;
    ctx.fillStyle = isDark ? topicSecondary : topicColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(runes[i % runes.length], 0, 0);
    ctx.restore();

    // Sector Label (Cleanly inside [R * 0.34 .. R * 0.76], zero ring intersection)
    const lx = CX + Math.cos(mid) * (R * 0.545);
    const ly = CY + Math.sin(mid) * (R * 0.545);
    ctx.save();
    ctx.translate(lx, ly);

    let rot = mid;
    const normAngle = ((mid % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (normAngle > Math.PI / 2 && normAngle < Math.PI * 1.5) {
      rot += Math.PI; // flip upright
    }
    ctx.rotate(rot);

    ctx.font = `800 ${Math.max(10 * dpr, Math.round(9.4 * s))}px 'Be Vietnam Pro', sans-serif`;
    ctx.fillStyle = isDark ? '#F1E9DB' : '#2D1810';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = labels[i % labels.length];
    if (size < 340 && ctx.measureText(label).width > R * 0.48) {
      const words = label.split(' ');
      const split = Math.ceil(words.length / 2);
      ctx.fillText(words.slice(0, split).join(' '), 0, -5.5 * dpr);
      ctx.fillText(words.slice(split).join(' '), 0, 5.5 * dpr);
    } else {
      ctx.fillText(label, 0, 0);
    }
    ctx.restore();
  }

  // ── Outer Circumference & Rune Orbit Divider Rings ──
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.strokeStyle = isDark ? topicSecondary : topicColor;
  ctx.lineWidth = 2.2 * s;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(CX, CY, R * 0.80, 0, Math.PI * 2);
  ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(0, 0, 0, 0.14)';
  ctx.lineWidth = 1 * s;
  ctx.stroke();

  // ── Sacred Geometry: Inscribed 12-Pointed Metatron Star ──
  ctx.save();
  ctx.beginPath();
  const innerR = 46 * s;
  for (let i = 0; i < 12; i++) {
    const theta1 = angle + (i * Math.PI * 2) / 12;
    const theta2 = angle + ((i + 4) * Math.PI * 2) / 12;
    ctx.moveTo(CX + Math.cos(theta1) * innerR, CY + Math.sin(theta1) * innerR);
    ctx.lineTo(CX + Math.cos(theta2) * innerR, CY + Math.sin(theta2) * innerR);
  }
  ctx.strokeStyle = isDark ? (topicSecondary + '44') : (topicColor + '33');
  ctx.lineWidth = 1 * s;
  ctx.stroke();
  ctx.restore();

  // ── Central Pivot Rings & Hub ──
  ctx.beginPath();
  ctx.arc(CX, CY, 38 * s, 0, Math.PI * 2);
  ctx.fillStyle = isDark ? '#0E131F' : '#FAF5EB';
  ctx.fill();
  ctx.strokeStyle = isDark ? topicSecondary : topicColor;
  ctx.lineWidth = 2.2 * s;
  ctx.stroke();

  // Center Concentric Accent Ring
  ctx.beginPath();
  ctx.arc(CX, CY, 20 * s, 0, Math.PI * 2);
  ctx.strokeStyle = isDark ? topicSecondary : topicColor;
  ctx.lineWidth = 1.1 * s;
  ctx.stroke();

  // ── Specular Curved Crystal Glare ──
  const glareGrad = ctx.createLinearGradient(CX - R, CY - R, CX + R, CY);
  glareGrad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
  glareGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.03)');
  glareGrad.addColorStop(1, 'transparent');
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.fillStyle = glareGrad;
  ctx.fill();

  ctx.restore();
}

// ── 11. THỰC HIỆN QUAY (Physics & Tactile Haptic) ──
function handleSpinStart() {
  if (isActiveTopicLocked()) {
    showToast('Chủ đề này tạm thời đang khóa vì chưa có tranh thông điệp.');
    return;
  }
  if (isWheelSpinning || hasSpunToday(activeTopic ? activeTopic.id : null)) return;
  const spinTopic = activeTopic;
  const chosenMessage = getRandomMessage(spinTopic.id);
  if (!chosenMessage) return;

  isWheelSpinning = true;

  sounds.init();

  const btn = document.getElementById('spinBtn');
  btn.disabled = true;
  btn.textContent = 'ĐANG DẪN LỐI...';

  const discWrap = document.getElementById('wheelDiscWrap');
  discWrap.classList.add('spinning-active');

  const loader = document.getElementById('spinConicLoader');
  loader.style.display = 'flex';

  currentMessageId = chosenMessage.id;

  const fullRotations = 7 + Math.random() * 3;
  const targetAngle = currentRotationAngle + (Math.PI * 2 * fullRotations) + (Math.random() * Math.PI * 2);

  // GSAP High-Precision Horological Physics Engine
  if (window.AppAnimations && typeof AppAnimations.spinWheelWithGSAP === 'function' && window.gsap) {
    AppAnimations.spinWheelWithGSAP({
      startAngle: currentRotationAngle,
      targetAngle: targetAngle,
      duration: 5.8,
      onUpdate: (angle) => {
        currentRotationAngle = angle;
        drawWheel(currentRotationAngle);
      },
      onTick: (progress) => {
        sounds.playTick(1.0 + (1 - progress) * 0.6);
        if (navigator.vibrate) navigator.vibrate(8);
      },
      onComplete: (finalAngle) => {
        currentRotationAngle = finalAngle;
        discWrap.classList.remove('spinning-active');
        loader.style.display = 'none';
        onSpinDone(chosenMessage, spinTopic);
      }
    });
    return;
  }

  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 4800;
  const startTime = performance.now();
  const startAngle = currentRotationAngle;
  const segAngle = (Math.PI * 2) / SEGMENTS;
  const pointerPin = document.getElementById('wheelPointerPin');

  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  function animateFrame(now) {
    const elapsed = now - startTime;
    const progress = duration ? Math.min(elapsed / duration, 1) : 1;
    currentRotationAngle = startAngle + (targetAngle - startAngle) * easeOutQuart(progress);

    const currentSeg = Math.floor((currentRotationAngle % (Math.PI * 2)) / segAngle);
    if (currentSeg !== lastSegmentIndex) {
      sounds.playTick(1.0 + (1 - progress) * 0.6);
      lastSegmentIndex = currentSeg;
      
      // Haptic vibration trên mobile
      if (navigator.vibrate) navigator.vibrate(10);

      // Nhịp kim chỉ la bàn
      pointerPin.classList.remove('pin-bump');
      void pointerPin.offsetWidth;
      pointerPin.classList.add('pin-bump');
    }

    drawWheel(currentRotationAngle);

    if (progress < 1) {
      requestAnimationFrame(animateFrame);
    } else {
      currentRotationAngle = targetAngle % (Math.PI * 2);
      discWrap.classList.remove('spinning-active');
      loader.style.display = 'none';
      onSpinDone(chosenMessage, spinTopic);
    }
  }

  requestAnimationFrame(animateFrame);
}

function onSpinDone(msg, spinTopic) {
  currentRecordDate = getTodayStr();
  const turn = Math.PI * 2;
  const winningIndex = Math.floor((((-Math.PI / 2 - currentRotationAngle) % turn) + turn) % turn / (turn / SEGMENTS));
  drawWheel(currentRotationAngle, winningIndex);
  // recordSpinToCloud writes locally before awaiting the network.
  recordSpinToCloud(msg.id, spinTopic.id).catch(() => showToast('Đã lưu trên máy; sẽ thử đồng bộ lại.'));
  refreshStatsStrip();
  sounds.playSingingBowl();
  openRitualModal(msg);
  isWheelSpinning = false;
  document.getElementById('wheelDiscWrap').classList.remove('spinning-active');
  document.getElementById('spinConicLoader').style.display = 'none';
  const btn = document.getElementById('spinBtn');
  btn.disabled = false;
  btn.textContent = 'QUAY VÒNG QUAY';
}

// ── 12. RITUAL MODAL (Mở thẳng tranh thông điệp sau khi quay xong) ──
function openRitualModal(msg) {
  if (!msg) return;
  currentMessageId = msg.id;
  const modal = document.getElementById('ritualModal');
  const letterCard = document.getElementById('letterRevealCard');

  const imgEl = document.getElementById('letterCardImg');
  const fallbackEl = document.getElementById('letterFallbackCard');
  const zoomBadge = document.getElementById('cardZoomBadge');

  if (imgEl) {
    imgEl.style.display = 'block';
    imgEl.src = typeof getTopicCardUrl === 'function'
      ? getTopicCardUrl(msg, activeTopic)
      : `images/topics/${activeTopic?.id || 'tri-tam-khai-sang'}/cards/${String(msg.id).padStart(2, '0')}.webp`;
  }
  if (fallbackEl) fallbackEl.style.display = 'none';
  if (zoomBadge) zoomBadge.style.display = 'inline-flex';

  document.getElementById('letterTitle').textContent = msg.name;
  document.getElementById('letterQuote').textContent = `"${msg.desc}"`;
  document.getElementById('letterActionText').textContent = msg.action || "Hãy thở sâu, thả lỏng đôi vai và mỉm cười với chính mình.";

  const todayRec = getHistory().find(h => h.messageId === msg.id && h.topicId === activeTopic.id);
  currentRecordDate = todayRec?.date || getTodayStr();
  const defaultName = currentUser?.name || '';
  const defaultEmail = currentUser?.email || '';
  const ritualCfName = document.getElementById('ritualCfName');
  const ritualCfContact = document.getElementById('ritualCfContact');
  const ritualCfContent = document.getElementById('ritualCfContent');
  if (ritualCfName) ritualCfName.value = defaultName;
  if (ritualCfContact) ritualCfContact.value = defaultEmail;
  if (ritualCfContent) ritualCfContent.value = '';
  document.getElementById('reflectionNoteInput').value = todayRec?.note || '';
  document.getElementById('actionCheckbox').checked = todayRec?.actionDone || false;

  openCompanionTab('reflection');
  try {
    updateCompanionCollectionProgress();
  } catch (cpErr) {
    console.warn('Lỗi cập nhật tiến trình:', cpErr);
  }

  letterCard.classList.add('show');
  if (window.AppAnimations && typeof AppAnimations.openModal === 'function') {
    AppAnimations.openModal(modal, '#letterRevealCard');
  } else {
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  // Tự động lật mặt tranh thông điệp, tung pháo hoa và phát chuông ngân dịu êm
  document.getElementById('flipStage')?.classList.add('flipped');
  launchConfettiEffect();
  sounds.playChime();
}

let currentCompanionTab = 'reflection';

// Chuyển tab với hiệu ứng morph: khung thư co/giãn mượt sang chiều cao mới,
// nội dung tab mới hiện dần. Bỏ qua khi chưa mở modal, giảm chuyển động hoặc thiếu GSAP.
function openCompanionTab(tabName) {
  const card = document.getElementById('letterRevealCard');
  const canMorph = window.gsap && card && card.classList.contains('show')
    && !matchMedia('(prefers-reduced-motion: reduce)').matches
    && currentCompanionTab !== tabName;
  if (!canMorph) { applyCompanionTab(tabName); return; }

  const col = document.getElementById('letterCompanionCol');
  const artCol = card.querySelector('.letter-art-col');
  const layout = card.querySelector('.letter-modal-layout');
  const scrollBody = col?.querySelector('.companion-scroll-body');
  gsap.killTweensOf([card, col]);
  card.querySelectorAll('.companion-morph-old').forEach(node => node.remove());
  const outgoing = scrollBody?.querySelector('.companion-tab-content.active');
  let outgoingClone = null;
  if (outgoing && scrollBody) {
    outgoingClone = outgoing.cloneNode(true);
    outgoingClone.removeAttribute('id');
    outgoingClone.setAttribute('aria-hidden', 'true');
    outgoingClone.classList.remove('active');
    outgoingClone.classList.add('companion-morph-old');
    outgoingClone.style.top = `${outgoing.offsetTop}px`;
    outgoingClone.style.left = '0';
    outgoingClone.style.width = '100%';
    outgoingClone.style.pointerEvents = 'none';
  }
  const saved = {
    overflow: card.style.overflow,
    layoutTransition: layout?.style.transition || '',
    colTransition: col?.style.transition || '',
    artTransition: artCol?.style.transition || '',
    scrollTransition: scrollBody?.style.transition || ''
  };
  card.style.height = '';
  card.style.animation = 'none';
  if (layout) layout.style.transition = 'none';
  if (col) col.style.transition = 'none';
  if (artCol) artCol.style.transition = 'none';
  if (scrollBody) scrollBody.style.transition = 'none';
  const from = card.getBoundingClientRect().height;
  applyCompanionTab(tabName);
  // Measure with every flex/max-height/scroll constraint released. Otherwise a
  // taller tab is measured against the old, shorter flex box and growth stalls.
  card.style.height = 'auto';
  card.style.maxHeight = 'none';
  if (layout) {
    layout.style.height = 'auto';
    layout.style.maxHeight = 'none';
    layout.style.flex = '0 0 auto';
  }
  if (col) {
    col.style.maxHeight = 'none';
    col.style.height = 'auto';
    col.style.alignSelf = 'flex-start';
    col.style.overflow = 'visible';
  }
  if (artCol) {
    artCol.style.alignSelf = 'flex-start';
  }
  if (scrollBody) {
    scrollBody.style.height = 'auto';
    scrollBody.style.maxHeight = 'none';
    scrollBody.style.overflowY = 'visible';
    scrollBody.style.flex = '0 0 auto';
  }
  // Pin the starting height before measuring. With the card held at its
  // original height, the released inner flex layout expands to the new
  // panel's natural height and exposes that value through scrollHeight.
  if (outgoingClone && scrollBody) scrollBody.appendChild(outgoingClone);
  card.style.overflow = 'hidden';
  card.style.maxHeight = 'none';
  card.style.height = from + 'px';
  void card.offsetHeight;
  const dock = card.querySelector('.letter-action-dock');
  const cardStyle = getComputedStyle(card);
  const dockStyle = dock ? getComputedStyle(dock) : null;
  const cardChrome = (parseFloat(cardStyle.paddingTop) || 0)
    + (parseFloat(cardStyle.paddingBottom) || 0)
    + (parseFloat(cardStyle.borderTopWidth) || 0)
    + (parseFloat(cardStyle.borderBottomWidth) || 0);
  const dockHeight = dock?.getBoundingClientRect().height || 0;
  const dockGap = parseFloat(dockStyle?.marginTop || '0') || 0;
  const layoutHeight = layout?.getBoundingClientRect().height || 0;
  const naturalCardHeight = layoutHeight > 0
    ? layoutHeight + cardChrome + dockGap + dockHeight
    : card.scrollHeight;
  const to = Math.max(naturalCardHeight, 1);
  const content = document.getElementById('companionTab' + tabName.charAt(0).toUpperCase() + tabName.slice(1));
  const contentAnimation = content?.style.animation || '';
  const reset = () => {
    // Keep the released geometry after the tween. Restoring the old CSS
    // max-height here would immediately collapse a taller tab back to the
    // shorter reflection height, making the growth look stuck.
    card.style.height = 'auto';
    card.style.maxHeight = 'none';
    card.style.overflow = saved.overflow;
    if (layout) {
      layout.style.height = 'auto';
      layout.style.maxHeight = 'none';
      layout.style.flex = '0 0 auto';
      layout.style.transition = saved.layoutTransition;
    }
    if (col) {
      col.style.height = 'auto';
      col.style.maxHeight = 'none';
      col.style.alignSelf = 'flex-start';
      col.style.overflow = 'visible';
      col.style.transition = saved.colTransition;
    }
    if (artCol) {
      artCol.style.alignSelf = 'flex-start';
      artCol.style.transition = saved.artTransition;
    }
    if (scrollBody) {
      scrollBody.style.height = 'auto';
      scrollBody.style.maxHeight = 'none';
      scrollBody.style.overflowY = 'visible';
      scrollBody.style.flex = '0 0 auto';
      scrollBody.style.transition = saved.scrollTransition;
    }
    if (content) content.style.animation = contentAnimation;
    if (outgoingClone?.parentNode) outgoingClone.remove();
  };

  // Tween explicitly from the pinned start to the natural target height.
  const growing = to > from;
  gsap.to(card, {
    height: to, duration: growing ? 0.6 : 0.5, ease: 'power3.inOut',
    onComplete: reset, onInterrupt: reset
  });
  if (content) {
    // The legacy keyframe on .active otherwise wins over GSAP's opacity and
    // transform during the crossfade.
    content.style.animation = 'none';
    gsap.set(content, { opacity: 0, y: growing ? 18 : 10 });
    gsap.fromTo(content, { opacity: 0, y: growing ? 24 : 12 },
      { opacity: 1, y: 0, duration: 0.45, delay: 0.12, ease: 'power3.out', clearProps: 'opacity,transform' });
  }
  if (outgoingClone) {
    gsap.to(outgoingClone, {
      opacity: 0,
      y: growing ? -10 : -6,
      duration: 0.24,
      ease: 'power2.out',
      onComplete: () => outgoingClone.remove()
    });
  }
}
function applyCompanionTab(tabName) {
  const modalCard = document.getElementById('letterRevealCard');
  const companionCol = document.getElementById('letterCompanionCol');
  if (!companionCol) return;

  const isMobile = window.innerWidth < 860;

  // Update active state on dock buttons
  document.querySelectorAll('.dock-action-btn').forEach(b => b.classList.remove('active'));
  const activeBtn = document.getElementById(`btnDock${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`);
  if (activeBtn) activeBtn.classList.add('active');

  const targetTab = document.getElementById(`companionTab${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`);
  // Keep the class and native hidden state in sync in the same turn. The
  // accessibility observer mirrors this later, which is too late for the
  // morph measurement and leaves the newly selected panel at display:none.
  document.querySelectorAll('.companion-tab-content').forEach(tc => {
    const active = tc === targetTab;
    tc.classList.toggle('active', active);
    tc.hidden = !active;
  });

  // Update header tag
  const headerTag = document.getElementById('companionHeaderTag');
  if (headerTag) {
    const titles = {
      reflection: { text: 'ĐỌC & CHIÊM NGHIỆM', icon: 'fileText' },
      confession: { text: 'TÂM SỰ CÙNG SUNNY', icon: 'heart' },
      share: { text: 'CHIA SẺ MẠNG XÃ HỘI', icon: 'share2' },
      review: { text: 'ĐÁNH GIÁ SUNNY', icon: 'star' },
      collection: { text: 'BỘ SƯU TẬP', icon: 'bookOpen' }
    };
    const item = titles[tabName] || { text: 'THÔNG ĐIỆP', icon: 'sparkles' };
    headerTag.innerHTML = `${Icons.get(item.icon, 'svg-icon-xs')} ${item.text}`;
  }

  currentCompanionTab = tabName;

  if (isMobile) {
    companionCol.classList.add('open');
  } else {
    if (modalCard) modalCard.classList.remove('companion-collapsed');
  }

  if (tabName === 'collection') {
    updateCompanionCollectionProgress();
  }
}

function closeCompanionPane() {
  const isMobile = window.innerWidth < 860;
  const companionCol = document.getElementById('letterCompanionCol');
  const modalCard = document.getElementById('letterRevealCard');
  if (isMobile) {
    if (companionCol) companionCol.classList.remove('open');
  } else {
    if (modalCard) modalCard.classList.add('companion-collapsed');
  }
  document.querySelectorAll('.dock-action-btn').forEach(b => b.classList.remove('active'));
}

function toggleRitualCfAnon() {
  const isAnon = document.getElementById('ritualCfAnon')?.checked;
  const nameInput = document.getElementById('ritualCfName');
  if (!nameInput) return;
  if (isAnon) {
    nameInput.dataset.prevVal = nameInput.value;
    nameInput.value = 'Một người ẩn danh';
    nameInput.disabled = true;
  } else {
    nameInput.value = nameInput.dataset.prevVal || (currentUser?.name || '');
    nameInput.disabled = false;
  }
}

async function submitRitualConfession() {
  const contentEl = document.getElementById('ritualCfContent');
  const content = contentEl ? contentEl.value.trim() : '';
  if (!content) {
    showToast('Bạn hãy viết vài dòng tâm sự trước khi gửi nhé!');
    if (contentEl) contentEl.focus();
    return;
  }

  const isAnonymous = document.getElementById('ritualCfAnon')?.checked || false;
  const senderName = isAnonymous ? 'Một người ẩn danh' : (document.getElementById('ritualCfName')?.value.trim() || 'Người bạn giấu tên');
  const senderEmail = document.getElementById('ritualCfContact')?.value.trim() || '';
  const currentMsg = getMessageById(currentMessageId, activeTopic.id);
  const category = currentMsg ? `Thông điệp: ${currentMsg.name}` : 'Tâm sự từ vòng quay';

  const submitBtn = document.getElementById('btnSubmitRitualCf');
  if (submitBtn?.disabled) return;
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `${Icons.get('sparkles', 'svg-icon-sm')} Đang gửi đến Sunny...`;
  }

  try {
    if (typeof sendConfessionToSunny === 'function') {
      await sendConfessionToSunny({ senderName, senderEmail, category, content, isAnonymous });
    }
    sounds.playChime();
    launchConfettiEffect();
    showToast('Tâm sự của bạn đã được gửi riêng đến Sunny thành công');
    
    contentEl.value = ''; // Personal reflection stays separate from the sent message.

    await syncAdminVisibility();
  } catch (err) {
    console.error('Lỗi gửi tâm sự:', err);
    showToast('Chưa gửi được, vui lòng thử lại sau giây lát!');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `${Icons.get('send', 'svg-icon-sm')} Gửi Tâm Sự Đến Sunny`;
    }
  }
}

function shareCardToFacebook() {
  const url = encodeURIComponent(window.location.origin + window.location.pathname + window.location.search);
  const msg = getMessageById(currentMessageId, activeTopic.id);
  const quote = encodeURIComponent(msg ? `Hôm nay mình nhận được thông điệp: "${msg.name} - ${msg.desc}" từ Vòng Quay Thông Điệp TS. Sunny Đặng Phương!` : 'Vòng Quay Thông Điệp - TS. Sunny Đặng Phương');
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${quote}`, '_blank', 'width=600,height=500');
}

function shareCardToMessenger() {
  const url = encodeURIComponent(window.location.origin + window.location.pathname);
  window.open(`https://www.facebook.com/dialog/send?link=${url}&app_id=291494419107518&redirect_uri=${url}`, '_blank');
}

async function downloadCurrentCard() {
  try {
    if (!currentMessageId) return;
    const msg = getMessageById(currentMessageId, activeTopic.id);
    const a = document.createElement('a');
    const url = await getShareableCardImageUrl(msg, activeTopic);
    a.href = url;
    const ext = url.startsWith('data:image/png') ? 'png' : 'webp';
    a.download = `thong-diep-${activeTopic.id}-${String(currentMessageId).padStart(2, '0')}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Đang tải hình ảnh thông điệp về máy!');
  } catch { showToast('Chưa tải được thông điệp.'); }
}

function copyCardShareLink() {
  const url = window.location.origin + window.location.pathname;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => {
      showToast('Đã sao chép liên kết trang để chia sẻ!');
    });
  } else {
    showToast('Đã sao chép liên kết!');
  }
}

function closeRitualAndOpenLibrary() {
  closeRitualModal();
  setTimeout(() => {
    switchTab('library');
  }, 300);
}

function updateCompanionCollectionProgress() {
  const history = typeof getHistory === 'function' ? getHistory() : getLocalHistory();
  const topicId = activeTopic ? activeTopic.id : 'tri-tam-khai-sang';
  const totalCards = activeTopic ? activeTopic.messages.length : 66;
  const topicSpins = history.filter(h => (h.topicId === topicId) || (!h.topicId && topicId === 'tri-tam-khai-sang'));
  const unique = new Set(topicSpins.map(h => h.messageId)).size;
  const countEl = document.getElementById('companionLibCount');
  const fillEl = document.getElementById('companionLibFill');
  if (countEl) countEl.textContent = `${unique}/${totalCards} tranh`;
  if (fillEl) fillEl.style.width = totalCards > 0 ? `${Math.min(100, (unique / totalCards) * 100).toFixed(1)}%` : '0%';
}


async function onCardStageClick(event) {
  try {
  const msg = getMessageById(currentMessageId, activeTopic.id);
  if (msg) openImageLightbox(await getShareableCardImageUrl(msg, activeTopic));
  } catch { showToast('Chưa mở được ảnh.'); }
}

function openImageLightbox(src) {
  if (!src) return;
  const modal = document.getElementById('imageLightboxModal');
  const img = document.getElementById('lightboxImg');
  if (!modal || !img) return;
  img.src = src;
  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
  if (navigator.vibrate) navigator.vibrate(20);
}

function closeImageLightbox(event) {
  if (event) event.stopPropagation();
  const modal = document.getElementById('imageLightboxModal');
  if (modal) {
    modal.classList.remove('show');
    const ritualModal = document.getElementById('ritualModal');
    if (!ritualModal || !ritualModal.classList.contains('show')) {
      document.body.style.overflow = '';
    }
  }
}



let hasPromptedReviewSession = sessionStorage.getItem('vqtd_review_prompted') === 'true';

function clearCompanionMorphStyles() {
  const card = document.getElementById('letterRevealCard');
  if (!card) return;
  card.querySelectorAll('.companion-morph-old').forEach(node => node.remove());
  ['height', 'max-height', 'overflow', 'animation'].forEach(prop => card.style.removeProperty(prop));
  const layout = card.querySelector('.letter-modal-layout');
  const artCol = card.querySelector('.letter-art-col');
  const col = document.getElementById('letterCompanionCol');
  const scrollBody = col?.querySelector('.companion-scroll-body');
  for (const node of [layout, artCol, col, scrollBody]) {
    if (!node) continue;
    ['height', 'max-height', 'overflow', 'overflow-y', 'flex', 'align-self', 'transition'].forEach(prop => node.style.removeProperty(prop));
  }
}

function closeRitualModal() {
  const modal = document.getElementById('ritualModal');
  const onClosed = () => {
    clearCompanionMorphStyles();
    checkTodaySpinStatus();
    triggerReviewPromptAfterSpin();
  };
  if (window.AppAnimations && typeof AppAnimations.closeModal === 'function') {
    AppAnimations.closeModal(modal, '#letterRevealCard', onClosed);
  } else {
    modal.classList.remove('show');
    document.body.style.overflow = '';
    onClosed();
  }
}

function triggerReviewPromptAfterSpin() {
  if (hasPromptedReviewSession) return;
  hasPromptedReviewSession = true;
  sessionStorage.setItem('vqtd_review_prompted', 'true');
  setTimeout(() => {
    openSunnyReviewPromptModal();
  }, 350);
}

function reopenTodayRitual() {
  if (!currentMessageId) return;
  const msg = getMessageById(currentMessageId, activeTopic ? activeTopic.id : null);
  openRitualModal(msg);
  document.getElementById('letterRevealCard').classList.add('show');
  document.getElementById('flipStage')?.classList.add('flipped');
}

function onActionCheckboxToggle() {
  const isChecked = document.getElementById('actionCheckbox').checked;
  const note = document.getElementById('reflectionNoteInput').value.trim();
  saveMessageNote(currentRecordDate, note, isChecked, activeTopic.id);
  if (isChecked) {
    sounds.playWaxCrack();
    launchConfettiEffect();
    showToast('Tuyệt vời! Bạn đã hoàn thành hành động hôm nay');
  } else {
    showToast('Đã bỏ dấu hoàn thành');
  }
}

function onSaveJournal() {
  const note = document.getElementById('reflectionNoteInput').value.trim();
  const isChecked = document.getElementById('actionCheckbox').checked;
  saveMessageNote(currentRecordDate, note, isChecked, activeTopic.id);
  showToast('Đã lưu nhật ký vào hành trình của bạn');
}

// ── 13. THƯ VIỆN & BỘ LỌC HOLOGRAPHIC ──
function setLibCategory(cat, btn) {
  selectedLibCategory = cat;
  document.querySelectorAll('.cat-filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderLibrary();
}

function onSearchLib() {
  libSearchText = document.getElementById('libSearchInput').value.trim().toLowerCase();
  renderLibrary();
}

function filterByEnergy(cat) {
  switchTab('library');
  const targetBtn = document.querySelector(`.cat-filter-btn[data-cat="${cat}"]`);
  if (targetBtn) {
    setLibCategory(cat, targetBtn);
  }
}

function renderLibrary() {
  const grid = document.getElementById('libCardGrid');
  if (!grid) return;

  const progressWrap = document.getElementById('libProgressWrap');
  const headerBox = document.getElementById('libHeaderBox');

  if (isActiveTopicLocked()) {
    if (progressWrap) progressWrap.style.display = 'none';
    if (headerBox) headerBox.style.display = 'none';
    const unlocked = (typeof getFirstUnlockedTopic === 'function') ? getFirstUnlockedTopic() : getTopic('tri-tam-khai-sang');
    grid.innerHTML = `
      <div class="lib-locked-empty">
        <div class="lib-locked-icon">${Icons.get('lock', 'svg-icon-xl')}</div>
        <h2>Bộ tranh ${escapeHtml(activeTopic?.name || 'chủ đề này')} đang tạm khóa</h2>
        <p>Các bức tranh thông điệp riêng cho chủ đề này đang được hoàn thiện và sẽ sớm mở khóa. Hiện tại bạn có thể khám phá trọn bộ <strong>${unlocked.messages.length} tranh</strong> tại <strong>${escapeHtml(unlocked.name)}</strong>.</p>
        <div class="btn-group-tight" style="justify-content:center;margin-top:16px;">
          <button type="button" class="btn btn-primary" onclick="switchToUnlockedTopic()">
            ${Icons.get('compass', 'svg-icon-sm')} Mở ${escapeHtml(unlocked.name)} (${unlocked.messages.length} tranh)
          </button>
        </div>
      </div>
    `;
    return;
  }

  if (progressWrap) progressWrap.style.display = '';
  if (headerBox) headerBox.style.display = '';

  const history = getHistory().filter(h => h.topicId === activeTopic.id);
  const topicMessages = activeTopic ? activeTopic.messages : MESSAGES;

  const filtered = topicMessages.filter(m => {
    const matchCategory = selectedLibCategory === 'all' || m.category === selectedLibCategory;
    const matchSearch = !libSearchText ||
      m.name.toLowerCase().includes(libSearchText) ||
      m.desc.toLowerCase().includes(libSearchText);
    return matchCategory && matchSearch;
  });

  const totalTopicCount = topicMessages.length;
  const unlockedCount = topicMessages.filter(m => history.some(h => h.messageId === m.id)).length;
  
  const libProgText = document.getElementById('libProgressText');
  if (libProgText) libProgText.textContent = unlockedCount;
  const libProgTotal = document.getElementById('libProgressTotalText');
  if (libProgTotal) libProgTotal.textContent = totalTopicCount;
  const libFill = document.getElementById('libProgressBarFill');
  if (libFill) libFill.style.width = totalTopicCount > 0 ? (((unlockedCount / totalTopicCount) * 100).toFixed(1) + '%') : '0%';

  grid.innerHTML = '';
  filtered.forEach((msg) => {
    const isUnlocked = history.some(h => h.messageId === msg.id);
    const cat = CATEGORIES[msg.category?.toUpperCase()] || CATEGORIES.WISDOM;
    const iconSvg = Icons.get(cat.iconName || 'sparkles', 'svg-icon-xs');
    const thumbSrc = typeof getTopicThumbUrl === 'function'
      ? getTopicThumbUrl(msg, activeTopic)
      : `images/topics/${activeTopic.id}/thumbs/${String(msg.id).padStart(2, '0')}.webp`;

    const card = document.createElement('button');
    card.type = 'button';
    card.setAttribute('aria-label', msg.name + (isUnlocked ? ' — Đã mở' : ' — Chưa mở'));
    card.className = 'lib-card';

    card.innerHTML = `
      <div class="lib-card-art" aria-hidden="true">
        <img src="${thumbSrc}" alt="${escapeHtml(msg.name)}" width="480" height="847" loading="lazy" decoding="async">
        <div class="lib-card-glare"></div>
        ${isUnlocked ? `
          <div class="lib-status-pill is-unlocked" title="Đã khai mở từ vòng quay">
            ${Icons.get('check', 'svg-icon-xs')}
          </div>
        ` : `
          <div class="lib-card-lock-mask">
            <div class="lib-lock-bubble">${Icons.get('lock', 'svg-icon-md')}</div>
            <span class="lib-lock-label">Chưa mở</span>
          </div>
        `}
      </div>
      <div class="lib-card-body">
        <div class="lib-card-name">${escapeHtml(msg.name)}</div>
        <div class="lib-card-meta">
          <span style="color:${document.documentElement.classList.contains('dark') ? cat.darkColor : cat.color};font-weight:800;display:inline-flex;align-items:center;gap:4px;">${iconSvg} ${cat.shortLabel}</span>
          <span style="display:inline-flex;align-items:center;gap:3px;font-weight:600;">${isUnlocked ? '<span style="color:var(--accent-ink);">Đã mở</span>' : '<span style="opacity:0.7;">Chưa mở</span>'}</span>
        </div>
      </div>
    `;

    card.addEventListener('click', () => {
      if (isUnlocked) {
        currentMessageId = msg.id;
        reopenTodayRitual();
      } else {
        showToast('Lá thư này chưa được khai mở từ vòng quay');
      }
    });

    grid.appendChild(card);
  });

  initHoloTilt();
  if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.from(grid.children, {
      y: 18,
      opacity: 0,
      stagger: 0.015,
      duration: 0.35,
      ease: 'power2.out',
      clearProps: 'opacity,transform'
    });
  }
}

// ── 14. HOLOGRAPHIC 3D CARD TILT ENGINE ──
function initHoloTilt() {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.holo-tilt').forEach(card => {
    if (card.dataset.tiltInitialized) return;
    card.dataset.tiltInitialized = 'true';

    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      // Độ nghiêng 3D nhẹ nhàng, thanh thoát (giảm bớt góc nghiêng tránh che khuất các phần tử lân cận)
      const rotateX = (((y - centerY) / centerY) * -3.2).toFixed(2);
      const rotateY = (((x - centerX) / centerX) * 3.2).toFixed(2);

      card.style.transform = `perspective(1400px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px) scale(1.008)`;
      
      const glare = card.querySelector('.lib-card-glare');
      if (glare) {
        const angle = Math.atan2(y - centerY, x - centerX) * (180 / Math.PI) + 90;
        glare.style.opacity = '0.35';
        glare.style.background = `linear-gradient(${angle}deg, transparent 30%, rgba(255,255,255,0.22) 50%, transparent 70%)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      const glare = card.querySelector('.lib-card-glare');
      if (glare) glare.style.opacity = '0';
    });
  });
}

// ── 15. HUY HIỆU DANH DỰ (Vector Engraved Trong Drawer) ──
const BADGE_LIST = [
  { icon:'badgeSprout',    name:'Mầm Non',    req: 1,  type:'spin',   desc:'Quay lần đầu' },
  { icon:'badgeLeaf',      name:'Chồi Xanh',  req: 7,  type:'streak', desc:'7 ngày streak' },
  { icon:'badgeFlower',    name:'Hoa Nở',     req: 10, type:'spin',   desc:'10 lần quay' },
  { icon:'badgeStar',      name:'Ngôi Sao',   req: 14, type:'streak', desc:'14 ngày streak' },
  { icon:'badgeButterfly', name:'Bướm Bay',   req: 20, type:'unique', desc:'20 thông điệp' },
  { icon:'badgeMoon',      name:'Ánh Trăng',  req: 30, type:'spin',   desc:'30 lần quay' },
  { icon:'badgeSun',       name:'Mặt Trời',   req: 30, type:'streak', desc:'30 ngày streak' },
  { icon:'badgeDiamond',   name:'Kim Cương',  req: 66, type:'unique', desc:'Đủ 66 thông điệp' },
];

function renderDrawerBadges() {
  const grid = document.getElementById('drawerBadgesGrid');
  if (!grid) return;
  const history = getHistory();
  const streak = getStreak();
  const unique = uniqueMessagesCount();

  grid.innerHTML = '';
  BADGE_LIST.forEach(b => {
    let count = 0;
    if (b.type === 'spin') count = history.length;
    if (b.type === 'streak') count = streak.count;
    if (b.type === 'unique') count = unique;
    const earned = count >= b.req;

    grid.innerHTML += `
      <div class="badge-tile ${earned ? 'earned' : ''}" title="${b.desc}: ${count}/${b.req}">
        <div class="badge-icon-wrap">${Icons.get(b.icon, 'svg-icon-lg')}</div>
        <div class="badge-label">${b.name}</div>
      </div>
    `;
  });
}

// ── 16. MUSIC BAR UI SYNC ──
function initMusicBarUI() {
  document.getElementById('drawerVolSlider').value = bgMusic.audio.volume;
  bgMusic.updateUI();
  renderChillView();
}

function setMusicVol(val) {
  if (bgMusic) bgMusic.setVolume(parseFloat(val));
}



function renderChillView() {
  renderChillSongInfo();
  renderChillPlaylistGrid();
  updateChillPlayState(bgMusic.isPlaying);
  updateChillProgress(bgMusic.audio.currentTime || 0, bgMusic.audio.duration || 0);
  const chillVol = document.getElementById('chillVolSlider');
  if (chillVol && bgMusic) chillVol.value = bgMusic.audio.volume;
}

function renderChillSongInfo() {
  const titleEl = document.getElementById('chillSongTitle');
  const moodEl = document.getElementById('chillSongMood');
  const song = bgMusic.currentSong;
  if (!song) return;

  if (titleEl) titleEl.textContent = song.title;
  if (moodEl) moodEl.textContent = `✦ ${song.mood || 'Chánh Niệm'} & Bình An`;
}

function onChillProgressClick(e) {
  const bar = document.getElementById('chillProgressBar');
  if (!bar || !bgMusic || !bgMusic.audio.duration) return;
  const rect = bar.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const ratio = Math.max(0, Math.min(1, clickX / rect.width));
  const targetTime = ratio * bgMusic.audio.duration;
  bgMusic.seekTo(targetTime);
  updateChillProgress(targetTime, bgMusic.audio.duration);
}

function updateChillProgress(currentTime, duration) {
  const curEl = document.getElementById('chillCurrentTime');
  const totEl = document.getElementById('chillTotalTime');
  const fillEl = document.getElementById('chillProgressFilled');
  const handleEl = document.getElementById('chillProgressHandle');

  const formatTime = (sec) => {
    if (!sec || isNaN(sec)) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (curEl) curEl.textContent = formatTime(currentTime);
  if (totEl) totEl.textContent = formatTime(duration);

  const percent = duration > 0 ? (currentTime / duration) * 100 : 0;
  if (fillEl) fillEl.style.width = `${percent}%`;
  document.getElementById('chillProgressBar')?.setAttribute('aria-valuenow', String(Math.round(percent)));
  if (handleEl) handleEl.style.left = `${percent}%`;
}

function updateChillPlayState(isPlaying) {
  const heroBtn = document.getElementById('chillHeroPlayBtn');
  const vinyl = document.getElementById('vinylDisc');
  const playerCard = document.getElementById('chillPlayerCard');

  if (heroBtn) {
    heroBtn.innerHTML = Icons.get(isPlaying ? 'pause' : 'play', 'svg-icon-md');
  }
  if (vinyl) {
    if (isPlaying) vinyl.classList.add('spinning');
    else vinyl.classList.remove('spinning');
  }
  if (playerCard) {
    if (isPlaying) playerCard.classList.add('playing');
    else playerCard.classList.remove('playing');
  }
}

function renderChillPlaylistGrid() {
  const grid = document.getElementById('chillTrackGrid');
  if (!grid) return;

  grid.innerHTML = SONG_LIST.map((song) => {
    const isCurrent = bgMusic.currentSong && bgMusic.currentSong.id === song.id;
    return `
      <div class="chill-track-item ${isCurrent && bgMusic.isPlaying ? 'playing' : ''}" role="button" tabindex="0" onclick="selectChillTrack(${song.id})">
        <div class="chill-track-info">
          <div class="chill-track-name">${song.title}</div>
          <div class="chill-track-sub">✦ ${song.mood} · Giai điệu thư giãn</div>
        </div>
        <div class="chill-track-badge">
          ${isCurrent && bgMusic.isPlaying ? 'Đang phát' : 'Phát'}
        </div>
      </div>
    `;
  }).join('');
}

function selectChillTrack(id) {
  bgMusic.playSongById(id);
  renderChillSongInfo();
  renderChillPlaylistGrid();
  updateChillPlayState(true);
}

window.onMusicTimeUpdate = (currentTime, duration) => {
  updateChillProgress(currentTime, duration);
};

window.onMusicSongChange = (song) => {
  renderChillSongInfo();
  renderChillPlaylistGrid();
  updateChillPlayState(bgMusic.isPlaying);
};

window.onMusicPlayStateChange = (isPlaying) => {
  updateChillPlayState(isPlaying);
  renderChillPlaylistGrid();
};

function toggleSfxEngine() {
  const muted = sounds.toggleMute();
  const btn = document.getElementById('sfxStateBtn');
  if (btn) {
    btn.innerHTML = `${Icons.get(muted ? 'volumeX' : 'volume2', 'svg-icon-sm')} <span>${muted ? 'Đã tắt' : 'Đang bật'}</span>`;
  }
  showToast(muted ? 'Đã tắt tiếng chuông & click' : 'Đã bật hiệu ứng âm thanh');
}

// ── 17. TẠO & CHIA SẺ STORY INSTAGRAM ──
async function exportTodayStory() {
  try {
  if (!currentMessageId) return;
  const msg = getMessageById(currentMessageId, activeTopic.id);
  const note = document.getElementById('reflectionNoteInput')?.value || '';

  showToast('Đang kết xuất ảnh Story 9:16...');
  const dataUrl = await generateStoryCard({
    message: msg,
    topic: activeTopic,
    userName: currentUser?.name || 'Bạn',
    dateStr: new Date(currentRecordDate + 'T12:00:00').toLocaleDateString('vi-VN'),
    note
  });

  document.getElementById('storyRenderPreview').src = dataUrl;
  const dlBtn = document.getElementById('storyDownloadBtn');
  dlBtn.href = dataUrl;
  dlBtn.download = `thong-diep-${msg.id}-story.png`;

  document.getElementById('storyModal').classList.add('show');
  } catch { showToast('Chưa tạo được Story. Vui lòng thử lại.'); }
}

function closeStoryModal() {
  document.getElementById('storyModal').classList.remove('show');
}

function shareDirectLink() {
  openCustomShareModal(currentMessageId);
}

// ── 17B. ĐÁNH GIÁ FANPAGE SUNNY ──
function openSunnyReview() {
  window.open('https://www.facebook.com/chuyengiatamlysunny/reviews', '_blank', 'noopener,noreferrer');
}

function openSunnyReviewPromptModal() {
  const modal = document.getElementById('sunnyReviewPromptModal');
  if (!modal) {
    openSunnyReview();
    return;
  }
  if (window.AppAnimations && typeof AppAnimations.openModal === 'function') {
    AppAnimations.openModal(modal, '.review-prompt-card');
  } else {
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
  }
  Icons.renderAll();
}

function closeSunnyReviewPrompt(e) {
  if (e && e.target !== document.getElementById('sunnyReviewPromptModal') && !e.target.closest('.modal-close-round') && !e.target.closest('.btn-secondary')) return;
  const modal = document.getElementById('sunnyReviewPromptModal');
  if (!modal) return;
  if (window.AppAnimations && typeof AppAnimations.closeModal === 'function') {
    AppAnimations.closeModal(modal, '.review-prompt-card');
  } else {
    modal.classList.remove('show');
    document.body.style.overflow = '';
  }
}

function rateSunny(stars) {
  const row = document.getElementById('interactiveReviewStars');
  if (row) {
    const starEls = row.querySelectorAll('.review-star');
    starEls.forEach((s, idx) => {
      if (idx < stars) s.classList.add('active');
      else s.classList.remove('active');
    });
  }
  sounds.playClick();
  if (window.gsap && row) {
    gsap.fromTo(row, { scale: 1.15 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' });
  }
}

function confirmOpenSunnyReview() {
  sounds.playClick();
  openSunnyReview();
  closeSunnyReviewPrompt();
  showToast('Sunny xin chân thành cảm ơn lời tri ân quý giá của bạn! ');
}

// ── 17C. QUẢN LÝ QUYỀN ADMIN & HÒM THƯ TÂM SỰ CHO SUNNY ──
async function syncAdminVisibility() {
  const isAdmin = (typeof isAdminUser === 'function') && isAdminUser(currentUser);
  const topBtn = document.getElementById('topAdminInboxBtn');
  const drawerSec = document.getElementById('drawerAdminSection');

  if (topBtn) topBtn.style.display = isAdmin ? 'inline-flex' : 'none';
  if (drawerSec) drawerSec.style.display = isAdmin ? 'block' : 'none';

  if (isAdmin && typeof getConfessionsForAdmin === 'function') {
    try {
      const confessions = await getConfessionsForAdmin();
      const unreadCount = confessions.filter(c => !c.read).length;
      const badge = document.getElementById('adminUnreadBadge');
      const drawerBadge = document.getElementById('drawerUnreadCount');
      if (badge) badge.textContent = unreadCount;
      if (drawerBadge) drawerBadge.textContent = unreadCount;
    } catch (_) {}
  }
}

// ── 17D. MODAL GỬI TÂM SỰ ĐẾN SUNNY ──
function openConfessionModal() {
  const modal = document.getElementById('confessionModal');
  if (!modal) return;
  
  const nameInput = document.getElementById('cfSenderName');
  const emailInput = document.getElementById('cfSenderEmail');
  const anonCheck = document.getElementById('cfIsAnonymous');
  const msgInput = document.getElementById('cfContent');

  if (msgInput) msgInput.value = '';
  if (anonCheck) anonCheck.checked = false;
  if (nameInput) {
    nameInput.value = (currentUser && currentUser.id !== 'guest') ? currentUser.name : '';
    nameInput.disabled = false;
  }
  if (emailInput) {
    emailInput.value = (currentUser && currentUser.id !== 'guest') ? (currentUser.email || '') : '';
  }

  if (window.AppAnimations && typeof AppAnimations.openModal === 'function') {
    AppAnimations.openModal(modal, '.confession-card');
  } else {
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
  }
  setTimeout(() => { if (msgInput) msgInput.focus(); }, 150);
  Icons.renderAll();
}

function closeConfessionModal(e) {
  if (e && e.target !== document.getElementById('confessionModal') && !e.target.closest('.modal-close-round')) return;
  const modal = document.getElementById('confessionModal');
  if (!modal) return;
  if (window.AppAnimations && typeof AppAnimations.closeModal === 'function') {
    AppAnimations.closeModal(modal, '.confession-card');
  } else {
    modal.classList.remove('show');
    document.body.style.overflow = '';
  }
}

function toggleAnonymousCheckbox() {
  const anon = document.getElementById('cfIsAnonymous')?.checked;
  const nameInput = document.getElementById('cfSenderName');
  if (nameInput) {
    if (anon) {
      nameInput.dataset.prevVal = nameInput.value;
      nameInput.value = 'Một người ẩn danh';
      nameInput.disabled = true;
    } else {
      nameInput.value = nameInput.dataset.prevVal || (currentUser?.name || '');
      nameInput.disabled = false;
    }
  }
}

async function handleSubmitConfession() {
  const contentEl = document.getElementById('cfContent');
  const content = contentEl ? contentEl.value.trim() : '';
  if (!content) {
    showToast('Vui lòng viết đôi lời tâm sự trước khi gửi nhé!');
    if (contentEl) contentEl.focus();
    return;
  }

  const isAnonymous = document.getElementById('cfIsAnonymous')?.checked || false;
  const senderName = isAnonymous ? 'Một người ẩn danh' : (document.getElementById('cfSenderName')?.value.trim() || 'Người bạn giấu tên');
  const senderEmail = document.getElementById('cfSenderEmail')?.value.trim() || '';
  const category = document.getElementById('cfCategory')?.value || 'Tâm sự cuộc sống';

  const sendBtn = document.getElementById('cfSubmitBtn');
  if (sendBtn?.disabled) return;
  if (sendBtn) {
    sendBtn.disabled = true;
    sendBtn.innerHTML = `${Icons.get('sparkles', 'svg-icon-sm')} Đang gửi đến Sunny...`;
  }

  try {
    if (typeof sendConfessionToSunny === 'function') {
      await sendConfessionToSunny({ senderName, senderEmail, category, content, isAnonymous });
    }
    sounds.playChime();
    showToast('Lời tâm sự của bạn đã được gửi riêng đến Sunny thành công! Cảm ơn bạn vì đã mở lòng.');
    closeConfessionModal();
    await syncAdminVisibility();
  } catch (err) {
    console.error('Lỗi gửi tâm sự:', err);
    showToast('Chưa gửi được, vui lòng thử lại sau giây lát!');
  } finally {
    if (sendBtn) {
      sendBtn.disabled = false;
      sendBtn.innerHTML = `${Icons.get('send', 'svg-icon-sm')} Gửi Tâm Sự Đến Sunny`;
    }
  }
}

// ── 17E. MODAL HÒM THƯ ADMIN DÀNH CHO SUNNY ──
let adminInboxData = [];
let currentAdminFilter = 'all';

async function openAdminInboxModal() {
  if (!isAdminUser(currentUser)) {
    showToast('Hòm thư chỉ dành cho tài khoản quản trị đã xác thực.');
    return;
  }
  const modal = document.getElementById('adminInboxModal');
  if (!modal) return;
  if (window.AppAnimations && typeof AppAnimations.openModal === 'function') {
    AppAnimations.openModal(modal, '.admin-inbox-card');
  } else {
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  await loadAdminInbox();
}

function closeAdminInboxModal(e) {
  if (e && e.target !== document.getElementById('adminInboxModal') && !e.target.closest('.modal-close-round')) return;
  const modal = document.getElementById('adminInboxModal');
  if (!modal) return;
  if (window.AppAnimations && typeof AppAnimations.closeModal === 'function') {
    AppAnimations.closeModal(modal, '.admin-inbox-card', () => syncAdminVisibility());
  } else {
    modal.classList.remove('show');
    document.body.style.overflow = '';
    syncAdminVisibility();
  }
}

async function loadAdminInbox() {
  const listEl = document.getElementById('adminConfessionsList');
  if (listEl) {
    listEl.innerHTML = `<div style="text-align:center;padding:36px;color:var(--text-muted);"><span class="svg-icon-md" data-svg="sparkles"></span> Đang tải các lời tâm sự...</div>`;
    Icons.renderAll();
  }

  try {
  if (typeof getConfessionsForAdmin === 'function') {
    adminInboxData = await getConfessionsForAdmin();
  } else {
    adminInboxData = [];
  }

  renderAdminInboxList();
  } catch {
    adminInboxData = [];
    if (listEl) listEl.textContent = 'Chưa tải được hòm thư. Vui lòng kiểm tra kết nối và thử lại.';
  }
}

function setAdminFilter(filter, btnEl) {
  currentAdminFilter = filter;
  document.querySelectorAll('.admin-filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn === btnEl || btn.dataset.filter === filter);
  });
  renderAdminInboxList();
}

function renderAdminInboxList() {
  const listEl = document.getElementById('adminConfessionsList');
  if (!listEl) return;

  // Cập nhật số đếm các tab
  const allC = adminInboxData.length;
  const unreadC = adminInboxData.filter(c => !c.read).length;
  const pinnedC = adminInboxData.filter(c => !!c.pinned).length;
  const allEl = document.getElementById('adminCountAll');
  const unreadEl = document.getElementById('adminCountUnread');
  const pinnedEl = document.getElementById('adminCountPinned');
  if (allEl) allEl.textContent = allC;
  if (unreadEl) unreadEl.textContent = unreadC;
  if (pinnedEl) pinnedEl.textContent = pinnedC;

  let filtered = [...adminInboxData];
  if (currentAdminFilter === 'unread') {
    filtered = filtered.filter(c => !c.read);
  } else if (currentAdminFilter === 'pinned') {
    filtered = filtered.filter(c => !!c.pinned);
  }

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div style="text-align:center;padding:48px 20px;color:var(--text-muted);">
        <div style="margin-bottom:12px;opacity:0.6;"><span class="svg-icon-xl" data-svg="heart"></span></div>
        <p style="font-size:0.92rem;font-weight:700;color:var(--text-primary);margin-bottom:4px;">Chưa có lời tâm sự nào trong mục này</p>
        <p style="font-size:0.82rem;">Khi bạn đọc gửi chia sẻ, danh sách sẽ hiển thị đầy đủ tại đây.</p>
      </div>
    `;
    Icons.renderAll();
    return;
  }

  listEl.innerHTML = filtered.map(item => {
    const timeAgoStr = formatTimeAgo(item.createdAt);
    return `
      <div class="admin-cf-card ${item.read ? 'is-read' : 'is-unread'} ${item.pinned ? 'is-pinned' : ''}" id="cfCard_${item.id}">
        <div class="admin-cf-meta">
          <span class="admin-cf-name">${item.isAnonymous ? '✦ Ẩn danh' : escapeHtml(item.senderName)}</span>
          ${item.senderEmail ? `<span style="font-size:0.75rem;color:var(--text-muted);">(${escapeHtml(item.senderEmail)})</span>` : ''}
          <span class="admin-category-tag">${escapeHtml(item.category || 'Tâm sự')}</span>
          <span class="admin-cf-time">${timeAgoStr}</span>
        </div>
        <div class="admin-cf-content">${escapeHtml(item.content).replace(/\n/g, '<br>')}</div>
        <div class="admin-cf-actions">
          <button class="admin-act-btn ${item.read ? '' : 'act-primary'}" onclick="handleToggleRead('${item.id}', ${!item.read})" title="${item.read ? 'Đánh dấu chưa đọc' : 'Đánh dấu đã đọc'}">
            <span class="svg-icon-xs" data-svg="${item.read ? 'mail' : 'check'}"></span>
            <span>${item.read ? 'Chưa đọc' : 'Đã đọc'}</span>
          </button>
          <button class="admin-act-btn ${item.pinned ? 'act-pinned' : ''}" onclick="handleTogglePin('${item.id}')" title="Ghim lên đầu">
            <span class="svg-icon-xs" data-svg="star" style="${item.pinned ? 'color:var(--accent-gold);fill:var(--accent-gold);' : ''}"></span>
            <span>${item.pinned ? 'Đã ghim' : 'Ghim'}</span>
          </button>
          <button class="admin-act-btn act-delete" onclick="handleDeleteConfession('${item.id}')" title="Xóa tâm sự này">
            <span class="svg-icon-xs" data-svg="trash"></span>
            <span>Xóa</span>
          </button>
        </div>
      </div>
    `;
  }).join('');

  Icons.renderAll();
}

async function handleToggleRead(id, newStatus) {
  try {
  if (typeof markConfessionRead === 'function') {
    await markConfessionRead(id, newStatus);
    const item = adminInboxData.find(c => c.id === id);
    if (item) item.read = newStatus;
    renderAdminInboxList();
    syncAdminVisibility();
  }
  } catch { showToast('Chưa cập nhật được hòm thư. Vui lòng thử lại.'); }
}

async function handleTogglePin(id) {
  try {
  if (typeof toggleConfessionPin === 'function') {
    const isPinned = await toggleConfessionPin(id);
    const item = adminInboxData.find(c => c.id === id);
    if (item) item.pinned = isPinned;
    adminInboxData.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
    renderAdminInboxList();
  }
  } catch { showToast('Chưa cập nhật được hòm thư. Vui lòng thử lại.'); }
}

async function handleDeleteConfession(id) {
  try {
  if (!confirm('Bạn có chắc muốn xóa lời tâm sự này?')) return;
  if (typeof deleteConfession === 'function') {
    await deleteConfession(id);
    adminInboxData = adminInboxData.filter(c => c.id !== id);
    renderAdminInboxList();
    syncAdminVisibility();
    showToast('Đã xóa tâm sự thành công!');
  }
  } catch { showToast('Chưa cập nhật được hòm thư. Vui lòng thử lại.'); }
}

function exportConfessionsJson() {
  if (!adminInboxData.length) {
    showToast('Không có dữ liệu tâm sự để xuất!');
    return;
  }
  const blob = new Blob([JSON.stringify(adminInboxData, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `tam-su-sunny-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  showToast('Đã xuất toàn bộ tâm sự về máy!');
}

function formatTimeAgo(isoDate) {
  if (!isoDate) return '';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return new Date(isoDate).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ── 17F. BẢNG CHIA SẺ RIÊNG (Custom Image Share Modal) ──
let shareActiveMsgId = null;

async function openCustomShareModal(msgId) {
  try {
  const id = msgId || currentMessageId || 1;
  shareActiveMsgId = id;
  const msg = getMessageById(id, activeTopic.id);
  if (!msg) return;

  const modal = document.getElementById('customShareModal');
  if (!modal) return;

  const imgEl = document.getElementById('shareModalImg');
  const titleEl = document.getElementById('shareModalMsgTitle');
  const descEl = document.getElementById('shareModalMsgDesc');

  if (imgEl) imgEl.src = await getShareableCardImageUrl(msg, activeTopic);
  if (titleEl) titleEl.textContent = msg.name;
  if (descEl) descEl.textContent = `"${msg.desc}"`;

  if (window.AppAnimations && typeof AppAnimations.openModal === 'function') {
    AppAnimations.openModal(modal, '.custom-share-card');
  } else {
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
  }
  Icons.renderAll();
  } catch { showToast('Chưa tải được ảnh chia sẻ.'); }
}

function closeCustomShareModal(e) {
  if (e && e.target !== document.getElementById('customShareModal') && !e.target.closest('.modal-close-round')) return;
  const modal = document.getElementById('customShareModal');
  if (!modal) return;
  if (window.AppAnimations && typeof AppAnimations.closeModal === 'function') {
    AppAnimations.closeModal(modal, '.custom-share-card');
  } else {
    modal.classList.remove('show');
    document.body.style.overflow = '';
  }
}

async function copyMessagePhotoToClipboard() {
  if (!shareActiveMsgId) return;
  const btn = document.getElementById('copyPhotoBtn');
  const originalHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `${Icons.get('sparkles', 'svg-icon-sm')} Đang chép ảnh...`;
  }

  try {
    const imgPath = await getShareableCardImageUrl(getMessageById(shareActiveMsgId, activeTopic.id), activeTopic);
    const response = await fetch(imgPath);
    const blob = await response.blob();
    const imageBitmap = await createImageBitmap(blob);
    const copyCanvas = document.createElement('canvas');
    copyCanvas.width = imageBitmap.width; copyCanvas.height = imageBitmap.height;
    copyCanvas.getContext('2d').drawImage(imageBitmap, 0, 0);
    imageBitmap.close();
    const pngBlob = await new Promise(resolve => copyCanvas.toBlob(resolve, 'image/png'));
    
    if (navigator.clipboard && window.ClipboardItem) {
      const item = new ClipboardItem({ 'image/png': pngBlob });
      await navigator.clipboard.write([item]);
      
      if (btn) {
        btn.innerHTML = `${Icons.get('check', 'svg-icon-sm')} Đã Sao Chép Ảnh!`;
        btn.style.background = 'linear-gradient(135deg, #10B981, #059669)';
      }
      sounds.playChime();
      showToast('Đã sao chép ảnh! Bạn có thể dán (Ctrl+V) ngay vào Messenger, Zalo hoặc Facebook.');
      
      setTimeout(() => {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = originalHtml;
          btn.style.background = '';
        }
      }, 2400);
      return;
    }
  } catch (err) {
    console.warn('Lỗi chép ảnh blob vào clipboard:', err);
  }

  // Fallback
  const msg = getMessageById(shareActiveMsgId, activeTopic.id);
  const textFallback = `[Thông điệp hôm nay] ${msg.name}: "${msg.desc}" — Cùng rút thông điệp tại: ${window.location.origin}${window.location.pathname}`;
  try {
    await navigator.clipboard.writeText(textFallback);
    showToast('Đã sao chép lời trích dẫn! Nhấn "Tải Ảnh" để lưu tranh ảnh gửi bạn bè nhé.');
  } catch (_) {
    showToast('Vui lòng nhấn nút "Tải Ảnh" để lưu ảnh về máy!');
  }

  if (btn) {
    btn.disabled = false;
    btn.innerHTML = originalHtml;
  }
}

async function downloadMessagePhoto() {
  try {
    if (!shareActiveMsgId) return;
    const msg = getMessageById(shareActiveMsgId, activeTopic.id);
    const imgPath = await getShareableCardImageUrl(msg, activeTopic);
    const ext = imgPath.startsWith('data:image/png') ? 'png' : 'webp';
    const a = document.createElement('a');
    a.href = imgPath;
    a.download = `thong-diep-${activeTopic.id}-${String(msg.id).padStart(2, '0')}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Đang tải ảnh thông điệp về thiết bị!');
  } catch { showToast('Chưa tải được ảnh.'); }
}

function shareViaFacebook() {
  if (!shareActiveMsgId) return;
  const msg = getMessageById(shareActiveMsgId, activeTopic.id);
  const url = encodeURIComponent(window.location.href);
  const quote = encodeURIComponent(`Thông điệp tâm thức: "${msg.name}" — ${msg.desc}`);
  if (navigator.clipboard) {
    navigator.clipboard.writeText(`"${msg.name}" — ${msg.desc}\n\nTrạm sạc tâm hồn: ${window.location.href}`);
  }
  showToast('Đã chép nội dung thông điệp để bạn dán kèm bài viết Facebook!');
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${quote}`, '_blank', 'width=640,height=580,noopener,noreferrer');
}

function shareViaMessenger() {
  if (!shareActiveMsgId) return;
  const msg = getMessageById(shareActiveMsgId, activeTopic.id);
  const url = encodeURIComponent(window.location.href);
  copyMessagePhotoToClipboard();
  const messengerUrl = `https://www.facebook.com/dialog/send?link=${url}&app_id=291494419107518&redirect_uri=${url}`;
  window.open(messengerUrl, '_blank', 'width=640,height=580,noopener,noreferrer');
}

function shareViaInstagramStory() {
  closeCustomShareModal();
  exportTodayStory();
}

function copyShareQuoteText() {
  if (!shareActiveMsgId) return;
  const msg = getMessageById(shareActiveMsgId, activeTopic.id);
  const quoteText = `✦ THÔNG ĐIỆP TÂM THỨC ✦\n"${msg.name}"\n${msg.desc}\n\nKhám phá trạm sạc tâm hồn cùng Sunny:\n${window.location.href}`;
  navigator.clipboard.writeText(quoteText).then(() => {
    sounds.playClick();
    showToast('Đã sao chép toàn bộ lời trích dẫn vào bộ nhớ tạm!');
  }).catch(() => showToast('Chưa thể sao chép. Vui lòng thử lại trên trình duyệt hỗ trợ bộ nhớ tạm.'));
}

// ── 18. XUẤT SAO LƯU DỮ LIỆU & ĐĂNG XUẤT ──
function exportDataJson() {
  const backupData = {
    user: currentUser,
    history: getHistory(),
    streak: getStreak(),
    avatarGlyph: currentAvatarGlyph,
    exportedAt: new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `vong-quay-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  showToast('Đã tải tệp JSON sao lưu về máy!');
}

async function doUserLogout() {
  if (confirm('Bạn có chắc muốn đăng xuất?')) {
    try {
      await logoutUser();
      location.href = 'login.html';
    } catch (_) {
      showToast('Chưa thể đăng xuất. Vui lòng kiểm tra kết nối và thử lại.');
    }
  }
}

// ── 19. HIỆU ỨNG CONFETTI HOÀNG KIM ──
function launchConfettiEffect() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.getElementById('confettiCanvas');
  c.width = window.innerWidth;
  c.height = window.innerHeight;
  const cCtx = c.getContext('2d');
  const particles = [];
  const colors = ['#DDA73A', '#E06D44', '#F79C74', '#4E9B79', '#FFFFFF', '#F6D365'];

  for (let i = 0; i < 45; i++) {
    particles.push({
      x: c.width / 2,
      y: c.height / 2,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.75) * 18,
      size: 6 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 12,
      alpha: 1
    });
  }

  function loop() {
    cCtx.clearRect(0, 0, c.width, c.height);
    let alive = false;
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.38;
      p.rot += p.vr;
      p.alpha -= 0.014;
      if (p.alpha > 0) {
        alive = true;
        cCtx.save();
        cCtx.globalAlpha = p.alpha;
        cCtx.translate(p.x, p.y);
        cCtx.rotate((p.rot * Math.PI) / 180);
        cCtx.fillStyle = p.color;
        cCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        cCtx.restore();
      }
    });
    if (alive) requestAnimationFrame(loop);
    else cCtx.clearRect(0, 0, c.width, c.height);
  }
  requestAnimationFrame(loop);
}

// Khởi chạy khi tài liệu tải xong
document.addEventListener('DOMContentLoaded', initApp);

// Keyboard equivalents for compact visual controls.
document.addEventListener('keydown', event => {
  const button = event.target.closest('[role="button"]');
  if (button && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); button.click(); }
  if (event.target.id === 'chillProgressBar') {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); bgMusic.seekBy(event.key === 'ArrowRight' ? 5 : -5); }
    if (event.key === 'Home') { event.preventDefault(); bgMusic.seekTo(0); }
    if (event.key === 'End') { event.preventDefault(); bgMusic.seekTo(bgMusic.audio.duration || 0); }
  }
});
