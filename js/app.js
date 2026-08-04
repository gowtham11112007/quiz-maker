/**
 * QUIZCRAFT DASHBOARD & PLAYER CONTROLLER
 * Integrates with js/shared.js and js/3d-bg.js
 */

class AppController {
  constructor() {
    this.shared = window.shared;
    this.quizzes = this.shared.getQuizzes();
    this.currentQuiz = null;

    this.playerState = {
      questionIndex: 0,
      answers: [],
      score: 0,
      streak: 0,
      multiplier: 1,
      timeLeft: 0,
      timerId: null,
      questionStartTime: 0,
      totalTimeSpent: 0,
      isAnswered: false
    };

    this.init();
  }

  init() {
    this.shared.renderHeader('dashboard');
    this.cacheDOM();
    this.bindEvents();
    this.renderDashboard();
    this.updateStats();
  }

  cacheDOM() {
    this.views = {
      dashboard: document.getElementById('dashboard-view'),
      player: document.getElementById('player-view'),
      results: document.getElementById('results-view')
    };

    this.quizGrid = document.getElementById('quiz-cards-grid');
    this.searchInput = document.getElementById('quiz-search-input');
    this.categoryFilterContainer = document.getElementById('category-filter-container');
    this.statTotalQuizzes = document.getElementById('stat-total-quizzes');
    this.statTotalQuestions = document.getElementById('stat-total-questions');
    this.statCompletedQuizzes = document.getElementById('stat-completed-quizzes');

    // Player
    this.exitQuizBtn = document.getElementById('exit-quiz-btn');
    this.playerCurrentIdx = document.getElementById('player-current-idx');
    this.playerTotalCount = document.getElementById('player-total-count');
    this.playerQuizTitleTag = document.getElementById('player-quiz-title-tag');
    this.playerProgressBar = document.getElementById('player-progress-bar');
    this.playerTimerWidget = document.getElementById('player-timer-widget');
    this.playerTimerSeconds = document.getElementById('player-timer-seconds');
    this.playerStreakBadge = document.getElementById('player-streak-badge');
    this.streakMultiplier = document.getElementById('streak-multiplier');
    this.playerQuestionText = document.getElementById('player-question-text');
    this.playerOptionsContainer = document.getElementById('player-options-container');
    this.playerExplanationBox = document.getElementById('player-explanation-box');
    this.playerExplanationText = document.getElementById('player-explanation-text');
    this.playerSkipBtn = document.getElementById('player-skip-btn');
    this.playerNextBtn = document.getElementById('player-next-btn');

    // Results
    this.resultRankTitle = document.getElementById('result-rank-title');
    this.resultScorePercent = document.getElementById('result-score-percent');
    this.resultHeadline = document.getElementById('result-headline');
    this.resultSubtext = document.getElementById('result-subtext');
    this.resultPointsVal = document.getElementById('result-points-val');
    this.resultCorrectVal = document.getElementById('result-correct-val');
    this.resultWrongVal = document.getElementById('result-wrong-val');
    this.resultTimeVal = document.getElementById('result-time-val');
    this.resultReviewList = document.getElementById('result-review-list');
    this.resultDashboardBtn = document.getElementById('result-dashboard-btn');
    this.resultRetakeBtn = document.getElementById('result-retake-btn');
  }

  bindEvents() {
    this.searchInput.addEventListener('input', () => this.renderDashboard());
    this.categoryFilterContainer.addEventListener('click', (e) => {
      if (e.target.classList.contains('pill-btn')) {
        this.categoryFilterContainer.querySelectorAll('.pill-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        this.renderDashboard();
      }
    });

    this.exitQuizBtn.addEventListener('click', () => {
      if (confirm('Exit current quiz? Progress will be lost.')) {
        this.stopTimer();
        this.showView('dashboard');
      }
    });

    this.playerSkipBtn.addEventListener('click', () => this.handleSkipQuestion());
    this.playerNextBtn.addEventListener('click', () => this.handleNextQuestion());

    document.addEventListener('keydown', (e) => this.handleKeyboard(e));

    this.resultDashboardBtn.addEventListener('click', () => this.showView('dashboard'));
    this.resultRetakeBtn.addEventListener('click', () => {
      if (this.currentQuiz) this.startQuiz(this.currentQuiz.id);
    });
  }

  showView(name) {
    Object.keys(this.views).forEach(v => {
      if (v === name) this.views[v].classList.remove('hidden');
      else this.views[v].classList.add('hidden');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  updateStats() {
    this.quizzes = this.shared.getQuizzes();
    const highScores = JSON.parse(localStorage.getItem('quizcraft_high_scores') || '{}');
    
    let totalQuestions = 0;
    this.quizzes.forEach(q => totalQuestions += (q.questions ? q.questions.length : 0));

    this.statTotalQuizzes.textContent = this.quizzes.length;
    this.statTotalQuestions.textContent = totalQuestions;
    this.statCompletedQuizzes.textContent = Object.keys(highScores).length;
  }

  renderDashboard() {
    this.quizzes = this.shared.getQuizzes();
    const highScores = JSON.parse(localStorage.getItem('quizcraft_high_scores') || '{}');
    const searchTerm = this.searchInput.value.trim().toLowerCase();
    const activePill = this.categoryFilterContainer.querySelector('.pill-btn.active');
    const selCat = activePill ? activePill.dataset.category : 'all';

    const filtered = this.quizzes.filter(q => {
      const matchSearch = q.title.toLowerCase().includes(searchTerm) || (q.description && q.description.toLowerCase().includes(searchTerm));
      let matchCat = true;
      if (selCat === 'custom') matchCat = !q.isBuiltIn;
      else if (selCat !== 'all') matchCat = q.category === selCat;
      return matchSearch && matchCat;
    });

    this.quizGrid.innerHTML = '';

    if (filtered.length === 0) {
      this.quizGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 4rem 2rem; background: var(--bg-card); border: 1px dashed var(--border-glass-bright); border-radius: var(--radius-xl);">
          <div style="font-size: 3rem; color: var(--text-dim); margin-bottom: 1rem;"><i class="fa-regular fa-folder-open"></i></div>
          <h3>No Quizzes Found</h3>
          <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Try adjusting filters or build a custom quiz!</p>
          <a href="creator.html" class="btn btn-primary btn-sm"><i class="fa-solid fa-plus"></i> Create Quiz Studio</a>
        </div>
      `;
      return;
    }

    filtered.forEach(q => {
      const card = document.createElement('div');
      card.className = 'quiz-card tilt-card';

      const highScore = highScores[q.id];
      const highScoreLabel = highScore ? `🏆 Best: ${highScore.percentage}%` : `Not Played Yet`;

      card.innerHTML = `
        <div class="quiz-card-header">
          <div class="quiz-icon-badge">${q.icon || '⚡'}</div>
          <span class="quiz-difficulty difficulty-${q.difficulty || 'medium'}">${q.difficulty || 'medium'}</span>
        </div>

        <h3 class="quiz-card-title">${q.title}</h3>
        <p class="quiz-card-desc">${q.description || 'Interactive quiz challenge.'}</p>

        <div class="quiz-meta-info">
          <span><i class="fa-solid fa-list-ol"></i> ${q.questions ? q.questions.length : 0} Qs</span>
          <span><i class="fa-solid fa-clock"></i> ${q.timeLimitPerQuestion || 20}s</span>
          <span style="color: #fbbf24; font-weight:700;">${highScoreLabel}</span>
        </div>

        <div class="quiz-card-actions">
          <button class="btn btn-primary btn-play" onclick="app.startQuiz('${q.id}')">
            <i class="fa-solid fa-play"></i> Play Quiz
          </button>

          <a href="study.html" class="btn btn-secondary btn-icon" title="Study 3D Flashcards">
            <i class="fa-solid fa-layer-group"></i>
          </a>
          
          ${!q.isBuiltIn ? `
            <a href="creator.html?edit=${q.id}" class="btn btn-secondary btn-icon" title="Edit Quiz">
              <i class="fa-solid fa-pen"></i>
            </a>
            <button class="btn btn-danger btn-icon" title="Delete Quiz" onclick="app.deleteQuiz('${q.id}')">
              <i class="fa-solid fa-trash"></i>
            </button>
          ` : ''}
        </div>
      `;

      this.quizGrid.appendChild(card);
    });

    this.updateStats();
  }

  deleteQuiz(id) {
    if (confirm('Delete this quiz?')) {
      let custom = JSON.parse(localStorage.getItem('quizcraft_custom_quizzes') || '[]');
      custom = custom.filter(x => x.id !== id);
      localStorage.setItem('quizcraft_custom_quizzes', JSON.stringify(custom));
      this.shared.showToast('Quiz deleted.', 'info');
      this.renderDashboard();
    }
  }

  startQuiz(id) {
    const q = this.quizzes.find(x => x.id === id);
    if (!q || !q.questions || q.questions.length === 0) {
      this.shared.showToast('No questions in this quiz.', 'danger');
      return;
    }

    this.currentQuiz = q;
    this.playerState = {
      questionIndex: 0,
      answers: [],
      score: 0,
      streak: 0,
      multiplier: 1,
      timeLeft: q.timeLimitPerQuestion || 20,
      timerId: null,
      questionStartTime: Date.now(),
      totalTimeSpent: 0,
      isAnswered: false
    };

    this.playerQuizTitleTag.textContent = q.title;
    this.playerTotalCount.textContent = q.questions.length;

    this.showView('player');
    this.loadQuestion(0);
  }

  loadQuestion(index) {
    const questions = this.currentQuiz.questions;
    if (index >= questions.length) {
      this.finishQuiz();
      return;
    }

    this.playerState.questionIndex = index;
    this.playerState.isAnswered = false;
    this.playerState.questionStartTime = Date.now();
    this.playerState.timeLeft = this.currentQuiz.timeLimitPerQuestion || 20;

    const currentQ = questions[index];
    this.playerCurrentIdx.textContent = index + 1;
    this.playerProgressBar.style.width = `${(index / questions.length) * 100}%`;
    this.playerQuestionText.textContent = currentQ.text;
    this.playerExplanationBox.classList.remove('show');
    this.playerNextBtn.disabled = true;

    this.playerOptionsContainer.innerHTML = '';
    currentQ.options.forEach((optText, oIdx) => {
      const card = document.createElement('div');
      card.className = 'option-card';
      card.innerHTML = `
        <div class="option-left">
          <div class="option-key">${oIdx + 1}</div>
          <div class="option-text">${this.shared.escapeHTML(optText)}</div>
        </div>
        <div class="option-status-icon"><i class="fa-solid fa-circle-check"></i></div>
      `;
      card.addEventListener('click', () => this.handleAnswer(oIdx));
      this.playerOptionsContainer.appendChild(card);
    });

    if (this.playerState.streak > 1) {
      this.playerStreakBadge.classList.remove('hidden');
      this.streakMultiplier.textContent = `x${this.playerState.multiplier}`;
    } else {
      this.playerStreakBadge.classList.add('hidden');
    }

    this.startTimer();
  }

  startTimer() {
    this.stopTimer();
    this.updateTimerUI();
    this.playerState.timerId = setInterval(() => {
      this.playerState.timeLeft--;
      this.updateTimerUI();
      if (this.playerState.timeLeft <= 0) {
        this.stopTimer();
        this.handleTimeOut();
      }
    }, 1000);
  }

  stopTimer() {
    if (this.playerState.timerId) {
      clearInterval(this.playerState.timerId);
      this.playerState.timerId = null;
    }
  }

  updateTimerUI() {
    this.playerTimerSeconds.textContent = this.playerState.timeLeft;
    if (this.playerState.timeLeft <= 5) {
      this.playerTimerWidget.classList.add('warning');
    } else {
      this.playerTimerWidget.classList.remove('warning');
    }
  }

  handleAnswer(selectedIndex) {
    if (this.playerState.isAnswered) return;
    this.playerState.isAnswered = true;
    this.stopTimer();

    const currentQ = this.currentQuiz.questions[this.playerState.questionIndex];
    const isCorrect = selectedIndex === currentQ.correctIndex;
    const spent = Math.round((Date.now() - this.playerState.questionStartTime) / 1000);
    this.playerState.totalTimeSpent += spent;

    const cards = this.playerOptionsContainer.querySelectorAll('.option-card');
    cards.forEach((card, idx) => {
      card.classList.add('disabled');
      if (idx === currentQ.correctIndex) card.classList.add('correct');
      else if (idx === selectedIndex) {
        card.classList.add('wrong');
        card.querySelector('.option-status-icon i').className = 'fa-solid fa-circle-xmark';
      }
    });

    if (isCorrect) {
      this.playerState.streak++;
      this.playerState.multiplier = this.playerState.streak >= 3 ? 2 : (this.playerState.streak >= 2 ? 1.5 : 1);
      this.playerState.score += Math.round((currentQ.points || 10) * this.playerState.multiplier);
      this.shared.playSound('correct');
    } else {
      this.playerState.streak = 0;
      this.playerState.multiplier = 1;
      this.shared.playSound('wrong');
    }

    this.playerState.answers.push({
      questionText: currentQ.text,
      options: currentQ.options,
      selectedIndex,
      correctIndex: currentQ.correctIndex,
      isCorrect,
      explanation: currentQ.explanation
    });

    if (currentQ.explanation) {
      this.playerExplanationText.textContent = currentQ.explanation;
      this.playerExplanationBox.classList.add('show');
    }

    this.playerNextBtn.disabled = false;
  }

  handleTimeOut() {
    if (this.playerState.isAnswered) return;
    this.playerState.isAnswered = true;

    const currentQ = this.currentQuiz.questions[this.playerState.questionIndex];
    this.playerState.totalTimeSpent += (this.currentQuiz.timeLimitPerQuestion || 20);
    this.playerState.streak = 0;
    this.shared.playSound('wrong');

    const cards = this.playerOptionsContainer.querySelectorAll('.option-card');
    cards.forEach((card, idx) => {
      card.classList.add('disabled');
      if (idx === currentQ.correctIndex) card.classList.add('correct');
    });

    this.playerState.answers.push({
      questionText: currentQ.text,
      options: currentQ.options,
      selectedIndex: -1,
      correctIndex: currentQ.correctIndex,
      isCorrect: false,
      explanation: currentQ.explanation
    });

    if (currentQ.explanation) {
      this.playerExplanationText.textContent = "⏱️ Time expired! " + (currentQ.explanation || '');
      this.playerExplanationBox.classList.add('show');
    }

    this.playerNextBtn.disabled = false;
  }

  handleSkipQuestion() {
    if (this.playerState.isAnswered) this.handleNextQuestion();
    else {
      this.stopTimer();
      this.handleTimeOut();
    }
  }

  handleNextQuestion() {
    const nextIdx = this.playerState.questionIndex + 1;
    if (nextIdx >= this.currentQuiz.questions.length) this.finishQuiz();
    else this.loadQuestion(nextIdx);
  }

  handleKeyboard(e) {
    if (this.views.player.classList.contains('hidden')) return;
    if (['1', '2', '3', '4'].includes(e.key) && !this.playerState.isAnswered) {
      this.handleAnswer(parseInt(e.key) - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (this.playerState.isAnswered && !this.playerNextBtn.disabled) {
        e.preventDefault();
        this.handleNextQuestion();
      }
    }
  }

  finishQuiz() {
    this.stopTimer();
    const total = this.currentQuiz.questions.length;
    const correct = this.playerState.answers.filter(a => a.isCorrect).length;
    const pct = Math.round((correct / total) * 100);

    const highScores = JSON.parse(localStorage.getItem('quizcraft_high_scores') || '{}');
    if (!highScores[this.currentQuiz.id] || pct > highScores[this.currentQuiz.id].percentage) {
      highScores[this.currentQuiz.id] = { score: this.playerState.score, percentage: pct, date: new Date().toLocaleDateString() };
      localStorage.setItem('quizcraft_high_scores', JSON.stringify(highScores));
    }

    // Achievements check
    this.shared.unlockAchievement('first_quiz', 'First Steps', 'Completed your 1st quiz attempt', '🎯');
    if (pct === 100) this.shared.unlockAchievement('perfect_score', 'Perfectionist', 'Scored 100% accuracy on a quiz', '🌟');
    if (this.playerState.totalTimeSpent <= 30) this.shared.unlockAchievement('speed_demon', 'Speed Demon', 'Finished quiz under 30 seconds', '⚡');

    this.resultScorePercent.textContent = `${pct}%`;
    this.resultPointsVal.textContent = this.playerState.score;
    this.resultCorrectVal.textContent = correct;
    this.resultWrongVal.textContent = total - correct;
    this.resultTimeVal.textContent = `${this.playerState.totalTimeSpent}s`;

    this.renderReviewList();
    this.showView('results');
  }

  renderReviewList() {
    this.resultReviewList.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];

    this.playerState.answers.forEach((ans, idx) => {
      const item = document.createElement('div');
      item.style.cssText = "background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); border-radius: var(--radius-lg); padding: 1.25rem;";
      
      const userChoice = ans.selectedIndex >= 0 ? `${letters[ans.selectedIndex]}. ${ans.options[ans.selectedIndex]}` : 'Skipped / Timed Out';
      const correctChoice = `${letters[ans.correctIndex]}. ${ans.options[ans.correctIndex]}`;

      item.innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.8rem; font-weight: 700;">
          <div>${idx + 1}. ${this.shared.escapeHTML(ans.questionText)}</div>
          <div style="color: ${ans.isCorrect ? 'var(--success)' : 'var(--danger)'};">${ans.isCorrect ? '✓ Correct' : '✕ Incorrect'}</div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; font-size: 0.9rem;">
          <div style="background: rgba(255,255,255,0.04); padding: 0.5rem 0.8rem; border-radius: var(--radius-sm);">
            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Your Answer</div>
            <div style="color: ${ans.isCorrect ? 'var(--success)' : 'var(--danger)'}">${this.shared.escapeHTML(userChoice)}</div>
          </div>

          <div style="background: rgba(255,255,255,0.04); padding: 0.5rem 0.8rem; border-radius: var(--radius-sm);">
            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Correct Answer</div>
            <div style="color: var(--success);">${this.shared.escapeHTML(correctChoice)}</div>
          </div>
        </div>

        ${ans.explanation ? `
          <div style="margin-top: 0.75rem; font-size: 0.85rem; color: var(--text-muted); background: rgba(99,102,241,0.08); padding: 0.5rem 0.8rem; border-radius: var(--radius-sm);">
            <i class="fa-solid fa-circle-info" style="color: var(--primary-light);"></i> ${this.shared.escapeHTML(ans.explanation)}
          </div>
        ` : ''}
      `;

      this.resultReviewList.appendChild(item);
    });
  }
}

let app;
document.addEventListener('DOMContentLoaded', () => {
  app = new AppController();
});
