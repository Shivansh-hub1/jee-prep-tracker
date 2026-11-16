// JEE Prep Master App Logic
(function() {
  'use strict';

  const STORAGE_KEY = 'JEE_PREP_TRACKER_V1';

  // Default state
  let state = {
    tasks: {}, // { taskId: boolean }
    mocks: [], // [ { id, name, date, phy, chem, math, total, blunders, unsolved } ]
    errors: [], // [ { id, subject, chapter, type, question, remedy, date } ]
    notes: {}, // { date: string }
    simulatedDate: '2026-11-16'
  };

  // Timer State
  let timerInterval = null;
  let timerSecondsLeft = 150 * 60; // 2.5 hours default
  let timerTotalSeconds = 150 * 60;
  let timerIsRunning = false;
  let currentPreset = 'oneshot';

  const PRESETS = {
    oneshot: { minutes: 150, label: 'One-Shot Video (1.5x Speed)' },
    ncert: { minutes: 45, label: 'NCERT / Short Notes' },
    pyq: { minutes: 60, label: 'PYQ Sprint (30-40 Questions)' },
    mock: { minutes: 180, label: 'Full 3-Hour Mock Paper' },
    analysis: { minutes: 180, label: 'Detailed 3-Hour Paper Analysis' },
    break: { minutes: 10, label: 'Power Break' }
  };

  // Initialize
  function init() {
    loadState();
    setupEventListeners();
    updateDateDisplay();
    renderAll();
  }

  // Load state from localStorage
  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        state = { ...state, ...parsed };
      }
    } catch (e) {
      console.warn('Could not load stored state:', e);
    }
  }

  // Save state
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save state to localStorage:', e);
    }
    updateMetrics();
  }

  // Setup Event Listeners
  function setupEventListeners() {
    // Navigation Tabs
    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');
        switchTab(targetTab);
      });
    });

    // Filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        renderRoadmap(filter);
      });
    });

    // Date Simulator Input
    const dateInput = document.getElementById('currentDateInput');
    if (dateInput) {
      dateInput.value = state.simulatedDate;
      dateInput.addEventListener('change', (e) => {
        state.simulatedDate = e.target.value;
        saveState();
        updateDateDisplay();
        renderRoadmap(getCurrentFilter());
        renderTodayView();
        showToast('Date updated to ' + state.simulatedDate);
      });
    }

    // Timer Presets
    document.querySelectorAll('.timer-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const presetKey = btn.getAttribute('data-preset');
        setTimerPreset(presetKey);
      });
    });
  }

  function switchTab(tabId) {
    document.querySelectorAll('.nav-tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

    const activeBtn = document.querySelector(`.nav-tab-btn[data-tab="${tabId}"]`);
    const activePane = document.getElementById(`tab-${tabId}`);

    if (activeBtn) activeBtn.classList.add('active');
    if (activePane) activePane.classList.add('active');

    if (tabId === 'today') renderTodayView();
    if (tabId === 'errorbook') renderErrorBook();
  }

  function getCurrentFilter() {
    const activeBtn = document.querySelector('.filter-btn.active');
    return activeBtn ? activeBtn.getAttribute('data-filter') : 'all';
  }

  // Date countdown and header stats
  function updateDateDisplay() {
    const today = new Date(state.simulatedDate + 'T00:00:00');
    const examDate = new Date(JEE_DATA.examDate + 'T00:00:00');
    const diffTime = examDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const daysLeftNum = document.getElementById('daysLeftNum');
    if (daysLeftNum) {
      daysLeftNum.textContent = diffDays > 0 ? diffDays : (diffDays === 0 ? 'DAY 0' : 'DONE');
    }

    // Determine active phase
    let activePhaseText = 'Exam Mode';
    for (const phase of JEE_DATA.phases) {
      const pStart = new Date(phase.startDate + 'T00:00:00');
      const pEnd = new Date(phase.endDate + 'T23:59:59');
      if (today >= pStart && today <= pEnd) {
        activePhaseText = `Phase ${phase.number}: ${phase.title}`;
        break;
      }
    }
    const phasePill = document.getElementById('activePhasePill');
    if (phasePill) {
      phasePill.textContent = activePhaseText;
    }
  }

  // Update All Metrics
  function updateMetrics() {
    let totalTasks = 0;
    let completedTasks = 0;

    let phyTotal = 0, phyDone = 0;
    let mathTotal = 0, mathDone = 0;
    let chemTotal = 0, chemDone = 0;
    let mocksDone = state.mocks.length;

    // Phase 1 to 3
    for (const phase of JEE_DATA.phases) {
      if (phase.blocks) {
        for (const block of phase.blocks) {
          if (block.type === 'study') {
            for (const subKey of ['physics', 'maths', 'chemistry']) {
              for (const rule of JEE_DATA.rules) {
                const taskId = `${block.id}_${subKey}_${rule.id}`;
                totalTasks++;
                const isDone = !!state.tasks[taskId];
                if (isDone) completedTasks++;

                if (subKey === 'physics') { phyTotal++; if (isDone) phyDone++; }
                if (subKey === 'maths') { mathTotal++; if (isDone) mathDone++; }
                if (subKey === 'chemistry') { chemTotal++; if (isDone) chemDone++; }
              }
            }
          } else if (block.checklist) {
            for (const item of block.checklist) {
              const taskId = `${block.id}_${item.id}`;
              totalTasks++;
              if (state.tasks[taskId]) completedTasks++;
            }
          }
        }
      }
      // Phase 4
      if (phase.days) {
        for (const day of phase.days) {
          for (const slotIdx of [0, 1, 2]) {
            const taskId = `p4_d${day.dayNum}_s${slotIdx}`;
            totalTasks++;
            if (state.tasks[taskId]) completedTasks++;
          }
        }
      }
    }

    const overallPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const phyPct = phyTotal > 0 ? Math.round((phyDone / phyTotal) * 100) : 0;
    const mathPct = mathTotal > 0 ? Math.round((mathDone / mathTotal) * 100) : 0;
    const chemPct = chemTotal > 0 ? Math.round((chemDone / chemTotal) * 100) : 0;

    // Master progress bar compliant with Modern Web Guidance
    const masterProgressBar = document.getElementById('masterProgressBar');
    if (masterProgressBar) {
      masterProgressBar.value = overallPct;
      masterProgressBar.setAttribute('aria-valuenow', overallPct);
    }

    const overallText = document.getElementById('overallPercentText');
    if (overallText) overallText.textContent = `${overallPct}%`;

    const ratioText = document.getElementById('tasksCompletedRatio');
    if (ratioText) ratioText.textContent = `${completedTasks} / ${totalTasks} tasks completed`;

    const pText = document.getElementById('phyProgressText');
    if (pText) pText.textContent = `${phyPct}% (${phyDone}/${phyTotal})`;

    const mText = document.getElementById('mathProgressText');
    if (mText) mText.textContent = `${mathPct}% (${mathDone}/${mathTotal})`;

    const cText = document.getElementById('chemProgressText');
    if (cText) cText.textContent = `${chemPct}% (${chemDone}/${chemTotal})`;

    const mockText = document.getElementById('mocksCountText');
    if (mockText) mockText.textContent = `${mocksDone} / 19`;
  }

  // Toggle Task Completion
  function toggleTask(taskId) {
    state.tasks[taskId] = !state.tasks[taskId];
    saveState();
    
    // Update active styles on the item
    const el = document.getElementById(`task_row_${taskId}`);
    if (el) {
      el.classList.toggle('completed', !!state.tasks[taskId]);
      const cb = el.querySelector('input[type="checkbox"]');
      if (cb) cb.checked = !!state.tasks[taskId];
    }

    // Refresh block badges & today view
    renderBlockBadges();
    if (document.getElementById('tab-today').classList.contains('active')) {
      renderTodayView();
    }
  }

  // Render Roadmap with filters
  function renderRoadmap(filter = 'all') {
    const container = document.getElementById('roadmapContainer');
    if (!container) return;

    const todayDate = new Date(state.simulatedDate + 'T00:00:00');
    let html = '';

    JEE_DATA.phases.forEach(phase => {
      // Filter check
      if (filter === 'p1' && phase.id !== 'phase1') return;
      if (filter === 'p2' && phase.id !== 'phase2') return;
      if (filter === 'p3' && phase.id !== 'phase3') return;
      if (filter === 'p4' && phase.id !== 'phase4') return;

      let blocksHtml = '';

      if (phase.blocks) {
        phase.blocks.forEach(block => {
          const bStart = new Date(block.startDate + 'T00:00:00');
          const bEnd = new Date(block.endDate + 'T23:59:59');
          const isToday = todayDate >= bStart && todayDate <= bEnd;

          if (filter === 'today' && !isToday) return;

          // Check block completion
          let blockTasksCount = 0;
          let blockDoneCount = 0;

          if (block.type === 'study') {
            for (const subKey of ['physics', 'maths', 'chemistry']) {
              for (const rule of JEE_DATA.rules) {
                blockTasksCount++;
                if (state.tasks[`${block.id}_${subKey}_${rule.id}`]) blockDoneCount++;
              }
            }
          } else if (block.checklist) {
            block.checklist.forEach(it => {
              blockTasksCount++;
              if (state.tasks[`${block.id}_${it.id}`]) blockDoneCount++;
            });
          }

          if (filter === 'incomplete' && blockDoneCount === blockTasksCount) return;

          const isAllDone = blockTasksCount > 0 && blockDoneCount === blockTasksCount;

          if (block.type === 'study') {
            blocksHtml += `
              <div class="block-card ${isToday ? 'active-today' : ''}" id="card_${block.id}">
                ${isToday ? '<span class="today-pulse-pill">⚡ TODAY\'S TARGET</span>' : ''}
                <div class="block-head">
                  <div class="block-date-range">📅 ${block.dateRange}</div>
                  <div class="block-completion-badge ${isAllDone ? 'all-done' : ''}" id="badge_${block.id}">
                    ${blockDoneCount} / ${blockTasksCount} Tasks Done
                  </div>
                </div>

                <div class="subjects-grid">
                  <!-- Physics -->
                  ${renderSubjectColumn(block, 'physics', block.subjects.physics)}
                  <!-- Maths -->
                  ${renderSubjectColumn(block, 'maths', block.subjects.maths)}
                  <!-- Chemistry -->
                  ${renderSubjectColumn(block, 'chemistry', block.subjects.chemistry)}
                </div>
              </div>
            `;
          } else if (block.type === 'mock' || block.type === 'review_and_mock') {
            // Mock card
            blocksHtml += `
              <div class="mock-card ${isToday ? 'active-today' : ''}" id="card_${block.id}">
                <div class="mock-card-header">
                  <div class="mock-card-title">📝 ${block.title} (${block.dateRange})</div>
                  <div class="block-completion-badge ${isAllDone ? 'all-done' : ''}" id="badge_${block.id}">
                    ${blockDoneCount} / ${blockTasksCount} Completed
                  </div>
                </div>
                <p style="font-size: 0.85rem; color: #cbd5e1; margin-bottom: 0.75rem;">${block.taskText}</p>
                
                <div class="mock-tasks-list">
                  ${block.checklist.map(item => {
                    const taskId = `${block.id}_${item.id}`;
                    const isChecked = !!state.tasks[taskId];
                    return `
                      <div class="task-item ${isChecked ? 'completed' : ''}" id="task_row_${taskId}" onclick="App.toggleTask('${taskId}')">
                        <input type="checkbox" class="task-checkbox" ${isChecked ? 'checked' : ''} onclick="event.stopPropagation(); App.toggleTask('${taskId}')">
                        <div class="task-desc">
                          <span class="task-label">${item.label}</span>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>

                <div class="mock-action-row">
                  <button class="btn-primary" onclick="App.quickLogMock('${block.title}')">
                    + Log Score in Error Book
                  </button>
                  <button class="btn-secondary" onclick="App.launchTimerPreset('mock')">
                    ⏱️ Start 3-Hour Exam Timer
                  </button>
                </div>
              </div>
            `;
          }
        });
      }

      // Phase 4 Daily Grid
      if (phase.days) {
        let phase4DaysHtml = '';
        phase.days.forEach(day => {
          const dDate = new Date(day.date + 'T00:00:00');
          const isToday = dDate.toDateString() === todayDate.toDateString();

          if (filter === 'today' && !isToday) return;

          let dayTasksCount = 3;
          let dayDoneCount = 0;
          for (let i = 0; i < 3; i++) {
            if (state.tasks[`p4_d${day.dayNum}_s${i}`]) dayDoneCount++;
          }

          if (filter === 'incomplete' && dayDoneCount === dayTasksCount) return;

          phase4DaysHtml += `
            <div class="phase4-day-card ${isToday ? 'active-today' : ''}">
              <div class="phase4-day-head">
                <span style="color: #fda4af;">Day ${day.dayNum} (${day.label})</span>
                <span class="block-completion-badge ${dayDoneCount === 3 ? 'all-done' : ''}">
                  ${dayDoneCount}/3 Done
                </span>
              </div>
              <div style="font-size: 0.8rem; color: #f8fafc; font-weight: 700;">
                Target Paper: ${day.paper}
              </div>

              <div class="phase4-slots-list">
                <!-- Slot 1 Morning Test -->
                ${renderP4Task(day.dayNum, 0, 'Morning (9:00 AM – 12:00 PM)', 'Full-length 3-hour PYQ shift paper')}
                <!-- Slot 2 Afternoon Analysis -->
                ${renderP4Task(day.dayNum, 1, 'Afternoon (2:00 PM – 5:00 PM)', 'Strict paper analysis & blunder classification')}
                <!-- Slot 3 Evening Revision -->
                ${renderP4Task(day.dayNum, 2, 'Evening (6:00 PM – 9:30 PM)', 'NCERT line-read, Formula Sheet & past errors')}
              </div>
            </div>
          `;
        });

        blocksHtml += `
          <div class="phase4-daily-grid">
            ${phase4DaysHtml}
          </div>
        `;
      }

      if (blocksHtml.trim() !== '') {
        html += `
          <section class="phase-section">
            <div class="phase-header-card">
              <div class="phase-title-group">
                <h2>
                  <span class="phase-badge">Phase ${phase.number}</span>
                  ${phase.title}
                </h2>
                <div class="phase-goal">${phase.goal}</div>
              </div>
              <div class="phase-dates">${phase.dateRange}</div>
            </div>
            <div class="blocks-container">
              ${blocksHtml}
            </div>
          </section>
        `;
      }
    });

    if (html.trim() === '') {
      html = `
        <div style="text-align: center; padding: 3rem; color: var(--text-muted); background: var(--bg-surface); border-radius: var(--radius-lg);">
          <h3>No matching blocks for this filter</h3>
          <p style="margin-top: 0.5rem; font-size: 0.85rem;">Try selecting "All Phases" to see the full 67-day calendar.</p>
        </div>
      `;
    }

    container.innerHTML = html;
  }

  function renderSubjectColumn(block, subKey, subData) {
    const subNames = { physics: 'Physics', maths: 'Maths', chemistry: 'Chemistry' };
    return `
      <div class="subject-col ${subKey}">
        <div class="subject-title-row">
          <span class="subject-name-tag">${subNames[subKey]}</span>
          <span class="chapter-roi-tag">${subData.roi || 'Core'}</span>
        </div>
        <div>
          <div class="chapter-title">${subData.chapter}</div>
          <div class="chapter-notes">${subData.notes}</div>
        </div>
        <div class="chapter-checklist">
          ${JEE_DATA.rules.map(rule => {
            const taskId = `${block.id}_${subKey}_${rule.id}`;
            const isChecked = !!state.tasks[taskId];
            return `
              <div class="task-item ${isChecked ? 'completed' : ''}" id="task_row_${taskId}" onclick="App.toggleTask('${taskId}')">
                <input type="checkbox" class="task-checkbox" ${isChecked ? 'checked' : ''} onclick="event.stopPropagation(); App.toggleTask('${taskId}')">
                <div class="task-desc">
                  <span class="task-label">${rule.title}</span>
                  <span class="task-sub">${rule.spec}</span>
                </div>
                <button class="task-timer-btn" title="Start timer for this task" onclick="event.stopPropagation(); App.launchTimerPreset('${rule.id}')">
                  ⏱️
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderP4Task(dayNum, slotIdx, slotTitle, slotDesc) {
    const taskId = `p4_d${dayNum}_s${slotIdx}`;
    const isChecked = !!state.tasks[taskId];
    return `
      <div class="task-item ${isChecked ? 'completed' : ''}" id="task_row_${taskId}" onclick="App.toggleTask('${taskId}')">
        <input type="checkbox" class="task-checkbox" ${isChecked ? 'checked' : ''} onclick="event.stopPropagation(); App.toggleTask('${taskId}')">
        <div class="task-desc">
          <span class="task-label">${slotTitle}</span>
          <span class="task-sub">${slotDesc}</span>
        </div>
      </div>
    `;
  }

  function renderBlockBadges() {
    JEE_DATA.phases.forEach(phase => {
      if (phase.blocks) {
        phase.blocks.forEach(block => {
          const badgeEl = document.getElementById(`badge_${block.id}`);
          if (!badgeEl) return;

          let total = 0, done = 0;
          if (block.type === 'study') {
            for (const sub of ['physics', 'maths', 'chemistry']) {
              for (const rule of JEE_DATA.rules) {
                total++;
                if (state.tasks[`${block.id}_${sub}_${rule.id}`]) done++;
              }
            }
          } else if (block.checklist) {
            block.checklist.forEach(it => {
              total++;
              if (state.tasks[`${block.id}_${it.id}`]) done++;
            });
          }

          badgeEl.textContent = `${done} / ${total} Tasks Done`;
          badgeEl.classList.toggle('all-done', total > 0 && done === total);
        });
      }
    });
  }

  // Render Today's Focus View
  function renderTodayView() {
    const today = new Date(state.simulatedDate + 'T00:00:00');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateFormatted = today.toLocaleDateString('en-US', options);

    const heading = document.getElementById('todayDateHeading');
    if (heading) heading.textContent = dateFormatted;

    // Find active phase and block
    let activePhase = null;
    let activeBlock = null;

    for (const phase of JEE_DATA.phases) {
      const pStart = new Date(phase.startDate + 'T00:00:00');
      const pEnd = new Date(phase.endDate + 'T23:59:59');
      if (today >= pStart && today <= pEnd) {
        activePhase = phase;
        if (phase.blocks) {
          for (const block of phase.blocks) {
            const bStart = new Date(block.startDate + 'T00:00:00');
            const bEnd = new Date(block.endDate + 'T23:59:59');
            if (today >= bStart && today <= bEnd) {
              activeBlock = block;
              break;
            }
          }
        }
        break;
      }
    }

    const subTitle = document.getElementById('todayPhaseSubtitle');
    const content = document.getElementById('todayBlockContent');
    const badge = document.getElementById('todayProgressBadge');

    if (!activePhase) {
      if (subTitle) subTitle.textContent = 'Outside Roadmap Schedule';
      if (content) content.innerHTML = '<p style="color: var(--text-muted);">Selected date is outside the Nov 15 – Jan 20 schedule window.</p>';
      return;
    }

    if (subTitle) {
      subTitle.textContent = `Phase ${activePhase.number}: ${activePhase.title} — ${activePhase.goal}`;
    }

    if (activeBlock) {
      if (activeBlock.type === 'study') {
        let total = 9, done = 0;
        for (const s of ['physics', 'maths', 'chemistry']) {
          for (const r of JEE_DATA.rules) {
            if (state.tasks[`${activeBlock.id}_${s}_${r.id}`]) done++;
          }
        }
        if (badge) badge.textContent = `${done} / ${total} Tasks Done Today`;

        if (content) {
          content.innerHTML = `
            <div style="margin-bottom: 1rem;">
              <span style="font-size: 0.9rem; font-weight: 700; color: #f1f5f9;">Active Window: ${activeBlock.dateRange}</span>
            </div>
            <div class="subjects-grid">
              ${renderSubjectColumn(activeBlock, 'physics', activeBlock.subjects.physics)}
              ${renderSubjectColumn(activeBlock, 'maths', activeBlock.subjects.maths)}
              ${renderSubjectColumn(activeBlock, 'chemistry', activeBlock.subjects.chemistry)}
            </div>
          `;
        }
      } else {
        // Mock block
        let total = activeBlock.checklist.length, done = 0;
        activeBlock.checklist.forEach(it => {
          if (state.tasks[`${activeBlock.id}_${it.id}`]) done++;
        });
        if (badge) badge.textContent = `${done} / ${total} Mock Tasks Done`;
        if (content) {
          content.innerHTML = `
            <div class="mock-card" style="margin-top: 1rem;">
              <div class="mock-card-title">📝 ${activeBlock.title}</div>
              <p style="font-size: 0.85rem; color: #cbd5e1; margin: 0.5rem 0;">${activeBlock.taskText}</p>
              <div class="mock-tasks-list">
                ${activeBlock.checklist.map(item => {
                  const taskId = `${activeBlock.id}_${item.id}`;
                  const isChecked = !!state.tasks[taskId];
                  return `
                    <div class="task-item ${isChecked ? 'completed' : ''}" id="task_row_${taskId}" onclick="App.toggleTask('${taskId}')">
                      <input type="checkbox" class="task-checkbox" ${isChecked ? 'checked' : ''} onclick="event.stopPropagation(); App.toggleTask('${taskId}')">
                      <div class="task-desc">
                        <span class="task-label">${item.label}</span>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }
      }
    } else if (activePhase.id === 'phase4') {
      // Find today's day in phase 4
      const p4Day = activePhase.days.find(d => {
        const dDate = new Date(d.date + 'T00:00:00');
        return dDate.toDateString() === today.toDateString();
      }) || activePhase.days[0];

      let dayDone = 0;
      for (let i = 0; i < 3; i++) {
        if (state.tasks[`p4_d${p4Day.dayNum}_s${i}`]) dayDone++;
      }
      if (badge) badge.textContent = `${dayDone} / 3 Daily Routines Done`;

      if (content) {
        content.innerHTML = `
          <div style="background: var(--bg-surface-elevated); padding: 1.25rem; border-radius: var(--radius-lg); border: 1px solid var(--border-subtle);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
              <h3 style="color: #fda4af; font-size: 1.1rem;">Phase 4 Day ${p4Day.dayNum}: ${p4Day.paper}</h3>
              <span class="rule-badge" style="background: rgba(244, 63, 94, 0.2); color: #fda4af;">STRICT: NO NEW CHAPTERS</span>
            </div>
            <div class="phase4-slots-list">
              ${renderP4Task(p4Day.dayNum, 0, 'Morning (9:00 AM – 12:00 PM)', 'Full-length 3-hour PYQ shift paper in one single sitting')}
              ${renderP4Task(p4Day.dayNum, 1, 'Afternoon (2:00 PM – 5:00 PM)', 'Strict paper analysis: mark blunder questions vs didn\'t know')}
              ${renderP4Task(p4Day.dayNum, 2, 'Evening (6:00 PM – 9:30 PM)', 'Re-read NCERT Inorganic & Biomolecules, revise Physics Formulas, re-solve errors')}
            </div>
          </div>
        `;
      }
    }

    // Load today's notes
    const noteField = document.getElementById('todayNotesInput');
    if (noteField) {
      noteField.value = state.notes[state.simulatedDate] || '';
    }
  }

  function saveTodayNotes() {
    const noteField = document.getElementById('todayNotesInput');
    if (noteField) {
      state.notes[state.simulatedDate] = noteField.value;
      saveState();
      showToast('Daily study notes saved');
    }
  }

  // Timer Implementation
  function setTimerPreset(presetKey) {
    if (!PRESETS[presetKey]) return;
    currentPreset = presetKey;
    const preset = PRESETS[presetKey];
    timerTotalSeconds = preset.minutes * 60;
    timerSecondsLeft = timerTotalSeconds;

    document.querySelectorAll('.timer-preset-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-preset') === presetKey);
    });

    const modeLabel = document.getElementById('timerModeLabel');
    if (modeLabel) modeLabel.textContent = preset.label;

    updateTimerDisplay();
    if (timerIsRunning) toggleTimer(); // stop if running
  }

  function launchTimerPreset(presetKey) {
    // Map rule IDs to timer presets
    const mapping = {
      video: 'oneshot',
      notes: 'ncert',
      pyqs: 'pyq',
      mock: 'mock',
      analysis: 'analysis'
    };
    const key = mapping[presetKey] || presetKey;
    switchTab('timer');
    setTimerPreset(key);
  }

  function toggleTimer() {
    const btn = document.getElementById('timerToggleBtn');
    if (timerIsRunning) {
      clearInterval(timerInterval);
      timerIsRunning = false;
      if (btn) {
        btn.textContent = 'Resume Session';
        btn.classList.remove('running');
      }
    } else {
      timerIsRunning = true;
      if (btn) {
        btn.textContent = 'Pause Session';
        btn.classList.add('running');
      }
      timerInterval = setInterval(() => {
        if (timerSecondsLeft > 0) {
          timerSecondsLeft--;
          updateTimerDisplay();
        } else {
          clearInterval(timerInterval);
          timerIsRunning = false;
          if (btn) {
            btn.textContent = 'Start Session';
            btn.classList.remove('running');
          }
          playTimerAlarm();
          showToast('Session complete! Time to analyze or take a break.');
        }
      }, 1000);
    }
  }

  function resetTimer() {
    if (timerIsRunning) {
      clearInterval(timerInterval);
      timerIsRunning = false;
      const btn = document.getElementById('timerToggleBtn');
      if (btn) {
        btn.textContent = 'Start Session';
        btn.classList.remove('running');
      }
    }
    timerSecondsLeft = timerTotalSeconds;
    updateTimerDisplay();
  }

  function updateTimerDisplay() {
    const hours = Math.floor(timerSecondsLeft / 3600);
    const minutes = Math.floor((timerSecondsLeft % 3600) / 60);
    const seconds = timerSecondsLeft % 60;

    const display = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    const el = document.getElementById('timerDisplay');
    if (el) el.textContent = display;
  }

  // Synthesize gentle sound using Web Audio API (zero external mp3 dependency!)
  function playTimerAlarm() {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
      osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.8);

      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.8);
    } catch (e) {
      console.log('Audio alert fallback:', e);
    }
  }

  // Error Book & Mock Logging
  function saveMockEntry(event) {
    event.preventDefault();
    const name = document.getElementById('mockName').value.trim();
    const date = document.getElementById('mockDate').value;
    const phy = parseInt(document.getElementById('scorePhy').value, 10) || 0;
    const chem = parseInt(document.getElementById('scoreChem').value, 10) || 0;
    const math = parseInt(document.getElementById('scoreMath').value, 10) || 0;
    const blunders = parseInt(document.getElementById('mockBlunders').value, 10) || 0;
    const unsolved = parseInt(document.getElementById('mockUnsolved').value, 10) || 0;

    const total = phy + chem + math;

    const entry = {
      id: 'mock_' + Date.now(),
      name,
      date,
      phy,
      chem,
      math,
      total,
      blunders,
      unsolved
    };

    state.mocks.unshift(entry);
    saveState();
    renderErrorBook();
    event.target.reset();
    showToast(`Mock logged! Score: ${total}/300`);
  }

  function deleteMockEntry(id) {
    if (confirm('Delete this mock test log?')) {
      state.mocks = state.mocks.filter(m => m.id !== id);
      saveState();
      renderErrorBook();
      showToast('Mock test record removed');
    }
  }

  function quickLogMock(mockTitle) {
    switchTab('errorbook');
    const nameInput = document.getElementById('mockName');
    const dateInput = document.getElementById('mockDate');
    if (nameInput) nameInput.value = mockTitle;
    if (dateInput) dateInput.value = state.simulatedDate;
    nameInput.focus();
  }

  function saveErrorLog(event) {
    event.preventDefault();
    const subject = document.getElementById('errSubject').value;
    const chapter = document.getElementById('errChapter').value.trim();
    const type = document.getElementById('errType').value;
    const question = document.getElementById('errQuestion').value.trim();
    const remedy = document.getElementById('errRemedy').value.trim();

    const entry = {
      id: 'err_' + Date.now(),
      subject,
      chapter,
      type,
      question,
      remedy,
      date: state.simulatedDate
    };

    state.errors.unshift(entry);
    saveState();
    renderErrorBook();
    event.target.reset();
    showToast('Question logged in Error Book!');
  }

  function deleteErrorLog(id) {
    if (confirm('Remove this question from the Error Book?')) {
      state.errors = state.errors.filter(e => e.id !== id);
      saveState();
      renderErrorBook();
      showToast('Error record removed');
    }
  }

  function renderErrorBook() {
    // Render Mocks
    const mockTbody = document.getElementById('mockHistoryBody');
    if (mockTbody) {
      if (state.mocks.length === 0) {
        mockTbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">No mock tests logged yet. Log your first paper above!</td></tr>`;
      } else {
        mockTbody.innerHTML = state.mocks.map(m => `
          <tr>
            <td>${m.date}</td>
            <td style="font-weight: 700; color: #f8fafc;">${m.name}</td>
            <td style="color: var(--color-physics); font-weight: 600;">${m.phy}</td>
            <td style="color: var(--color-chem); font-weight: 600;">${m.chem}</td>
            <td style="color: var(--color-maths); font-weight: 600;">${m.math}</td>
            <td style="font-weight: 800; color: #38bdf8;">${m.total} / 300</td>
            <td><span class="tag-blunder">${m.blunders} Blunders</span></td>
            <td><span class="tag-concept">${m.unsolved} Concept Gaps</span></td>
            <td>
              <button class="btn-secondary" style="padding: 0.2rem 0.5rem; font-size: 0.75rem;" onclick="App.deleteMockEntry('${m.id}')">Delete</button>
            </td>
          </tr>
        `).join('');
      }
    }

    // Render Errors
    const errTbody = document.getElementById('errorLogBody');
    if (errTbody) {
      if (state.errors.length === 0) {
        errTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">Error Book is empty. Log mistakes from daily PYQs and Mocks!</td></tr>`;
      } else {
        errTbody.innerHTML = state.errors.map(e => {
          let badgeClass = 'tag-blunder';
          let badgeLabel = 'Silly Blunder';
          if (e.type === 'Concept') { badgeClass = 'tag-concept'; badgeLabel = 'Concept Gap'; }
          if (e.type === 'Formula') { badgeClass = 'tag-formula'; badgeLabel = 'Formula Missed'; }

          return `
            <tr>
              <td><strong>${e.subject}</strong></td>
              <td>${e.chapter}</td>
              <td><span class="${badgeClass}">${badgeLabel}</span></td>
              <td style="max-width: 320px; color: #cbd5e1;">${e.question}</td>
              <td style="max-width: 320px; color: #34d399; font-weight: 500;">${e.remedy}</td>
              <td>
                <button class="btn-secondary" style="padding: 0.2rem 0.5rem; font-size: 0.75rem;" onclick="App.deleteErrorLog('${e.id}')">Delete</button>
              </td>
            </tr>
          `;
        }).join('');
      }
    }
  }

  // Backup & Restore
  function exportData() {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `jee_prep_backup_${state.simulatedDate}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Backup JSON downloaded successfully');
  }

  function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        if (imported.tasks && typeof imported.tasks === 'object') {
          state = { ...state, ...imported };
          saveState();
          renderAll();
          showToast('Backup restored successfully!');
        } else {
          alert('Invalid backup file format.');
        }
      } catch (err) {
        alert('Failed to parse backup file: ' + err.message);
      }
    };
    reader.readAsText(file);
  }

  function resetProgress() {
    if (confirm('Are you sure you want to reset all checklist tasks, mocks, and errors? This cannot be undone.')) {
      if (confirm('Second confirmation: Really clear all study records?')) {
        state.tasks = {};
        state.mocks = [];
        state.errors = [];
        state.notes = {};
        saveState();
        renderAll();
        showToast('All progress reset.');
      }
    }
  }

  // Render everything
  function renderAll() {
    renderRoadmap(getCurrentFilter());
    renderTodayView();
    renderErrorBook();
    updateMetrics();
  }

  // Toast feedback
  let toastTimeout = null;
  function showToast(msg) {
    const toast = document.getElementById('appToast');
    const msgEl = document.getElementById('toastMessage');
    if (!toast || !msgEl) return;

    msgEl.textContent = msg;
    toast.classList.add('show');

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  }

  // Expose API to window for DOM event handlers
  window.App = {
    toggleTask,
    launchTimerPreset,
    setTimerPreset,
    toggleTimer,
    resetTimer,
    saveMockEntry,
    deleteMockEntry,
    quickLogMock,
    saveErrorLog,
    deleteErrorLog,
    saveTodayNotes,
    exportData,
    importData,
    resetProgress
  };

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
