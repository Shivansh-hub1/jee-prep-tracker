// JEE Prep Master App Logic — Claude Editorial System
(function() {
  'use strict';

  const STORAGE_KEY = 'JEE_PREP_CLAUDE_V2';

  // State
  let state = {
    tasks: {}, // { [taskId]: boolean }
    pyqCounts: {}, // { [chapterKey]: number }
    confidence: {}, // { [chapterKey]: 'red' | 'amber' | 'green' }
    mocks: [], // [ { id, name, date, phy, chem, math, total, blunders, unsolved } ]
    errors: [], // [ { id, subject, chapter, type, question, remedy, date } ]
    notes: {}, // { [date]: string }
    studyHours: {}, // { [date]: number }
    simulatedDate: '2026-11-16',
    searchQuery: ''
  };

  function init() {
    loadState();
    setupEventListeners();
    updateDateDisplay();
    renderAll();
  }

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

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save state:', e);
    }
    updateMetrics();
  }

  function setupEventListeners() {
    // Navigation Tabs
    document.querySelectorAll('.category-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');
        switchTab(targetTab);
      });
    });

    // Roadmap Filter Pills
    document.querySelectorAll('.filter-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        renderRoadmap(filter);
      });
    });

    // Roadmap Search Input
    const searchInput = document.getElementById('roadmapSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value.toLowerCase().trim();
        renderRoadmap(getCurrentFilter());
      });
    }

    // Date Selector Input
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
  }

  function switchTab(tabId) {
    document.querySelectorAll('.category-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

    const activeBtn = document.querySelector(`.category-tab[data-tab="${tabId}"]`);
    const activePane = document.getElementById(`tab-${tabId}`);

    if (activeBtn) activeBtn.classList.add('active');
    if (activePane) activePane.classList.add('active');

    if (tabId === 'today') renderTodayView();
    if (tabId === 'backlogs') renderBacklogsView();
    if (tabId === 'errorbook') renderErrorBook();
  }

  function getCurrentFilter() {
    const activeBtn = document.querySelector('.filter-pill.active');
    return activeBtn ? activeBtn.getAttribute('data-filter') : 'all';
  }

  function updateDateDisplay() {
    const today = new Date(state.simulatedDate + 'T00:00:00');
    const examDate = new Date(JEE_DATA.examDate + 'T00:00:00');
    const diffTime = examDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const daysLeftNum = document.getElementById('daysLeftNum');
    if (daysLeftNum) {
      daysLeftNum.textContent = diffDays > 0 ? diffDays : (diffDays === 0 ? '0' : 'DONE');
    }

    let activePhaseText = 'Exam Preparation';
    for (const phase of JEE_DATA.phases) {
      const pStart = new Date(phase.startDate + 'T00:00:00');
      const pEnd = new Date(phase.endDate + 'T23:59:59');
      if (today >= pStart && today <= pEnd) {
        activePhaseText = `Phase ${phase.number}: ${phase.title}`;
        break;
      }
    }
    const phasePill = document.getElementById('activePhasePill');
    if (phasePill) phasePill.textContent = activePhaseText;

    // Daily hours text
    const todayHours = state.studyHours[state.simulatedDate] || 0;
    const hoursEl = document.getElementById('todayHoursLoggedText');
    if (hoursEl) hoursEl.textContent = `${todayHours.toFixed(1)} hrs`;
  }

  function updateMetrics() {
    let totalTasks = 0;
    let completedTasks = 0;

    let phyTotal = 0, phyDone = 0;
    let mathTotal = 0, mathDone = 0;
    let chemTotal = 0, chemDone = 0;
    let mocksDone = state.mocks.length;
    let totalPyqsCount = 0;

    // Count PYQs from counts state
    for (const key in state.pyqCounts) {
      totalPyqsCount += (state.pyqCounts[key] || 0);
    }

    // Phases 1 to 3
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

    // Progress Bar (Modern Web Guidance Compliant)
    const masterProgressBar = document.getElementById('masterProgressBar');
    if (masterProgressBar) {
      masterProgressBar.value = overallPct;
      masterProgressBar.setAttribute('aria-valuenow', overallPct);
    }

    const overallText = document.getElementById('overallPercentText');
    if (overallText) overallText.textContent = `${overallPct}%`;

    const ratioText = document.getElementById('tasksCompletedRatio');
    if (ratioText) ratioText.textContent = `${completedTasks} / ${totalTasks} tasks completed`;

    // Subject Mini Bars
    const phyVal = document.getElementById('phyMiniVal');
    const phyBar = document.getElementById('phyMiniBar');
    if (phyVal && phyBar) {
      phyVal.textContent = `${phyPct}% (${phyDone}/${phyTotal})`;
      phyBar.style.width = `${phyPct}%`;
    }

    const mathVal = document.getElementById('mathMiniVal');
    const mathBar = document.getElementById('mathMiniBar');
    if (mathVal && mathBar) {
      mathVal.textContent = `${mathPct}% (${mathDone}/${mathTotal})`;
      mathBar.style.width = `${mathPct}%`;
    }

    const chemVal = document.getElementById('chemMiniVal');
    const chemBar = document.getElementById('chemMiniBar');
    if (chemVal && chemBar) {
      chemVal.textContent = `${chemPct}% (${chemDone}/${chemTotal})`;
      chemBar.style.width = `${chemPct}%`;
    }

    const mockCountEl = document.getElementById('mockPillCount');
    if (mockCountEl) mockCountEl.textContent = `${mocksDone} / 19 Mocks`;

    const pyqStatEl = document.getElementById('totalPyqsSolvedStat');
    if (pyqStatEl) pyqStatEl.textContent = totalPyqsCount;

    // Study streak
    const streakDays = Object.keys(state.studyHours).filter(k => (state.studyHours[k] || 0) > 0).length || 1;
    const streakEl = document.getElementById('studyStreakStat');
    if (streakEl) streakEl.textContent = `${streakDays} ${streakDays === 1 ? 'Day' : 'Days'}`;
  }

  function toggleTask(taskId) {
    state.tasks[taskId] = !state.tasks[taskId];
    saveState();

    const el = document.getElementById(`task_row_${taskId}`);
    if (el) {
      el.classList.toggle('done', !!state.tasks[taskId]);
      const cb = el.querySelector('input[type="checkbox"]');
      if (cb) cb.checked = !!state.tasks[taskId];
    }

    renderBlockBadges();
    if (document.getElementById('tab-today').classList.contains('active')) {
      renderTodayView();
    }
  }

  // Adjust PYQ practice counter
  function adjustPyq(chapterKey, delta) {
    const current = state.pyqCounts[chapterKey] || 0;
    const updated = Math.max(0, current + delta);
    state.pyqCounts[chapterKey] = updated;

    // Auto-check the pyq task if target 30 is reached
    const pyqTaskId = `${chapterKey}_pyqs`;
    if (updated >= 30 && !state.tasks[pyqTaskId]) {
      state.tasks[pyqTaskId] = true;
    } else if (updated < 30 && state.tasks[pyqTaskId] && delta < 0) {
      state.tasks[pyqTaskId] = false;
    }

    saveState();
    renderRoadmap(getCurrentFilter());
    if (document.getElementById('tab-today').classList.contains('active')) {
      renderTodayView();
    }
  }

  // Set chapter confidence rating
  function setConfidence(chapterKey, level) {
    if (state.confidence[chapterKey] === level) {
      delete state.confidence[chapterKey]; // toggle off
    } else {
      state.confidence[chapterKey] = level;
    }
    saveState();
    renderRoadmap(getCurrentFilter());
  }

  // Render Roadmap with filters & real-time search
  function renderRoadmap(filter = 'all') {
    const container = document.getElementById('roadmapContainer');
    if (!container) return;

    const todayDate = new Date(state.simulatedDate + 'T00:00:00');
    const q = state.searchQuery;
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

          // Search filtering
          if (q) {
            let matchesSearch = false;
            if (block.type === 'study') {
              for (const sub of ['physics', 'maths', 'chemistry']) {
                const s = block.subjects[sub];
                if (s.chapter.toLowerCase().includes(q) || s.notes.toLowerCase().includes(q)) {
                  matchesSearch = true;
                  break;
                }
              }
            } else if (block.title.toLowerCase().includes(q) || block.taskText.toLowerCase().includes(q)) {
              matchesSearch = true;
            }
            if (!matchesSearch) return;
          }

          const isAllDone = blockTasksCount > 0 && blockDoneCount === blockTasksCount;

          if (block.type === 'study') {
            blocksHtml += `
              <div class="study-block-card ${isToday ? 'active-today-card' : ''}" id="card_${block.id}">
                <div class="block-header-line">
                  <div class="block-date-wrap">
                    <span class="date-text">${block.dateRange}</span>
                    ${isToday ? '<span class="today-chip">Today\'s Active Target</span>' : ''}
                  </div>
                  <div class="block-done-badge ${isAllDone ? 'all-complete' : ''}" id="badge_${block.id}">
                    ${blockDoneCount} / ${blockTasksCount} Tasks Done
                  </div>
                </div>

                <div class="subjects-editorial-grid">
                  ${renderSubjectEditorialCard(block, 'physics', block.subjects.physics)}
                  ${renderSubjectEditorialCard(block, 'maths', block.subjects.maths)}
                  ${renderSubjectEditorialCard(block, 'chemistry', block.subjects.chemistry)}
                </div>
              </div>
            `;
          } else if (block.type === 'mock' || block.type === 'review_and_mock') {
            blocksHtml += `
              <div class="mock-editorial-card ${isToday ? 'active-today-card' : ''}" id="card_${block.id}">
                <div class="mock-editorial-header">
                  <div class="title-group">
                    <h3>${block.title}</h3>
                    <p style="font-size: 0.85rem; color: var(--color-muted); margin-top: 2px;">${block.taskText}</p>
                  </div>
                  <span class="date-badge">${block.dateRange}</span>
                </div>

                <div class="mock-checklist-grid">
                  ${block.checklist.map(item => {
                    const taskId = `${block.id}_${item.id}`;
                    const isChecked = !!state.tasks[taskId];
                    return `
                      <div class="task-entry ${isChecked ? 'done' : ''}" id="task_row_${taskId}" onclick="App.toggleTask('${taskId}')">
                        <input type="checkbox" class="custom-checkbox" ${isChecked ? 'checked' : ''} onclick="event.stopPropagation(); App.toggleTask('${taskId}')">
                        <div class="task-text-group">
                          <span class="task-title">${item.label}</span>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>

                <div style="display: flex; gap: 10px; margin-top: 12px;">
                  <button class="btn-primary" onclick="App.quickLogMock('${block.title}')">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                    Log Score in Error Book
                  </button>
                </div>
              </div>
            `;
          }
        });
      }

      // Phase 4 Daily Grid
      if (phase.days && (!q || 'mock exam test shift revision pyq'.includes(q))) {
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
            <div class="p4-day-card ${isToday ? 'active-today-card' : ''}">
              <div class="p4-day-head">
                <span class="day-num">Day ${day.dayNum} · ${day.label}</span>
                <span class="block-done-badge ${dayDoneCount === 3 ? 'all-complete' : ''}">
                  ${dayDoneCount}/3 Done
                </span>
              </div>

              <div class="p4-target-paper">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                ${day.paper}
              </div>

              <div style="display: flex; flex-direction: column; gap: 6px;">
                ${renderP4Task(day.dayNum, 0, 'Morning (9:00 AM – 12:00 PM)', 'Full-length 3-hour shift paper sitting')}
                ${renderP4Task(day.dayNum, 1, 'Afternoon (2:00 PM – 5:00 PM)', 'Strict paper analysis & blunder classification')}
                ${renderP4Task(day.dayNum, 2, 'Evening (6:00 PM – 9:30 PM)', 'NCERT lines, physics formulas & error revision')}
              </div>
            </div>
          `;
        });

        if (phase4DaysHtml.trim() !== '') {
          blocksHtml += `
            <div class="phase4-editorial-grid">
              ${phase4DaysHtml}
            </div>
          `;
        }
      }

      if (blocksHtml.trim() !== '') {
        html += `
          <div class="phase-group">
            <div class="phase-editorial-head">
              <div>
                <span class="phase-num-tag">Phase ${phase.number}</span>
                <h2>${phase.title}</h2>
                <div class="phase-goal">${phase.goal}</div>
              </div>
              <div class="phase-date-label">${phase.dateRange}</div>
            </div>

            <div class="phase-blocks-list">
              ${blocksHtml}
            </div>
          </div>
        `;
      }
    });

    if (html.trim() === '') {
      container.innerHTML = `
        <div style="text-align: center; padding: 48px; background: var(--color-surface-card); border-radius: var(--rounded-lg); border: 1px solid var(--color-hairline);">
          <h3 style="font-size: 1.25rem; color: var(--color-ink);">No matching chapters found</h3>
          <p style="color: var(--color-muted); font-size: 0.85rem; margin-top: 4px;">Try clearing your search query or selecting "All Phases".</p>
        </div>
      `;
    } else {
      container.innerHTML = html;
    }
  }

  function renderSubjectEditorialCard(block, subKey, subData) {
    const subLabels = { physics: 'Physics', maths: 'Mathematics', chemistry: 'Chemistry' };
    const chapterKey = `${block.id}_${subKey}`;
    const pyqCount = state.pyqCounts[chapterKey] || 0;
    const conf = state.confidence[chapterKey] || '';

    // Icons
    let subIconSvg = '';
    if (subKey === 'physics') {
      subIconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="2"></circle><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path></svg>`;
    } else if (subKey === 'maths') {
      subIconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M9 7v13M15 7v13"></path></svg>`;
    } else {
      subIconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 2v7.31L4.62 19.86A2 2 0 0 0 6.38 23h11.24a2 2 0 0 0 1.76-3.14L14 9.31V2"></path><line x1="8.5" y1="2" x2="15.5" y2="2"></line><line x1="7" y1="16" x2="17" y2="16"></line></svg>`;
    }

    return `
      <div class="subject-item-card">
        <div class="subject-item-top">
          <span class="subject-badge-pill ${subKey}">
            ${subIconSvg}
            ${subLabels[subKey]}
          </span>

          <!-- Confidence dots -->
          <div class="confidence-selector" title="Confidence: Red (Revisit), Amber (Moderate), Green (Mastered)">
            <span class="conf-dot ${conf === 'red' ? 'active-red' : ''}" onclick="App.setConfidence('${chapterKey}', 'red')"></span>
            <span class="conf-dot ${conf === 'amber' ? 'active-amber' : ''}" onclick="App.setConfidence('${chapterKey}', 'amber')"></span>
            <span class="conf-dot ${conf === 'green' ? 'active-green' : ''}" onclick="App.setConfidence('${chapterKey}', 'green')"></span>
          </div>
        </div>

        <div class="subject-info">
          <div class="chap-title">${subData.chapter}</div>
          <div class="chap-notes">${subData.notes}</div>
          <div class="chap-roi">${subData.roi || 'Core Syllabus'}</div>
        </div>

        <!-- 3 Tasks -->
        <div class="chapter-tasks-list">
          ${JEE_DATA.rules.map(rule => {
            const taskId = `${block.id}_${subKey}_${rule.id}`;
            const isChecked = !!state.tasks[taskId];
            return `
              <div class="task-entry ${isChecked ? 'done' : ''}" id="task_row_${taskId}" onclick="App.toggleTask('${taskId}')">
                <input type="checkbox" class="custom-checkbox" ${isChecked ? 'checked' : ''} onclick="event.stopPropagation(); App.toggleTask('${taskId}')">
                <div class="task-text-group">
                  <span class="task-title">${rule.title}</span>
                  <span class="task-desc">${rule.spec}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- PYQ Count Selector -->
        <div class="pyq-counter-row">
          <span class="label">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
            PYQs Solved
          </span>
          <div class="pyq-controls">
            <button class="btn-mini-step" onclick="App.adjustPyq('${chapterKey}', -5)">-5</button>
            <button class="btn-mini-step" onclick="App.adjustPyq('${chapterKey}', -1)">-</button>
            <span class="pyq-count-val">${pyqCount} / 40</span>
            <button class="btn-mini-step" onclick="App.adjustPyq('${chapterKey}', 1)">+</button>
            <button class="btn-mini-step" onclick="App.adjustPyq('${chapterKey}', 5)">+5</button>
          </div>
        </div>

      </div>
    `;
  }

  function renderP4Task(dayNum, slotIdx, slotTitle, slotDesc) {
    const taskId = `p4_d${dayNum}_s${slotIdx}`;
    const isChecked = !!state.tasks[taskId];
    return `
      <div class="task-entry ${isChecked ? 'done' : ''}" id="task_row_${taskId}" onclick="App.toggleTask('${taskId}')">
        <input type="checkbox" class="custom-checkbox" ${isChecked ? 'checked' : ''} onclick="event.stopPropagation(); App.toggleTask('${taskId}')">
        <div class="task-text-group">
          <span class="task-title">${slotTitle}</span>
          <span class="task-desc">${slotDesc}</span>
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
          badgeEl.classList.toggle('all-complete', total > 0 && done === total);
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
      if (subTitle) subTitle.textContent = 'Outside Roadmap Schedule Window';
      if (content) content.innerHTML = '<p style="color: var(--color-muted);">Selected date is outside the Nov 15 – Jan 20 schedule window.</p>';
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
            <div style="margin-bottom: 16px;">
              <span style="font-family: var(--font-serif); font-size: 1.2rem; color: var(--color-ink);">Target Window: ${activeBlock.dateRange}</span>
            </div>
            <div class="subjects-editorial-grid">
              ${renderSubjectEditorialCard(activeBlock, 'physics', activeBlock.subjects.physics)}
              ${renderSubjectEditorialCard(activeBlock, 'maths', activeBlock.subjects.maths)}
              ${renderSubjectEditorialCard(activeBlock, 'chemistry', activeBlock.subjects.chemistry)}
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
            <div class="mock-editorial-card">
              <h3>${activeBlock.title}</h3>
              <p style="font-size: 0.85rem; color: var(--color-muted); margin: 6px 0 16px 0;">${activeBlock.taskText}</p>
              <div class="mock-checklist-grid">
                ${activeBlock.checklist.map(item => {
                  const taskId = `${activeBlock.id}_${item.id}`;
                  const isChecked = !!state.tasks[taskId];
                  return `
                    <div class="task-entry ${isChecked ? 'done' : ''}" id="task_row_${taskId}" onclick="App.toggleTask('${taskId}')">
                      <input type="checkbox" class="custom-checkbox" ${isChecked ? 'checked' : ''} onclick="event.stopPropagation(); App.toggleTask('${taskId}')">
                      <div class="task-text-group">
                        <span class="task-title">${item.label}</span>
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
          <div class="study-block-card">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 16px; border-bottom: 1px solid var(--color-hairline); padding-bottom: 8px;">
              <h3>Phase 4 Day ${p4Day.dayNum}: ${p4Day.paper}</h3>
              <span class="badge-coral">Strict: No New Chapters</span>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${renderP4Task(p4Day.dayNum, 0, 'Morning (9:00 AM – 12:00 PM)', 'Full-length 3-hour shift paper simulation')}
              ${renderP4Task(p4Day.dayNum, 1, 'Afternoon (2:00 PM – 5:00 PM)', 'Strict paper analysis & blunder classification')}
              ${renderP4Task(p4Day.dayNum, 2, 'Evening (6:00 PM – 9:30 PM)', 'NCERT line-read, physics formulas & error revision')}
            </div>
          </div>
        `;
      }
    }

    const noteField = document.getElementById('todayNotesInput');
    if (noteField) {
      noteField.value = state.notes[state.simulatedDate] || '';
    }
  }

  function addStudyHours(amount) {
    const current = state.studyHours[state.simulatedDate] || 0;
    state.studyHours[state.simulatedDate] = current + amount;
    saveState();
    updateDateDisplay();
    showToast(`Logged ${amount} hr(s) study time`);
  }

  function resetTodayHours() {
    state.studyHours[state.simulatedDate] = 0;
    saveState();
    updateDateDisplay();
    showToast('Reset today\'s study hours');
  }

  function saveTodayNotes() {
    const noteField = document.getElementById('todayNotesInput');
    if (noteField) {
      state.notes[state.simulatedDate] = noteField.value;
      saveState();
      showToast('Daily notes saved');
    }
  }

  // Backlog Sweeper Implementation
  function renderBacklogsView() {
    const container = document.getElementById('backlogListContainer');
    const badge = document.getElementById('backlogPendingCountBadge');
    if (!container) return;

    let incompleteChapters = [];

    // Scan Phases 1, 2, 3
    for (const phase of JEE_DATA.phases.slice(0, 3)) {
      for (const block of phase.blocks) {
        if (block.type === 'study') {
          for (const sub of ['physics', 'maths', 'chemistry']) {
            const chap = block.subjects[sub];
            const tasksPending = JEE_DATA.rules.filter(r => !state.tasks[`${block.id}_${sub}_${r.id}`]);
            if (tasksPending.length > 0) {
              incompleteChapters.push({
                phase: phase.number,
                blockId: block.id,
                dateRange: block.dateRange,
                subject: sub,
                chapter: chap.chapter,
                notes: chap.notes,
                pendingTasks: tasksPending
              });
            }
          }
        }
      }
    }

    if (badge) badge.textContent = `${incompleteChapters.length} Incomplete Chapters`;

    if (incompleteChapters.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 32px; background: var(--color-canvas); border-radius: var(--rounded-md); border: 1px solid var(--color-hairline);">
          <h3 style="color: var(--color-success); font-size: 1.25rem;">All Chapters Completely Cleared!</h3>
          <p style="color: var(--color-muted); font-size: 0.85rem; margin-top: 4px;">Zero backlogs across Phase 1, 2, and 3. You are fully primed for Phase 4 mock lock-in.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = incompleteChapters.map(item => `
      <div class="study-block-card" style="padding: 16px; margin-bottom: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 8px;">
          <div>
            <span style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.5px; color: var(--color-primary); font-weight: 600;">Phase ${item.phase} · ${item.dateRange}</span>
            <h4 style="font-size: 1.15rem; color: var(--color-ink);">${item.chapter} <span style="font-size: 0.8rem; font-weight: normal; color: var(--color-muted);">(${item.subject})</span></h4>
          </div>
          <span class="rule-spec-tag">${item.pendingTasks.length} Pending</span>
        </div>

        <div style="display: flex; flex-direction: column; gap: 4px;">
          ${item.pendingTasks.map(r => {
            const taskId = `${item.blockId}_${item.subject}_${r.id}`;
            return `
              <div class="task-entry" onclick="App.toggleTask('${taskId}'); App.renderBacklogsView();">
                <input type="checkbox" class="custom-checkbox" onclick="event.stopPropagation(); App.toggleTask('${taskId}'); App.renderBacklogsView();">
                <span class="task-title">${r.title} — ${r.spec}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `).join('');
  }

  // Error Book & Mocks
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
    showToast(`Logged Mock Score: ${total}/300`);
  }

  function deleteMockEntry(id) {
    if (confirm('Delete this mock test record?')) {
      state.mocks = state.mocks.filter(m => m.id !== id);
      saveState();
      renderErrorBook();
      showToast('Mock record removed');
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
    showToast('Question added to Error Book');
  }

  function deleteErrorLog(id) {
    if (confirm('Remove question from Error Book?')) {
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
        mockTbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--color-muted); padding: 24px;">No mock tests logged yet. Log your first shift test above!</td></tr>`;
      } else {
        mockTbody.innerHTML = state.mocks.map(m => `
          <tr>
            <td>${m.date}</td>
            <td style="font-weight: 600; color: var(--color-ink);">${m.name}</td>
            <td>${m.phy}</td>
            <td>${m.chem}</td>
            <td>${m.math}</td>
            <td style="font-family: var(--font-serif); font-size: 1.1rem; color: var(--color-primary);">${m.total} / 300</td>
            <td><span class="badge-blunder">${m.blunders} Blunders</span></td>
            <td><span class="badge-concept">${m.unsolved} Gaps</span></td>
            <td>
              <button class="btn-secondary" style="padding: 4px 8px; height: 28px; font-size: 0.75rem;" onclick="App.deleteMockEntry('${m.id}')">Delete</button>
            </td>
          </tr>
        `).join('');
      }
    }

    // Render Errors
    const errTbody = document.getElementById('errorLogBody');
    if (errTbody) {
      if (state.errors.length === 0) {
        errTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--color-muted); padding: 24px;">Error Book is empty. Log question mistakes from daily PYQs and Mocks!</td></tr>`;
      } else {
        errTbody.innerHTML = state.errors.map(e => {
          let badgeClass = 'badge-blunder';
          let badgeLabel = 'Silly Blunder';
          if (e.type === 'Concept') { badgeClass = 'badge-concept'; badgeLabel = 'Concept Gap'; }
          if (e.type === 'Formula') { badgeClass = 'badge-formula'; badgeLabel = 'Formula Missed'; }

          return `
            <tr>
              <td><strong>${e.subject}</strong></td>
              <td>${e.chapter}</td>
              <td><span class="${badgeClass}">${badgeLabel}</span></td>
              <td style="max-width: 300px; color: var(--color-body);">${e.question}</td>
              <td style="max-width: 300px; color: var(--color-primary); font-weight: 500;">${e.remedy}</td>
              <td>
                <button class="btn-secondary" style="padding: 4px 8px; height: 28px; font-size: 0.75rem;" onclick="App.deleteErrorLog('${e.id}')">Delete</button>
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
    showToast('Backup JSON downloaded');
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
    if (confirm('Are you sure you want to reset all checklist tasks, PYQ counters, and mock records?')) {
      if (confirm('Second confirmation: Really clear all study records?')) {
        state.tasks = {};
        state.pyqCounts = {};
        state.confidence = {};
        state.mocks = [];
        state.errors = [];
        state.notes = {};
        state.studyHours = {};
        saveState();
        renderAll();
        showToast('All records cleared');
      }
    }
  }

  function renderAll() {
    renderRoadmap(getCurrentFilter());
    renderTodayView();
    renderErrorBook();
    renderBacklogsView();
    updateMetrics();
  }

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

  window.App = {
    toggleTask,
    adjustPyq,
    setConfidence,
    addStudyHours,
    resetTodayHours,
    saveTodayNotes,
    saveMockEntry,
    deleteMockEntry,
    quickLogMock,
    saveErrorLog,
    deleteErrorLog,
    renderBacklogsView,
    exportData,
    importData,
    resetProgress
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
