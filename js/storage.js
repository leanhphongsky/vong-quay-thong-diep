// ============================================================
// STORAGE & SUPABASE SYNC SERVICE v3.0
// Hỗ trợ 7 Chủ đề độc lập · Ngày Việt Nam UTC+7 · Bảo mật Admin
// ============================================================

const STORAGE_KEYS = {
  USER:        'vqtd_user',
  HISTORY:     'vqtd_history',
  STREAK:      'vqtd_streak',
  CONFESSIONS: 'vqtd_confessions'
};

const ADMIN_EMAILS = [
  'dangphuongvietnam@gmail.com',
  'chuyengiatamlysunny@gmail.com'
];
let authenticatedUserId = null;
let adminConfessionsCache = [];
// Hòm thư riêng chỉ dùng bộ nhớ phiên. Không đọc/ghi lại cache cũ;
// dữ liệu legacy cần được chủ thiết bị rà soát trước khi xóa thủ công.

// ---- Suy luận chủ đề từ ID thông điệp (tương thích ngược 100%) ----
function resolveTopicFromMsgId(messageId, explicitTopicId) {
  if (explicitTopicId && typeof explicitTopicId === 'string') return explicitTopicId;
  if (typeof inferTopicIdFromMessageId === 'function') {
    return inferTopicIdFromMessageId(messageId);
  }
  const n = Number(messageId);
  if (n >= 101 && n < 200) return 'su-nghiep';
  if (n >= 201 && n < 300) return 'hon-nhan';
  if (n >= 301 && n < 400) return 'nuoi-day-con';
  if (n >= 501 && n < 600) return 'suc-khoe-tinh-than';
  if (n >= 601 && n < 700) return 'tam-linh';
  if (n >= 701 && n < 800) return 'tien-hon-nhan';
  return 'tri-tam-khai-sang';
}

// ---- Dynamic User-Scoped Cache Keys ----
function getUserHistoryKey(u) {
  const user = u || getLocalUser();
  if (user && user.id && user.id !== 'guest') {
    return `${STORAGE_KEYS.HISTORY}_${user.id}`;
  }
  return `${STORAGE_KEYS.HISTORY}_guest`;
}

function getUserStreakKey(u) {
  const user = u || getLocalUser();
  if (user && user.id && user.id !== 'guest') {
    return `${STORAGE_KEYS.STREAK}_${user.id}`;
  }
  return `${STORAGE_KEYS.STREAK}_guest`;
}

// ---- Local Cache Helpers ----
function getLocalUser() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER)); }
  catch { return null; }
}

function saveLocalUser(user) {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
}

function clearLocalUser() {
  localStorage.removeItem(STORAGE_KEYS.USER);
  authenticatedUserId = null;
  adminConfessionsCache = [];
}

function getLocalHistory(userId) {
  try {
    const key = userId ? `${STORAGE_KEYS.HISTORY}_${userId}` : getUserHistoryKey();
    const raw = localStorage.getItem(key);
    let list = [];
    if (raw) {
      list = JSON.parse(raw) || [];
    } else {
      const legacy = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (legacy && (!userId || userId === 'guest')) list = JSON.parse(legacy) || [];
    }
    return list.map(item => ({
      ...item,
      topicId: resolveTopicFromMsgId(item.messageId, item.topicId)
    }));
  } catch {
    return [];
  }
}

function saveLocalHistory(hist, userId) {
  const key = userId ? `${STORAGE_KEYS.HISTORY}_${userId}` : getUserHistoryKey();
  localStorage.setItem(key, JSON.stringify(hist));
}

function getLocalStreak(userId) {
  try {
    const key = userId ? `${STORAGE_KEYS.STREAK}_${userId}` : getUserStreakKey();
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
    const legacy = localStorage.getItem(STORAGE_KEYS.STREAK);
    if (legacy && (!userId || userId === 'guest')) return JSON.parse(legacy);
    return { count: 0, lastDate: null };
  } catch {
    return { count: 0, lastDate: null };
  }
}

function saveLocalStreak(streak, userId) {
  const key = userId ? `${STORAGE_KEYS.STREAK}_${userId}` : getUserStreakKey();
  localStorage.setItem(key, JSON.stringify(streak));
}

// ---- Ngày quay đổi lúc 00:00 Việt Nam (UTC+7), không phụ thuộc múi giờ thiết bị ----
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function formatVietnamDate(date) {
  return new Date(date.getTime() + VIETNAM_OFFSET_MS).toISOString().slice(0, 10);
}

function getTodayStr() {
  return formatVietnamDate(new Date());
}

function getYesterdayStr() {
  return formatVietnamDate(new Date(Date.now() - DAY_MS));
}

function secondsUntilMidnight() {
  const now = Date.now();
  const nextMidnight = (Math.floor((now + VIETNAM_OFFSET_MS) / DAY_MS) + 1) * DAY_MS - VIETNAM_OFFSET_MS;
  return Math.max(0, Math.ceil((nextMidnight - now) / 1000));
}

// ---- Supabase Auth Wrappers ----
async function getCurrentUser() {
  if (sbClient) {
    try {
      const { data, error } = await sbClient.auth.getSession();
      if (error) throw error;
      const session = data?.session;
      if (session && session.user) {
        const emailLower = (session.user.email || '').toLowerCase().trim();
        const isAdmin = ADMIN_EMAILS.includes(emailLower);
        const u = {
          id: session.user.id,
          email: session.user.email,
          name: session.user.user_metadata?.name || (isAdmin ? 'TS. Sunny Đặng Phương' : (session.user.email || '').split('@')[0]),
          role: isAdmin ? 'admin' : 'member',
          authVerified: true,
          authSource: 'supabase'
        };
        authenticatedUserId = u.id;
        saveLocalUser(u);
        setAdminSession(isAdmin);
        return u;
      }
      const local = getLocalUser();
      authenticatedUserId = null;
      if (local?.id && local.id !== 'guest') clearLocalUser();
      setAdminSession(false);
      return getLocalUser();
    } catch (_) {}
  }
  authenticatedUserId = null;
  const local = getLocalUser();
  // Không khôi phục phiên admin từ localStorage khi không còn phiên Supabase.
  // Quyền quản trị phải đến từ Supabase Auth và RLS, không từ dữ liệu phía client.
  if (local?.role === 'admin' || local?.id === 'admin_sunny') {
    clearLocalUser();
    setAdminSession(false);
    return null;
  }
  return local;
}

async function loginWithEmail(email, password) {
  const normEmail = (email || '').trim().toLowerCase();

  if (sbClient) {
    try {
      const { data, error } = await sbClient.auth.signInWithPassword({ email: normEmail, password });
      if (!error && data?.user) {
        const isAdmin = ADMIN_EMAILS.includes((data.user.email || '').toLowerCase().trim());
        const user = {
          id: data.user.id,
          email: data.user.email,
          name: data.user.user_metadata?.name || (isAdmin ? 'TS. Sunny Đặng Phương' : data.user.email.split('@')[0]),
          role: isAdmin ? 'admin' : 'member',
          authVerified: true,
          authSource: 'supabase'
        };
        authenticatedUserId = user.id;
        saveLocalUser(user);
        setAdminSession(isAdmin);
        await syncDataFromSupabase(user.id);
        return user;
      }
      if (error) throw error;
    } catch (err) {
      throw err;
    }
  }

  throw new Error('Dịch vụ đồng bộ Cloud chưa sẵn sàng.');
}

async function registerWithEmail(name, email, password) {
  const normEmail = (email || '').trim().toLowerCase();
  if (sbClient) {
    const { data, error } = await sbClient.auth.signUp({
      email: normEmail,
      password,
      options: { data: { name } }
    });
    if (error) throw error;
    if (!data?.session) {
      return { requiresEmailConfirmation: true, email: normEmail };
    }
    if (data.user) {
      const user = {
        id: data.user.id,
        email: data.user.email,
        name: name || data.user.email.split('@')[0],
        role: 'member',
        authVerified: true,
        authSource: 'supabase'
      };
      authenticatedUserId = user.id;
      saveLocalUser(user);
      return user;
    }
  }
  throw new Error('Dịch vụ đồng bộ Cloud chưa sẵn sàng.');
}

async function logoutUser() {
  if (sbClient) {
    const { error } = await sbClient.auth.signOut();
    if (error) throw new Error('Chưa đăng xuất được. Vui lòng kiểm tra kết nối và thử lại.');
  }
  clearLocalUser();
  setAdminSession(false);
}

// ---- Sync Data With Supabase (Bảo toàn topicId 100%) ----
async function syncDataFromSupabase(userId) {
  if (!sbClient || !userId || userId === 'guest' || userId === 'admin_sunny') return;

  try {
    let historyData = null;
    let hErr = null;

    // Chọn toàn bộ cột để tương thích với cả schema cũ và schema đã nâng cấp.
    // PostgREST trả các cột đang tồn tại, còn các thuộc tính tùy chọn bên dưới
    // được suy ra khi thiếu (topic_id từ message_id, note/action_done từ local).
    const resWithTopic = await sbClient
      .from('spin_history')
      .select('*')
      .eq('user_id', userId)
      .order('spin_date', { ascending: false });

    if (resWithTopic.error) {
      // Older production tables may be missing topic_id, note, or action_done.
      // Read only the original columns so a stale schema cannot break the app.
      const resLegacy = await sbClient
        .from('spin_history')
        .select('message_id, spin_date')
        .eq('user_id', userId)
        .order('spin_date', { ascending: false });
      historyData = resLegacy.data;
      hErr = resLegacy.error;
    } else {
      historyData = resWithTopic.data;
      hErr = resWithTopic.error;
    }

    if (!hErr && Array.isArray(historyData)) {
      let localHist = getLocalHistory(userId);
      // Đẩy lại lượt quay đã lưu khi offline, chỉ khi Cloud chưa có ngày/chủ đề đó.
      for (const item of localHist.filter(h => h.pendingSpin)) {
        const remote = historyData.find(h => h.spin_date === item.date && resolveTopicFromMsgId(h.message_id, h.topic_id) === item.topicId);
        if (remote) {
          item.pendingSpin = false;
          continue;
        }
        const payload = { user_id: userId, message_id: item.messageId, spin_date: item.date, topic_id: item.topicId, note: item.note || '', action_done: !!item.actionDone };
        let result = await sbClient.from('spin_history').insert(payload);
        if (result.error) {
          const legacyPayload = { user_id: userId, message_id: item.messageId, spin_date: item.date };
          result = await sbClient.from('spin_history').insert(legacyPayload);
        }
        if (!result.error) {
          item.pendingSpin = false;
          item.pendingNote = false;
          historyData.push(payload);
        }
      }
      const latestHistory = getLocalHistory(userId);
      latestHistory.forEach(item => {
        const saved = localHist.find(h => h.date === item.date && h.topicId === item.topicId);
        if (saved && !saved.pendingSpin) item.pendingSpin = false;
        if (saved && !saved.pendingNote && saved.noteUpdatedAt === item.noteUpdatedAt) item.pendingNote = false;
      });
      localHist = latestHistory;
      const mergedMap = new Map();

      // Đưa dữ liệu local vào trước để giữ những lượt quay offline chưa kịp đẩy lên
      localHist.forEach(item => {
        const tId = resolveTopicFromMsgId(item.messageId, item.topicId);
        mergedMap.set(`${item.date}__${tId}`, { ...item, topicId: tId });
      });

      // Hợp nhất dữ liệu từ Cloud
      historyData.forEach(item => {
        const tId = resolveTopicFromMsgId(item.message_id, item.topic_id);
        const key = `${item.spin_date}__${tId}`;
        const existing = mergedMap.get(key);
        mergedMap.set(key, {
          ...existing,
          date: item.spin_date,
          messageId: item.message_id,
          topicId: tId,
          note: existing?.pendingNote ? existing.note : (item.note ?? existing?.note ?? ''),
          actionDone: existing?.pendingNote ? existing.actionDone : (item.action_done !== undefined ? !!item.action_done : (existing?.actionDone || false))
        });
      });

      const merged = Array.from(mergedMap.values()).sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0));
      saveLocalHistory(merged, userId);
      for (const item of merged.filter(h => h.pendingNote && !h.pendingSpin)) {
        const { data, error } = await sbClient.from('spin_history')
          .update({ note: item.note || '', action_done: !!item.actionDone })
          .eq('user_id', userId).eq('spin_date', item.date).eq('message_id', item.messageId)
          .select('message_id');
        if (!error && data?.length) clearPendingNote(userId, item);
      }
    }

    const { data: profile, error: pErr } = await sbClient
      .from('profiles')
      .select('streak_count, last_spin_date')
      .eq('id', userId)
      .single();

    if (!pErr && profile) {
      const localStreak = getLocalStreak(userId);
      if (!localStreak.lastDate || (profile.last_spin_date && profile.last_spin_date >= localStreak.lastDate)) {
        saveLocalStreak({
          count: profile.last_spin_date === localStreak.lastDate ? Math.max(profile.streak_count || 0, localStreak.count || 0) : (profile.streak_count || 0),
          lastDate: profile.last_spin_date || null
        }, userId);
      }
    }
  } catch (err) {
    console.warn('Lỗi đồng bộ từ Supabase:', err);
  }
}

async function recordSpinToCloud(messageId, topicId = null) {
  const user = getLocalUser();
  const today = getTodayStr();
  const userId = user?.id;
  const tId = resolveTopicFromMsgId(
    messageId,
    topicId || (typeof getCurrentTopic === 'function' ? getCurrentTopic().id : 'tri-tam-khai-sang')
  );

  const history = getLocalHistory(userId);
  const existingToday = history.find(h => h.date === today && h.topicId === tId);
  if (!existingToday) {
    history.unshift({ date: today, messageId, topicId: tId, note: '', actionDone: false, pendingSpin: true });
    saveLocalHistory(history, userId);
  }

  const yesterday = getYesterdayStr();
  const streak = getLocalStreak(userId);
  if (streak.lastDate !== today) {
    if (streak.lastDate === yesterday) {
      streak.count++;
    } else {
      streak.count = 1;
    }
    streak.lastDate = today;
    saveLocalStreak(streak, userId);
  }

  if (!existingToday && sbClient && user && user.id && user.id !== 'guest' && user.id !== 'admin_sunny') {
    try {
      let { error: insErr } = await sbClient.from('spin_history').insert({
        user_id: user.id,
        message_id: messageId,
        spin_date: today,
        topic_id: tId
      });
      if (insErr) {
        const fallback = await sbClient.from('spin_history').insert({
          user_id: user.id,
          message_id: messageId,
          spin_date: today
        });
        insErr = fallback.error;
      }
      if (insErr) throw insErr;
      const latestHistory = getLocalHistory(userId);
      const syncedItem = latestHistory.find(h => h.date === today && h.topicId === tId);
      if (syncedItem) syncedItem.pendingSpin = false;
      saveLocalHistory(latestHistory, userId);

      await sbClient.from('profiles').upsert({
        id: user.id,
        username: user.name || '',
        streak_count: streak.count,
        last_spin_date: today,
        total_spins: history.length
      });
    } catch (err) {
      console.warn('Ghi nhận lượt quay lên Cloud gặp lỗi:', err);
    }
  }

  return { history, streak };
}

// Lưu nhật ký / cảm nhận cá nhân & trạng thái hoàn thành hành động theo đúng chủ đề
async function saveMessageNote(dateStr, noteText, actionDone = null, topicId = null) {
  const user = getLocalUser();
  const userId = user?.id;
  const history = getLocalHistory(userId);
  const tId = topicId || (typeof getCurrentTopic === 'function' ? getCurrentTopic().id : null);

  const item = history.find(h => h.date === dateStr && (!tId || h.topicId === tId));
  if (!item) return false;
  if (noteText !== null && noteText !== undefined) item.note = noteText;
  if (actionDone !== null) item.actionDone = !!actionDone;
  item.pendingNote = true;
  item.noteUpdatedAt = Math.max(Date.now(), (Number(item.noteUpdatedAt) || 0) + 1);
  saveLocalHistory(history, userId);
  if (item.pendingSpin) return true;

  if (sbClient && user && user.id && user.id !== 'guest' && user.id !== 'admin_sunny') {
    try {
      const updatePayload = {};
      if (noteText !== null && noteText !== undefined) updatePayload.note = noteText;
      if (actionDone !== null) updatePayload.action_done = !!actionDone;

      let query = sbClient
        .from('spin_history')
        .update(updatePayload)
        .eq('user_id', user.id)
        .eq('spin_date', dateStr);

      if (item?.messageId) {
        query = query.eq('message_id', item.messageId);
      }
      const { data, error } = await query.select('message_id');
      if (error) throw error;
      if (data?.length) clearPendingNote(userId, item);
    } catch (e) {
      console.warn('Lưu ghi chú lên Supabase gặp lỗi:', e);
    }
  }
  return true;
}

function clearPendingNote(userId, savedItem) {
  const current = getLocalHistory(userId);
  const item = current.find(h => h.date === savedItem.date && h.topicId === savedItem.topicId);
  // Một thao tác lưu cũ không được xóa trạng thái chờ của nội dung mới hơn.
  if (item && item.noteUpdatedAt === savedItem.noteUpdatedAt) {
    item.pendingNote = false;
    saveLocalHistory(current, userId);
  }
}

function getCloudConnectionInfo() {
  const user = getLocalUser();
  const isGuest = !user || !user.id || user.id === 'guest';
  return {
    isConfigured: !!sbClient,
    isGuest,
    user: isGuest ? null : user,
    projectUrl: typeof SUPABASE_URL !== 'undefined' ? SUPABASE_URL : ''
  };
}

// ---- Compatibility Functions ----
function getUser() { return getLocalUser(); }
function saveUser(u) {
  saveLocalUser(u);
  if (sbClient && u && u.id && u.id !== 'guest' && u.id !== 'admin_sunny') {
    sbClient.from('profiles').upsert({
      id: u.id,
      username: u.name || ''
    }).then(() => {}).catch(() => {});
  }
}
function clearUser() { clearLocalUser(); }
function getHistory() { return getLocalHistory(); }
function getSpinHistory(userId) { return getLocalHistory(userId); }
function getStreak() { return getLocalStreak(); }

function getTodaySpin(topicId) {
  const history = getLocalHistory();
  const today = getTodayStr();
  if (topicId) {
    return history.find(h => h.date === today && h.topicId === topicId) || null;
  }
  return history.find(h => h.date === today) || null;
}

function hasSpunToday(topicId) {
  return getTodaySpin(topicId) !== null;
}

function uniqueMessagesCount(topicId) {
  const history = getLocalHistory();
  if (topicId) {
    const filtered = history.filter(h => h.topicId === topicId);
    return new Set(filtered.map(h => h.messageId)).size;
  }
  return new Set(history.map(h => h.messageId)).size;
}

// ============================================================
// HÒM THƯ TÂM SỰ ĐẾN SUNNY & QUẢN TRỊ ADMIN BẢO MẬT
// ============================================================

async function sendConfessionToSunny({ senderName, senderEmail, category, content, isAnonymous }) {
  if (!content || !content.trim()) {
    throw new Error('Vui lòng nhập nội dung tâm sự.');
  }
  if (!sbClient) throw new Error('Chưa kết nối được hòm thư. Nội dung của bạn vẫn được giữ trong biểu mẫu.');

  const confession = {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() :
      'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const value = Math.floor(Math.random() * 16);
        return (c === 'x' ? value : (value & 3) | 8).toString(16);
      }),
    senderName: isAnonymous ? 'Ẩn danh' : (senderName?.trim() || 'Người bạn bình an'),
    senderEmail: senderEmail ? senderEmail.trim() : '',
    category: category || 'Bình an nội tâm',
    content: content.trim(),
    isAnonymous: !!isAnonymous,
    read: false,
    pinned: false,
    createdAt: new Date().toISOString()
  };

  const { error } = await sbClient.from('confessions').insert({
        id: confession.id,
        sender_name: confession.senderName,
        sender_email: confession.senderEmail,
        category: confession.category,
        content: confession.content,
        is_anonymous: confession.isAnonymous,
        read: false,
        pinned: false
      });
  if (error) throw new Error('Chưa gửi được tâm sự. Vui lòng giữ nội dung và thử lại khi có kết nối.');

  return { success: true, confession };
}

/**
 * Kiểm tra quyền Admin chặt chẽ:
 * Không bao giờ cấp quyền dựa trên tên hiển thị (user.name) hay chuỗi con email để chống giả mạo.
 */
function isAdminUser(user) {
  const u = user || getLocalUser();
  if (!u || u.id === 'guest') return false;
  const email = (u.email || '').toLowerCase().trim();
  const isVerifiedAdminEmail = ADMIN_EMAILS.includes(email);
  if (isVerifiedAdminEmail && u.id === authenticatedUserId && u.authSource === 'supabase' && u.authVerified === true && u.role === 'admin') {
    return true;
  }
  return false;
}

function setAdminSession(active = true) {
  if (typeof sessionStorage === 'undefined') return;
  if (active) {
    sessionStorage.setItem('vqtd_admin_session', 'true');
  } else {
    sessionStorage.removeItem('vqtd_admin_session');
  }
}

async function getConfessionsForAdmin() {
  requireAdminCloud();
  const { data, error } = await sbClient.from('confessions').select('*').order('created_at', { ascending: false });
  if (error || !Array.isArray(data)) {
    adminConfessionsCache = [];
    throw new Error('Chưa tải được hòm thư. Vui lòng thử lại.');
  }
  adminConfessionsCache = data.map(item => ({
    id: item.id, senderName: item.sender_name || 'Ẩn danh', senderEmail: item.sender_email || '',
    category: item.category || 'Bình an', content: item.content || '', isAnonymous: !!item.is_anonymous,
    read: !!item.read, pinned: !!item.pinned, createdAt: item.created_at
  }));
  return adminConfessionsCache.map(item => ({ ...item }));
}

function requireAdminCloud() {
  if (!isAdminUser() || !sbClient) {
    adminConfessionsCache = [];
    throw new Error('Vui lòng đăng nhập tài khoản quản trị để truy cập hòm thư.');
  }
}

async function markConfessionRead(id, isRead = true) {
  requireAdminCloud();
  const { data, error } = await sbClient.from('confessions').update({ read: !!isRead }).eq('id', id).select('id');
  if (error || !data?.length) throw new Error('Chưa cập nhật được trạng thái tâm sự.');
  const target = adminConfessionsCache.find(c => c.id === id);
  if (target) target.read = !!isRead;
  return true;
}

async function toggleConfessionPin(id) {
  requireAdminCloud();
  const target = adminConfessionsCache.find(c => c.id === id);
  if (!target) throw new Error('Vui lòng tải lại hòm thư trước khi ghim tâm sự.');
  const pinned = !target.pinned;
  const { data, error } = await sbClient.from('confessions').update({ pinned }).eq('id', id).select('id');
  if (error || !data?.length) throw new Error('Chưa cập nhật được ghim tâm sự.');
  target.pinned = pinned;
  return pinned;
}

async function deleteConfession(id) {
  requireAdminCloud();
  const { data, error } = await sbClient.from('confessions').delete().eq('id', id).select('id');
  if (error || !data?.length) throw new Error('Chưa xóa được tâm sự.');
  adminConfessionsCache = adminConfessionsCache.filter(c => c.id !== id);
  return true;
}
