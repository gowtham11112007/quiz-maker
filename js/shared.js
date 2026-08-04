/**
 * SHARED UTILITIES & STATE MANAGEMENT
 * Optimized Senior Developer Implementation
 */

class SharedManager {
  constructor() {
    this.soundEnabled = JSON.parse(localStorage.getItem('quizcraft_sound') ?? 'true');
    this.audioCtx = null;
    this.achievements = JSON.parse(localStorage.getItem('quizcraft_achievements') || '{}');
    this.studyProgress = JSON.parse(localStorage.getItem('quizcraft_study_progress') || '{}');
    
    this.init3DTiltCards();
  }

  getQuizzes() {
    const custom = JSON.parse(localStorage.getItem('quizcraft_custom_quizzes') || '[]');
    const defaults = typeof DEFAULT_QUIZZES !== 'undefined' ? DEFAULT_QUIZZES : [];
    const customIds = new Set(custom.map(q => q.id));
    const filteredDefaults = defaults.filter(q => !customIds.has(q.id));
    return [...filteredDefaults, ...custom];
  }

  renderHeader(activePage = 'dashboard') {
    const headerContainer = document.getElementById('global-header-container');
    if (!headerContainer) return;

    headerContainer.innerHTML = `
      <header class="app-header">
        <a href="index.html" class="brand" title="QuizCraft Home">
          <div class="brand-icon">
            <i class="fa-solid fa-bolt"></i>
          </div>
          <div class="brand-title">QuizCraft</div>
        </a>

        <nav class="nav-links">
          <a href="index.html" class="nav-link ${activePage === 'dashboard' ? 'active' : ''}">
            <i class="fa-solid fa-house"></i> Dashboard
          </a>
          <a href="study.html" class="nav-link ${activePage === 'study' ? 'active' : ''}">
            <i class="fa-solid fa-layer-group"></i> 3D Flashcards
          </a>
          <a href="analytics.html" class="nav-link ${activePage === 'analytics' ? 'active' : ''}">
            <i class="fa-solid fa-chart-pie"></i> Analytics & Badges
          </a>
          <a href="creator.html" class="nav-link ${activePage === 'creator' ? 'active' : ''}">
            <i class="fa-solid fa-plus-circle"></i> Quiz Studio
          </a>
        </nav>

        <div class="nav-actions">
          <button class="btn-icon" id="shared-sound-btn" title="Toggle Sound Effects">
            <i class="fa-solid ${this.soundEnabled ? 'fa-volume-high' : 'fa-volume-xmark'}" id="shared-sound-icon"></i>
          </button>
        </div>
      </header>
    `;

    const soundBtn = document.getElementById('shared-sound-btn');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => this.toggleSound());
    }
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    localStorage.setItem('quizcraft_sound', JSON.stringify(this.soundEnabled));
    const icon = document.getElementById('shared-sound-icon');
    if (icon) {
      icon.className = `fa-solid ${this.soundEnabled ? 'fa-volume-high' : 'fa-volume-xmark'}`;
    }
    this.showToast(this.soundEnabled ? 'Sound Enabled' : 'Sound Muted', 'info');
  }

  playSound(type) {
    if (!this.soundEnabled) return;
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.audioCtx = new AudioCtx();
    }
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      if (type === 'correct') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.15);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === 'wrong') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(140, now + 0.25);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === 'flip') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === 'unlock') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(554.37, now + 0.1);
        osc.frequency.setValueAtTime(659.25, now + 0.2);
        osc.frequency.setValueAtTime(880, now + 0.3);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
      }
    } catch (e) {
      console.warn("Sound error:", e);
    }
  }

  // Optimized Hardware-Accelerated 3D Card Parallax Tilt (RequestAnimationFrame Throttled)
  init3DTiltCards() {
    let ticking = false;
    let activeCard = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    document.addEventListener('mousemove', (e) => {
      // Pause tilt effect when active focus is inside an input field for maximum typing performance
      if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        if (activeCard) {
          activeCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
          activeCard = null;
        }
        return;
      }

      const card = e.target.closest('.tilt-card, .quiz-card, .achievement-card');
      if (!card) {
        if (activeCard) {
          activeCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
          activeCard = null;
        }
        return;
      }

      activeCard = card;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      targetX = ((y - centerY) / centerY) * -8;
      targetY = ((x - centerX) / centerX) * 8;

      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          if (activeCard) {
            currentX += (targetX - currentX) * 0.25;
            currentY += (targetY - currentY) * 0.25;
            activeCard.style.transform = `perspective(1000px) rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg) translateZ(6px)`;
          }
          ticking = false;
        });
      }
    });

    document.addEventListener('mouseout', (e) => {
      const card = e.target.closest('.tilt-card, .quiz-card, .achievement-card');
      if (card && !card.contains(e.relatedTarget)) {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
      }
    });
  }

  unlockAchievement(key, title, desc, icon = '🏆') {
    if (!this.achievements[key]) {
      this.achievements[key] = {
        unlocked: true,
        title,
        desc,
        icon,
        date: new Date().toLocaleDateString()
      };
      localStorage.setItem('quizcraft_achievements', JSON.stringify(this.achievements));
      this.playSound('unlock');
      this.showToast(`🏆 Achievement Unlocked: ${title}!`, 'success');
    }
  }

  showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    else if (type === 'danger') icon = 'fa-circle-exclamation';

    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${this.escapeHTML(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

window.shared = new SharedManager();
