const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function storageHarness(options = {}) {
  const state = { rows: options.rows || [], confessions: [], failUpdate: false, failInsert: false, calls: [], ...options };
  const saved = new Map();
  const localStorage = { getItem: k => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, String(v)), removeItem: k => saved.delete(k) };
  if (state.legacyConfessions) localStorage.setItem('vqtd_confessions', state.legacyConfessions);
  const sbClient = {
    auth: {
      getSession: async () => ({ data: { session: state.session || null }, error: state.sessionError || null }),
      signOut: async () => ({ error: state.signOutError || null }),
      signUp: async () => ({ data: state.signup, error: null })
    },
    from(table) {
      let action = 'select', payload, filters = [];
      const query = {
        select(...fields) { query.selectedFields = fields; return query; },
        insert(value) { action = 'insert'; payload = value; return query; },
        update(value) { action = 'update'; payload = value; return query; },
        delete() { action = 'delete'; return query; },
        upsert(value) { action = 'upsert'; payload = value; return query; },
        eq(key, value) { filters.push([key, value]); return query; },
        order() { return query; },
        single() { return query; },
        then(resolve, reject) {
          state.calls.push({ table, action, payload, filters, selectedFields: query.selectedFields || [] });
          let result = { data: null, error: null };
          if (table === 'profiles') result.data = state.profile || null;
          if (table === 'spin_history' || table === 'confessions') {
            const rows = table === 'spin_history' ? state.rows : state.confessions;
            const matches = rows.filter(row => filters.every(([k, v]) => row[k] === v));
            if (action === 'select') {
              if (state.failSelect) result.error = { message: 'offline' };
              else result.data = matches.map(row => ({ ...row }));
            }
            if (action === 'insert') {
              if (state.failInsert) result.error = { message: 'offline' };
              else rows.push({ ...payload });
            }
            if (action === 'update') {
              if (state.failUpdate) result.error = { message: 'offline' };
              else { matches.forEach(row => Object.assign(row, payload)); result.data = matches; }
            }
            if (action === 'delete') {
              if (state.failDelete) result.error = { message: 'offline' };
              else { matches.forEach(row => rows.splice(rows.indexOf(row), 1)); result.data = matches; }
            }
          }
          return Promise.resolve(result).then(resolve, reject);
        }
      };
      return query;
    }
  };
  const ctx = { localStorage, sessionStorage: localStorage, sbClient, console: { warn() {}, error() {} } };
  if (options.now !== undefined) {
    ctx.Date = class FixedDate extends Date {
      constructor(...args) { super(...(args.length ? args : [state.now])); }
      static now() { return state.now; }
      getFullYear() { throw new Error('Device-local date access is forbidden in Vietnam day helpers'); }
      getMonth() { throw new Error('Device-local date access is forbidden in Vietnam day helpers'); }
      getDate() { throw new Error('Device-local date access is forbidden in Vietnam day helpers'); }
      setHours() { throw new Error('Device-local date access is forbidden in Vietnam day helpers'); }
    };
  }
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/storage.js'), 'utf8'), ctx);
  ctx.saveLocalUser({ id: 'user-1', name: 'Test', email: 'test@example.com' });
  return { ctx, state, localStorage };
}

test('notes never fall back to a different topic or date', async () => {
  const { ctx, state } = storageHarness();
  ctx.saveLocalHistory([{ date: '2026-12-16', messageId: 101, topicId: 'su-nghiep', note: 'giữ lại' }]);
  assert.equal(await ctx.saveMessageNote('2026-12-16', 'không ghi', true, 'hon-nhan'), false);
  assert.equal(await ctx.saveMessageNote('2026-12-15', 'không ghi', true, 'su-nghiep'), false);
  assert.equal(ctx.getLocalHistory()[0].note, 'giữ lại');
  assert.equal(state.calls.length, 0);
});

test('pending offline notes survive merge and retry only the matching card', async () => {
  const remote = { user_id: 'user-1', spin_date: '2026-12-16', message_id: 101, topic_id: 'su-nghiep', note: 'cũ', action_done: false };
  const { ctx, state } = storageHarness({ rows: [remote] });
  ctx.saveLocalHistory([{ date: remote.spin_date, messageId: 101, topicId: remote.topic_id, note: 'cũ' }]);
  state.failUpdate = true;
  await ctx.saveMessageNote(remote.spin_date, 'suy ngẫm mới', true, remote.topic_id);
  await ctx.syncDataFromSupabase('user-1');
  assert.equal(ctx.getLocalHistory()[0].note, 'suy ngẫm mới');
  assert.equal(ctx.getLocalHistory()[0].pendingNote, true);
  state.failUpdate = false;
  await ctx.syncDataFromSupabase('user-1');
  assert.equal(remote.note, 'suy ngẫm mới');
  assert.equal(remote.action_done, true);
  assert.equal(ctx.getLocalHistory()[0].pendingNote, false);
  await ctx.saveMessageNote(remote.spin_date, '', false, remote.topic_id);
  assert.equal(remote.note, '');
  assert.equal(remote.action_done, false);
});

test('history sync reads legacy rows without requesting removed columns', async () => {
  const legacyRow = { user_id: 'user-1', spin_date: '2026-12-16', message_id: 101 };
  const { ctx, state } = storageHarness({ rows: [legacyRow] });
  await ctx.syncDataFromSupabase('user-1');
  const synced = ctx.getLocalHistory()[0];
  assert.equal(synced.date, '2026-12-16');
  assert.equal(synced.messageId, 101);
  assert.equal(synced.topicId, 'su-nghiep');
  assert.equal(synced.note, '');
  assert.equal(synced.actionDone, false);
  const historySelect = state.calls.find(call => call.table === 'spin_history' && call.action === 'select');
  assert.deepEqual(historySelect.selectedFields, ['*']);
});

test('offline spins retry with their notes and do not repeat an existing daily spin', async () => {
  const { ctx, state } = storageHarness();
  state.failInsert = true;
  await ctx.recordSpinToCloud(101, 'su-nghiep');
  await ctx.saveMessageNote(ctx.getTodayStr(), 'ghi khi offline', true, 'su-nghiep');
  assert.equal(ctx.getLocalHistory()[0].pendingSpin, true);
  state.failInsert = false;
  await ctx.syncDataFromSupabase('user-1');
  assert.equal(state.rows.length, 1);
  assert.equal(state.rows[0].note, 'ghi khi offline');
  assert.equal(ctx.getLocalHistory()[0].pendingSpin, false);
  await ctx.recordSpinToCloud(102, 'su-nghiep');
  assert.equal(state.rows.length, 1);
  assert.equal(ctx.getLocalHistory()[0].messageId, 101);
});

test('stale cloud profile does not replace a newer local streak', async () => {
  const { ctx } = storageHarness({ profile: { streak_count: 1, last_spin_date: '2026-12-15' } });
  ctx.saveLocalStreak({ count: 5, lastDate: '2026-12-16' });
  await ctx.syncDataFromSupabase('user-1');
  assert.equal(ctx.getLocalStreak().count, 5);
});

test('signup without a session requests email confirmation without saving a signed-in user', async () => {
  const { ctx } = storageHarness({ signup: { user: { id: 'new-user', email: 'new@example.com' }, session: null } });
  ctx.saveLocalUser({ id: 'guest' });
  const result = await ctx.registerWithEmail('New', 'new@example.com', 'test-only');
  assert.equal(result.requiresEmailConfirmation, true);
  assert.equal(ctx.getLocalUser().id, 'guest');
});

test('admin UI requires a current authenticated session, not a saved local role', async () => {
  const { ctx, state } = storageHarness();
  const forged = { id: 'admin', email: 'dangphuongvietnam@gmail.com', role: 'admin', authSource: 'supabase', authVerified: true };
  ctx.saveLocalUser(forged);
  assert.equal(ctx.isAdminUser(), false);
  assert.equal(await ctx.getCurrentUser(), null);
  state.session = { user: { id: 'admin', email: forged.email, user_metadata: {} } };
  const user = await ctx.getCurrentUser();
  assert.equal(ctx.isAdminUser(user), true);
});

test('legacy history gains topic IDs while keeping the existing storage key', () => {
  const { ctx, localStorage } = storageHarness();
  localStorage.setItem('vqtd_history_user-1', JSON.stringify([{ date: '2026-12-16', messageId: 701 }]));
  assert.equal(ctx.getLocalHistory()[0].topicId, 'tien-hon-nhan');
});

test('confessions are only acknowledged after cloud success and never backed up to local storage', async () => {
  const { ctx, state, localStorage } = storageHarness();
  const draft = { senderName: 'Test', content: 'private test content', isAnonymous: true };
  state.failInsert = true;
  await assert.rejects(ctx.sendConfessionToSunny(draft), /Chưa gửi được/);
  assert.equal(state.confessions.length, 0);
  assert.equal(localStorage.getItem('vqtd_confessions'), null);
  state.failInsert = false;
  const sent = await ctx.sendConfessionToSunny(draft);
  assert.equal(sent.success, true);
  assert.equal(state.confessions.length, 1);
  assert.equal(state.confessions[0].id, sent.confession.id);
  assert.equal(localStorage.getItem('vqtd_confessions'), null);
  state.session = { user: { id: 'admin', email: 'dangphuongvietnam@gmail.com', user_metadata: {} } };
  await ctx.getCurrentUser();
  assert.equal((await ctx.getConfessionsForAdmin()).length, 1);
  assert.equal((await ctx.getConfessionsForAdmin()).length, 1);
  assert.equal(localStorage.getItem('vqtd_confessions'), null);
});

test('admin list and mutations reject cloud errors without modifying cached UI state', async () => {
  const row = { id: 'confession-1', content: 'private', read: false, pinned: false };
  const { ctx, state } = storageHarness({ confessions: [row] });
  await assert.rejects(ctx.getConfessionsForAdmin(), /đăng nhập/);
  state.session = { user: { id: 'admin', email: 'dangphuongvietnam@gmail.com', user_metadata: {} } };
  await ctx.getCurrentUser();
  await ctx.getConfessionsForAdmin();
  state.failUpdate = true;
  await assert.rejects(ctx.markConfessionRead(row.id, true), /Chưa cập nhật/);
  await assert.rejects(ctx.toggleConfessionPin(row.id), /Chưa cập nhật/);
  assert.equal(row.read, false);
  assert.equal(row.pinned, false);
  state.failDelete = true;
  await assert.rejects(ctx.deleteConfession(row.id), /Chưa xóa/);
  assert.equal(state.confessions.length, 1);
  state.failSelect = true;
  await assert.rejects(ctx.getConfessionsForAdmin(), /Chưa tải/);
});

test('legacy confession cache is preserved without being read into the cloud inbox', async () => {
  const legacy = JSON.stringify([{ id: 'old-draft', content: 'may not have been sent' }]);
  const { ctx, localStorage } = storageHarness({ legacyConfessions: legacy,
    session: { user: { id: 'admin', email: 'dangphuongvietnam@gmail.com', user_metadata: {} } }
  });
  await ctx.getCurrentUser();
  assert.equal((await ctx.getConfessionsForAdmin()).length, 0);
  assert.equal(localStorage.getItem('vqtd_confessions'), legacy);
});

test('logout failures keep the session visible until Supabase confirms signout', async () => {
  const { ctx, state } = storageHarness({ signOutError: { message: 'offline' } });
  await assert.rejects(ctx.logoutUser(), /Chưa đăng xuất/);
  assert.equal(ctx.getLocalUser().id, 'user-1');
  state.signOutError = null;
  await ctx.logoutUser();
  assert.equal(ctx.getLocalUser(), null);
});

test('session fetch errors preserve offline member data but never restore local admin rights', async () => {
  const { ctx } = storageHarness({ sessionError: { message: 'offline' } });
  assert.equal((await ctx.getCurrentUser()).id, 'user-1');
  ctx.saveLocalUser({ id: 'admin', email: 'dangphuongvietnam@gmail.com', role: 'admin' });
  assert.equal(await ctx.getCurrentUser(), null);
  assert.equal(ctx.isAdminUser(), false);
});

test('Vietnam daily date and countdown change together at 17:00 UTC, including year rollover', () => {
  const { ctx, state } = storageHarness({ now: Date.parse('2026-12-31T16:59:59.000Z') });
  assert.equal(ctx.getTodayStr(), '2026-12-31');
  assert.equal(ctx.getYesterdayStr(), '2026-12-30');
  assert.equal(ctx.secondsUntilMidnight(), 1);
  state.now = Date.parse('2026-12-31T16:59:59.999Z');
  assert.equal(ctx.getTodayStr(), '2026-12-31');
  assert.equal(ctx.secondsUntilMidnight(), 1);
  state.now = Date.parse('2026-12-31T17:00:00.000Z');
  assert.equal(ctx.getTodayStr(), '2027-01-01');
  assert.equal(ctx.getYesterdayStr(), '2026-12-31');
  assert.equal(ctx.secondsUntilMidnight(), 86400);
});

test('Vietnam dates handle leap day and leave stored historical dates unchanged', () => {
  const { ctx } = storageHarness({ now: Date.parse('2028-02-29T17:00:00.000Z') });
  ctx.saveLocalHistory([{ date: '2026-12-16', messageId: 101, topicId: 'su-nghiep', note: 'giữ nguyên' }]);
  assert.equal(ctx.getTodayStr(), '2028-03-01');
  assert.equal(ctx.getYesterdayStr(), '2028-02-29');
  assert.equal(ctx.getLocalHistory()[0].date, '2026-12-16');
  assert.equal(ctx.getLocalHistory()[0].note, 'giữ nguyên');
});
