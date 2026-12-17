// ============================================================
// BACKGROUND LOFI MUSIC PLAYER v3.2 (Gọn nhẹ · Tiết kiệm băng thông · Đồng bộ Top Bar & Chill Tab)
// ============================================================

const SONG_LIST = [
  { id: 1, title: 'Lofi 1 · Khởi Đầu Tĩnh Lặng', mood: 'Tĩnh Lặng',   file: 'songs/Lofi 1.m4a' },
  { id: 2, title: 'Lofi 2 · Chữa Lành Tâm Hồn',  mood: 'Chữa Lành',   file: 'songs/Lofi 2.m4a' },
  { id: 3, title: 'Lofi 3 · Bình An Nội Tại',     mood: 'Bình An',     file: 'songs/Lofi 3.m4a' },
  { id: 4, title: 'Lofi 4 · Dòng Chảy Vũ Trụ',   mood: 'Thuận Dòng',  file: 'songs/Lofi 4.mp3' },
  { id: 5, title: 'Lofi 5 · Nắng Sớm An Nhiên',  mood: 'An Nhiên',    file: 'songs/Lofi 5.m4a' },
  { id: 6, title: 'Lofi 6 · Hoàng Hôn Tĩnh Tại', mood: 'Tĩnh Tại',    file: 'songs/Lofi 6.m4a' },
  { id: 7, title: 'Lofi 7 · Tiếng Chuông Gió',    mood: 'Thanh Khiết', file: 'songs/Lofi 7.m4a' },
  { id: 8, title: 'Lofi 8 · Giấc Mơ Tinh Vân',   mood: 'Thư Thái',    file: 'songs/Lofi 8.m4a' },
  { id: 9, title: 'Lofi 9 · Trở Về Với Mình',     mood: 'Tỉnh Thức',   file: 'songs/Lofi 9.m4a' }
];

class BackgroundMusicPlayer {
  constructor() {
    this.audio = new Audio();
    // Chỉ tải metadata ban đầu để không chiếm băng thông khi mới mở trang
    this.audio.preload = 'metadata';
    this.audio.volume = parseFloat(localStorage.getItem('vqtd_music_vol') || '0.35');
    this.isPlaying = false;
    this.currentSong = null;
    this.currentIndex = 0;
    this.unplayedIndices = [];
    this.isMutedByUser = localStorage.getItem('vqtd_music_muted') === 'true';

    this.init();
  }

  get currentTrackName() {
    return this.currentSong ? this.currentSong.title : 'Lofi Thiền Định';
  }

  init() {
    this.audio.addEventListener('ended', () => {
      this.playRandomNext();
    });

    this.audio.addEventListener('play', () => {
      this.isPlaying = true;
      sessionStorage.setItem('vqtd_music_playing', 'true');
      this.updateUI();
      if (typeof window.onMusicPlayStateChange === 'function') {
        window.onMusicPlayStateChange(true);
      }
    });

    this.audio.addEventListener('pause', () => {
      this.isPlaying = false;
      sessionStorage.setItem('vqtd_music_playing', 'false');
      this.updateUI();
      if (typeof window.onMusicPlayStateChange === 'function') {
        window.onMusicPlayStateChange(false);
      }
    });

    this.audio.addEventListener('timeupdate', () => {
      const cur = this.audio.currentTime || 0;
      const dur = this.audio.duration || 0;

      if (this.currentSong && Math.floor(cur) % 3 === 0) {
        sessionStorage.setItem('vqtd_music_time', cur.toString());
        sessionStorage.setItem('vqtd_music_song_id', this.currentSong.id.toString());
      }

      if (typeof window.onMusicTimeUpdate === 'function') {
        window.onMusicTimeUpdate(cur, dur);
      }
    });

    this.audio.addEventListener('loadedmetadata', () => {
      if (typeof window.onMusicTimeUpdate === 'function') {
        window.onMusicTimeUpdate(this.audio.currentTime || 0, this.audio.duration || 0);
      }
    });

    this.resetQueue();

    const savedSongId = parseInt(sessionStorage.getItem('vqtd_music_song_id') || '0', 10);
    const savedTime = parseFloat(sessionStorage.getItem('vqtd_music_time') || '0');
    const restoredSong = SONG_LIST.find(s => s.id === savedSongId);

    if (restoredSong) {
      this.currentSong = restoredSong;
      this.currentIndex = SONG_LIST.findIndex(s => s.id === savedSongId);
      this.audio.src = encodeURI(this.currentSong.file);
      if (savedTime > 0) {
        this.audio.addEventListener('loadedmetadata', () => {
          if (savedTime < (this.audio.duration || Infinity)) {
            this.audio.currentTime = savedTime;
          }
        }, { once: true });
      }
    } else {
      this.selectRandomSong();
    }

    if (!this.isMutedByUser) {
      this.setupAutoPlayGesture();
    } else {
      this.updateUI();
    }
  }

  resetQueue() {
    this.unplayedIndices = SONG_LIST.map((_, i) => i);
    for (let i = this.unplayedIndices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.unplayedIndices[i], this.unplayedIndices[j]] = [this.unplayedIndices[j], this.unplayedIndices[i]];
    }
  }

  selectRandomSong() {
    if (this.unplayedIndices.length === 0) {
      this.resetQueue();
      if (this.currentSong && SONG_LIST[this.unplayedIndices[0]].id === this.currentSong.id && this.unplayedIndices.length > 1) {
        [this.unplayedIndices[0], this.unplayedIndices[1]] = [this.unplayedIndices[1], this.unplayedIndices[0]];
      }
    }
    this.currentIndex = this.unplayedIndices.pop();
    this.currentSong = SONG_LIST[this.currentIndex];
    this.audio.src = encodeURI(this.currentSong.file);
    this.notifySongChange();
  }

  switchTrack(newIndex) {
    this.currentIndex = (newIndex + SONG_LIST.length) % SONG_LIST.length;
    this.currentSong = SONG_LIST[this.currentIndex];
    sessionStorage.removeItem('vqtd_music_time');
    sessionStorage.setItem('vqtd_music_song_id', this.currentSong.id.toString());

    this.updateUI();
    if (typeof window.onMusicSongChange === 'function') {
      window.onMusicSongChange(this.currentSong);
    }

    if (typeof showToast === 'function') {
      showToast('Đang phát: ' + this.currentSong.title);
    }

    try { this.audio.pause(); } catch (_) {}

    this.audio.currentTime = 0;
    this.audio.src = encodeURI(this.currentSong.file);
    this.audio.load();

    this.isPlaying = true;
    this.isMutedByUser = false;
    localStorage.setItem('vqtd_music_muted', 'false');
    this.updateUI();

    const p = this.audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        this.isPlaying = true;
        this.updateUI();
        if (typeof window.onMusicPlayStateChange === 'function') {
          window.onMusicPlayStateChange(true);
        }
      }).catch(err => {
        if (err.name !== 'AbortError') {
          this.isPlaying = false;
          this.updateUI();
        }
      });
    }
  }

  playRandomNext() {
    if (this.unplayedIndices.length === 0) {
      this.resetQueue();
      if (this.currentSong && SONG_LIST[this.unplayedIndices[0]].id === this.currentSong.id && this.unplayedIndices.length > 1) {
        [this.unplayedIndices[0], this.unplayedIndices[1]] = [this.unplayedIndices[1], this.unplayedIndices[0]];
      }
    }
    const nextIdx = this.unplayedIndices.pop();
    this.switchTrack(nextIdx);
  }

  playSongById(id) {
    const idx = SONG_LIST.findIndex(s => s.id === id);
    if (idx !== -1) this.switchTrack(idx);
  }

  nextTrack() {
    this.switchTrack(this.currentIndex + 1);
  }

  prevTrack() {
    this.switchTrack(this.currentIndex - 1);
  }

  seekTo(seconds) {
    if (isNaN(seconds)) return;
    const dur = this.audio.duration || 0;
    const target = Math.max(0, dur ? Math.min(dur, seconds) : seconds);
    this.audio.currentTime = target;
  }

  seekBy(deltaSeconds) {
    this.seekTo((this.audio.currentTime || 0) + deltaSeconds);
  }

  notifySongChange() {
    this.updateUI();
    if (typeof window.onMusicSongChange === 'function') {
      window.onMusicSongChange(this.currentSong);
    }
  }

  setVolume(vol) {
    this.audio.volume = Math.max(0, Math.min(1, vol));
    localStorage.setItem('vqtd_music_vol', this.audio.volume.toString());
  }

  setupAutoPlayGesture() {
    const tryPlay = () => {
      if (this.isPlaying || this.isMutedByUser) return;
      this.audio.play().then(() => {
        this.isPlaying = true;
        this.updateUI();
        removeListeners();
      }).catch(() => {});
    };

    const removeListeners = () => {
      window.removeEventListener('click', tryPlay);
      window.removeEventListener('touchstart', tryPlay);
      window.removeEventListener('keydown', tryPlay);
    };

    window.addEventListener('click', tryPlay, { once: true, passive: true });
    window.addEventListener('touchstart', tryPlay, { once: true, passive: true });
    window.addEventListener('keydown', tryPlay, { once: true, passive: true });
  }

  play() {
    this.isMutedByUser = false;
    localStorage.setItem('vqtd_music_muted', 'false');
    this.audio.play().then(() => {
      this.isPlaying = true;
      this.updateUI();
      if (typeof window.onMusicPlayStateChange === 'function') {
        window.onMusicPlayStateChange(true);
      }
    }).catch(err => {
      console.warn('Lỗi phát nhạc:', err);
    });
  }

  pause() {
    this.audio.pause();
    this.isPlaying = false;
    this.updateUI();
    if (typeof window.onMusicPlayStateChange === 'function') {
      window.onMusicPlayStateChange(false);
    }
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause();
      this.isMutedByUser = true;
      localStorage.setItem('vqtd_music_muted', 'true');
      if (typeof showToast === 'function') showToast('Đã tạm dừng nhạc nền');
    } else {
      this.play();
      if (typeof showToast === 'function') showToast('Đang phát: ' + (this.currentSong?.title || 'Lofi'));
    }
  }

  updateUI() {
    const playBtn = document.getElementById('musicToggleBtn');
    const heroBtn = document.getElementById('chillHeroPlayBtn');
    const titleEl = document.getElementById('musicTrackTitle');
    const topPill = document.getElementById('topMusicPill');
    const vinyl = document.getElementById('vinylDisc');
    const liveBadge = document.getElementById('chillLiveBadge');
    const liveText = document.getElementById('chillLiveText');

    if (playBtn) {
      if (window.Icons && typeof window.Icons.get === 'function') {
        playBtn.innerHTML = Icons.get(this.isPlaying ? 'pause' : 'play', 'svg-icon-xs');
      } else {
        playBtn.textContent = this.isPlaying ? '⏸' : '▶';
      }
      playBtn.title = this.isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền Lofi';
      playBtn.setAttribute('aria-label', this.isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền Lofi');
    }

    if (topPill) {
      topPill.classList.toggle('is-playing', this.isPlaying);
    }

    if (heroBtn) {
      if (window.Icons && typeof window.Icons.get === 'function') {
        heroBtn.innerHTML = Icons.get(this.isPlaying ? 'pause' : 'play', 'svg-icon-md');
      } else {
        heroBtn.textContent = this.isPlaying ? '⏸' : '▶';
      }
      heroBtn.setAttribute('aria-label', this.isPlaying ? 'Tạm dừng' : 'Phát nhạc');
    }

    if (titleEl && this.currentSong) {
      titleEl.textContent = this.currentSong.mood || this.currentSong.title;
    }

    if (vinyl) {
      vinyl.classList.toggle('spinning', this.isPlaying);
    }

    if (liveBadge) {
      liveBadge.classList.toggle('is-paused', !this.isPlaying);
    }
    if (liveText) {
      liveText.textContent = this.isPlaying ? 'Đang phát' : 'Đang tạm dừng';
    }
  }
}

const bgMusic = new BackgroundMusicPlayer();
