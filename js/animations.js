/**
 * Calm Horology Motion Engine v3.0 (GSAP 3)
 * Follows design-taste-frontend & SmoothUI motion principles:
 * - Only transform & opacity animated; calm ease-out settling curves (no erratic bounce)
 * - Full prefers-reduced-motion compliance
 * - No magnetic button pulling, no scroll-reveal pop-ins
 */

(function (global) {
  'use strict';

  function prefersReducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function updateScrollLock() {
    document.body.style.overflow = document.querySelector('[id$="Modal"].show, #drawerBackdrop.show') ? 'hidden' : '';
  }

  function stopOverlayAnimation(overlay, panel) {
    if (overlay._closingAnimation) {
      overlay._closingAnimation.kill();
      overlay._closingAnimation = null;
    }
    if (global.gsap) global.gsap.killTweensOf([overlay, panel].filter(Boolean));
  }

  const AppAnimations = {
    init: function () {
      if (typeof global.gsap !== 'undefined') {
        document.documentElement.classList.add('gsap-ready');
      }
      if (!prefersReducedMotion()) {
        this.playPageEntrance();
      }
    },

    refreshAOS: function () {
      // No-op: scroll-linked card fade-ins retired in favor of instant grounded layout
    },

    /**
     * ── 1. HERO ENTRANCE (Once on load, ~0.85s, calm settle) ──
     */
    playPageEntrance: function () {
      if (typeof global.gsap === 'undefined' || prefersReducedMotion()) return;

      const targets = ['.top-bar', '.spin-intro-col', '#wheelDiscWrap', '.mobile-nav-dock'].filter(
        sel => document.querySelector(sel)
      );
      if (!targets.length) return;

      const tl = global.gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => {
          global.gsap.set(targets, { clearProps: 'opacity,transform' });
        }
      });

      if (document.querySelector('.top-bar')) {
        tl.from('.top-bar', { y: -14, opacity: 0, duration: 0.45 });
      }
      if (document.querySelector('.spin-intro-col')) {
        tl.from('.spin-intro-col', { y: 14, opacity: 0, duration: 0.55 }, '-=0.3');
      }
      if (document.querySelector('#wheelDiscWrap')) {
        tl.from('#wheelDiscWrap', { scale: 0.94, opacity: 0, duration: 0.65 }, '-=0.42');
      }
    },

    /**
     * ── 2. HOROLOGICAL WHEEL SPIN INTERPOLATION ──
     */
    spinWheelWithGSAP: function (options) {
      const {
        startAngle = 0,
        targetAngle,
        duration = 5.4,
        onUpdate,
        onTick,
        onComplete
      } = options;

      const finalAngle = ((targetAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      if (typeof global.gsap === 'undefined' || prefersReducedMotion() || duration <= 0) {
        if (onUpdate) onUpdate(finalAngle);
        if (onComplete) onComplete(finalAngle);
        return null;
      }

      const actualDuration = duration;
      const spinState = { angle: startAngle };
      let lastSegIndex = -1;
      let completed = false;
      let seeking = false;
      let tween = null;
      let deadline = null;
      const segAngle = (Math.PI * 2) / 12;
      const pointerPin = document.getElementById('wheelPointerPin');
      const now = global.performance?.now ? () => global.performance.now() : () => Date.now();
      const startedAt = now();
      const elapsed = () => Math.max(0, (now() - startedAt) / 1000);

      function cleanup() {
        if (deadline !== null) clearTimeout(deadline);
        deadline = null;
        document.removeEventListener?.('visibilitychange', onVisibilityChange);
      }

      function finish() {
        if (completed) return;
        completed = true;
        cleanup();
        tween?.kill?.();
        try {
          if (onUpdate) onUpdate(finalAngle);
        } finally {
          if (pointerPin && !prefersReducedMotion()) {
            global.gsap.fromTo(pointerPin,
              { rotation: 4, xPercent: -50 },
              { rotation: 0, xPercent: -50, duration: 0.35, ease: 'power2.out', overwrite: true }
            );
          }
          if (onComplete) onComplete(finalAngle);
        }
      }

      function onVisibilityChange() {
        if (document.visibilityState === 'visible' && elapsed() >= actualDuration) finish();
      }

      tween = global.gsap.to(spinState, {
        angle: targetAngle,
        duration: actualDuration,
        ease: 'power4.out',
        onUpdate: function () {
          if (completed || seeking) return;
          const time = elapsed();
          if (time >= actualDuration) { finish(); return; }

          // GSAP smooths a long frame stall to 33 ms by default. A wheel is a
          // timed interaction: seek this tween to elapsed real time while
          // retaining GSAP's easing, without changing the global ticker.
          if (typeof this.totalTime === 'function') {
            seeking = true;
            try { this.totalTime(time, true); }
            finally { seeking = false; }
          }
          const currentAngle = spinState.angle;
          if (onUpdate) onUpdate(currentAngle);

          const norm = ((currentAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          const currentSeg = Math.floor(norm / segAngle);
          if (currentSeg !== lastSegIndex) {
            lastSegIndex = currentSeg;
            const prog = Math.min(1, time / actualDuration);
            if (onTick) onTick(prog);

            if (pointerPin && !prefersReducedMotion()) {
              global.gsap.fromTo(pointerPin,
                { rotation: -11, y: -1, xPercent: -50 },
                { rotation: 0, y: 0, xPercent: -50, duration: 0.11, ease: 'power2.out', overwrite: true }
              );
            }
          }
        },
        onComplete: finish,
        onInterrupt: function () {
          completed = true;
          cleanup();
        }
      });

      // Timers or RAF may be suspended in a background tab. Whichever resumes
      // first completes the spin once, instead of replaying the missed frames.
      if (!completed) {
        document.addEventListener?.('visibilitychange', onVisibilityChange);
        deadline = setTimeout(finish, Math.max(0, actualDuration - elapsed()) * 1000);
      } else {
        tween?.kill?.();
      }
      return tween;
    },

    /**
     * ── 3. SPA VIEW SWITCH (Fast 200ms crossfade, no CSS keyframe conflict) ──
     */
    animateViewTransition: function (outgoingView, incomingView, onHalfway) {
      if (outgoingView === incomingView) return;

      if (typeof global.gsap === 'undefined' || prefersReducedMotion()) {
        if (outgoingView) outgoingView.classList.remove('active');
        if (incomingView) incomingView.classList.add('active');
        if (onHalfway) onHalfway();
        return;
      }

      if (outgoingView) {
        global.gsap.to(outgoingView, {
          opacity: 0,
          duration: 0.14,
          ease: 'power2.out',
          onComplete: () => {
            outgoingView.classList.remove('active');
            global.gsap.set(outgoingView, { clearProps: 'opacity,transform' });
            if (incomingView) {
              incomingView.classList.add('active');
              global.gsap.fromTo(incomingView,
                { opacity: 0, y: 8 },
                { opacity: 1, y: 0, duration: 0.24, ease: 'power2.out', clearProps: 'opacity,transform' }
              );
            }
            if (onHalfway) onHalfway();
          }
        });
      } else if (incomingView) {
        incomingView.classList.add('active');
        global.gsap.fromTo(incomingView,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.24, ease: 'power2.out', clearProps: 'opacity,transform' }
        );
        if (onHalfway) onHalfway();
      }
    },

    /**
     * ── 4. MODAL OPEN / CLOSE ──
     */
    openModal: function (modalEl, cardSelector = '.modal-card') {
      if (!modalEl) return;
      const card = modalEl.querySelector(cardSelector);
      stopOverlayAnimation(modalEl, card);
      modalEl.classList.add('show');
      document.body.style.overflow = 'hidden';

      if (typeof global.gsap === 'undefined' || prefersReducedMotion()) {
        if (global.gsap) global.gsap.set([modalEl, card].filter(Boolean), { clearProps: 'opacity,transform' });
        return;
      }
      global.gsap.fromTo(modalEl, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power2.out' });
      if (card) {
        global.gsap.fromTo(card,
          { scale: 0.95, y: 14, opacity: 0 },
          { scale: 1, y: 0, opacity: 1, duration: 0.28, ease: 'power3.out', clearProps: 'transform' }
        );
      }
    },

    closeModal: function (modalEl, cardSelector = '.modal-card', onClosed) {
      if (!modalEl) return;
      const card = modalEl.querySelector(cardSelector);
      stopOverlayAnimation(modalEl, card);

      if (typeof global.gsap === 'undefined' || prefersReducedMotion()) {
        modalEl.classList.remove('show');
        updateScrollLock();
        if (global.gsap) global.gsap.set([modalEl, card].filter(Boolean), { clearProps: 'opacity,transform' });
        if (onClosed) onClosed();
        return;
      }

      const tl = modalEl._closingAnimation = global.gsap.timeline({
        onComplete: function () {
          modalEl.classList.remove('show');
          updateScrollLock();
          modalEl._closingAnimation = null;
          global.gsap.set([modalEl, card].filter(Boolean), { clearProps: 'opacity,transform' });
          if (onClosed) onClosed();
        }
      });

      if (card) {
        tl.to(card, { scale: 0.96, y: 10, opacity: 0, duration: 0.16, ease: 'power2.in' });
      }
      tl.to(modalEl, { opacity: 0, duration: 0.15 }, card ? '-=0.1' : 0);
    },

    /**
     * ── 5. DRAWER SHEET SLIDE ──
     */
    openDrawer: function (backdropEl, sheetSelector = '.drawer-sheet') {
      if (!backdropEl) return;
      const sheet = backdropEl.querySelector(sheetSelector);
      stopOverlayAnimation(backdropEl, sheet);
      backdropEl.classList.add('show');
      document.body.style.overflow = 'hidden';

      if (typeof global.gsap === 'undefined' || prefersReducedMotion()) {
        if (global.gsap) global.gsap.set([backdropEl, sheet].filter(Boolean), { clearProps: 'opacity,transform' });
        return;
      }
      global.gsap.fromTo(backdropEl, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power2.out' });
      if (sheet) {
        global.gsap.fromTo(sheet,
          { y: '100%' },
          { y: '0%', duration: 0.3, ease: 'power3.out' }
        );
      }
    },

    closeDrawer: function (backdropEl, sheetSelector = '.drawer-sheet', onClosed) {
      if (!backdropEl) return;
      const sheet = backdropEl.querySelector(sheetSelector);
      stopOverlayAnimation(backdropEl, sheet);

      if (typeof global.gsap === 'undefined' || prefersReducedMotion()) {
        backdropEl.classList.remove('show');
        updateScrollLock();
        if (global.gsap) global.gsap.set([backdropEl, sheet].filter(Boolean), { clearProps: 'opacity,transform' });
        if (onClosed) onClosed();
        return;
      }

      const tl = backdropEl._closingAnimation = global.gsap.timeline({
        onComplete: function () {
          backdropEl.classList.remove('show');
          updateScrollLock();
          backdropEl._closingAnimation = null;
          global.gsap.set([backdropEl, sheet].filter(Boolean), { clearProps: 'opacity,transform' });
          if (onClosed) onClosed();
        }
      });

      if (sheet) {
        tl.to(sheet, { y: '100%', duration: 0.22, ease: 'power2.in' });
      }
      tl.to(backdropEl, { opacity: 0, duration: 0.18 }, '-=0.08');
    },

    /**
     * ── 6. ZEN BREATHE 4-3-4 GUIDED CYCLE ──
     */
    triggerBreatheCycle: function (orbEl, textEl, onFinish) {
      if (typeof global.gsap === 'undefined' || prefersReducedMotion()) {
        if (textEl) textEl.textContent = 'Hít sâu... giữ nhẹ... thở chậm ra bình an';
        setTimeout(() => {
          if (textEl) textEl.textContent = 'Nhịp thở lắng đọng, tâm an tịnh';
          if (onFinish) onFinish();
        }, 4000);
        return;
      }

      const tl = global.gsap.timeline({
        onComplete: function () {
          if (textEl) textEl.textContent = 'Nhịp thở lắng đọng, tâm an tịnh';
          if (onFinish) onFinish();
        }
      });

      tl.call(() => { if (textEl) textEl.textContent = 'Hít sâu vào... cảm nhận sự bình an (4s)'; });
      tl.to(orbEl, { scale: 1.55, opacity: 1, duration: 4, ease: 'sine.inOut' });

      tl.call(() => { if (textEl) textEl.textContent = 'Giữ nhẹ hơi thở... tĩnh lặng tâm trí (3s)'; });
      tl.to(orbEl, { scale: 1.62, duration: 3, ease: 'none' });

      tl.call(() => { if (textEl) textEl.textContent = 'Thở chậm ra... buông bỏ mọi âu lo (4s)'; });
      tl.to(orbEl, { scale: 1, opacity: 0.8, duration: 4, ease: 'sine.inOut' });
    }
  };

  global.AppAnimations = AppAnimations;
})(window);
