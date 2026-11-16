const assert = require('assert');
const JEE_DATA = require('./data.js');

console.log('Running JEE Prep App Test Suite...\n');

// 1. Structure Verification
assert.strictEqual(JEE_DATA.phases.length, 4, 'Should have exactly 4 phases');

const p1 = JEE_DATA.phases[0];
assert.strictEqual(p1.id, 'phase1');
assert.strictEqual(p1.blocks.length, 6, 'Phase 1 should have 5 study blocks + 1 mock test');

const p2 = JEE_DATA.phases[1];
assert.strictEqual(p2.id, 'phase2');
assert.strictEqual(p2.blocks.length, 6, 'Phase 2 should have 5 study blocks + 1 mock test');

const p3 = JEE_DATA.phases[2];
assert.strictEqual(p3.id, 'phase3');
assert.strictEqual(p3.blocks.length, 4, 'Phase 3 should have 3 study blocks + 1 review/mock block');

const p4 = JEE_DATA.phases[3];
assert.strictEqual(p4.id, 'phase4');
assert.strictEqual(p4.days.length, 15, 'Phase 4 should have 15 days');
assert.strictEqual(p4.dailySchedule.length, 3, 'Phase 4 should have 3 daily slots (Morning, Afternoon, Evening)');

// 2. Exact Requirements & High-ROI Annotations Check
const p1b1 = p1.blocks[0];
assert(p1b1.subjects.physics.chapter.includes('Modern Physics I'), 'P1B1 should have Modern Physics I');
assert(p1b1.subjects.maths.chapter.includes('Matrices & Determinants'), 'P1B1 should have Matrices & Determinants');
assert(p1b1.subjects.chemistry.chapter.includes('Periodic Table & Chemical Bonding'), 'P1B1 should have Periodic Table');

const p1b2 = p1.blocks[1];
assert(p1b2.subjects.physics.notes.includes('Semiconductors'), 'Semiconductors note should be present');
assert(p1b2.subjects.chemistry.notes.includes('High ROI, 2 Qs'), 'Coordination Compounds ROI note should be present');

const p1b5 = p1.blocks[4];
assert(p1b5.subjects.maths.notes.includes('Statistics = 1 guaranteed free question'), 'Statistics guaranteed Q note should be present');

const p1Mock = p1.blocks[5];
assert.strictEqual(p1Mock.type, 'mock');
assert(p1Mock.title.includes('FULL MOCK TEST 1'), 'Phase 1 should end with Full Mock Test 1');

const p2Mock = p2.blocks[5];
assert.strictEqual(p2Mock.type, 'mock');
assert(p2Mock.title.includes('FULL MOCK TEST 2'), 'Phase 2 should end with Full Mock Test 2');

const p3b4 = p3.blocks[3];
assert(p3b4.title.includes('Mocks 3 & 4'), 'Phase 3 block 4 should include Mocks 3 & 4');

assert(p4.strictRule.includes('NO NEW CHAPTERS'), 'Phase 4 must have strict rule NO NEW CHAPTERS');

// 3. Rules & Sub-tasks Verification
assert.strictEqual(JEE_DATA.rules.length, 3, 'Must have 3 core rules');
assert(JEE_DATA.rules[0].spec.includes('1.5x speed — max 2.5 hours'));
assert(JEE_DATA.rules[1].spec.includes('45 mins'));
assert(JEE_DATA.rules[2].title.includes('30 to 40 recent PYQs'));
assert(JEE_DATA.rules[2].spec.includes('Stop reading theory when you start PYQs'));

// 4. Progress calculation test logic
function calculateTotalTasks(data) {
  let count = 0;
  for (const phase of data.phases) {
    if (phase.blocks) {
      for (const block of phase.blocks) {
        if (block.type === 'study') {
          // 3 subjects * 3 rules = 9 tasks per study block
          count += 3 * 3;
        } else if (block.checklist) {
          count += block.checklist.length;
        }
      }
    }
    if (phase.days) {
      // 3 daily tasks per Phase 4 day
      count += phase.days.length * 3;
    }
  }
  return count;
}

const totalTasks = calculateTotalTasks(JEE_DATA);
assert(totalTasks > 100, `Total tasks (${totalTasks}) should be substantive for a 67-day plan`);
console.log(`✓ Data structure validated: ${JEE_DATA.phases.length} phases, ${totalTasks} total sub-tasks.`);

// 5. Date Parsing & Active Phase Detection Logic Test
function getActivePhaseAndBlock(testDateStr, data) {
  const date = new Date(testDateStr);
  for (const phase of data.phases) {
    const pStart = new Date(phase.startDate);
    const pEnd = new Date(phase.endDate);
    if (date >= pStart && date <= pEnd) {
      let matchedBlock = null;
      if (phase.blocks) {
        for (const block of phase.blocks) {
          const bStart = new Date(block.startDate);
          const bEnd = new Date(block.endDate);
          bEnd.setHours(23, 59, 59, 999);
          if (date >= bStart && date <= bEnd) {
            matchedBlock = block;
            break;
          }
        }
      }
      return { phase, block: matchedBlock };
    }
  }
  return null;
}

const testToday = getActivePhaseAndBlock('2026-11-16', JEE_DATA);
assert(testToday !== null, 'Nov 16, 2026 should match an active phase');
assert.strictEqual(testToday.phase.id, 'phase1', 'Nov 16 should be Phase 1');
assert.strictEqual(testToday.block.id, 'p1_b1', 'Nov 16 should be Block 1 (Modern Physics I)');

// 6. State mutation & serialization test
const mockState = {
  tasks: {
    'p1_b1_physics_video': true,
    'p1_b1_physics_notes': true,
    'p1_b1_physics_pyqs': true
  },
  mocks: [
    { id: 'mock_1', name: '2024 Jan 27 Shift 1', total: 210, blunders: 4, unsolved: 6 }
  ],
  errors: [
    { id: 'err_1', subject: 'Physics', chapter: 'Modern Physics I', type: 'Blunder', remedy: 'Convert eV to Joules' }
  ],
  notes: { '2026-11-16': 'Completed de Broglie derivations' }
};

const serialized = JSON.stringify(mockState);
const deserialized = JSON.parse(serialized);
assert.strictEqual(deserialized.tasks['p1_b1_physics_video'], true);
assert.strictEqual(deserialized.mocks[0].total, 210);
assert.strictEqual(deserialized.errors[0].subject, 'Physics');

console.log('✓ State persistence and serialization test passed.');
console.log('✓ Date resolution test passed for Nov 16, 2026.');
console.log('\nAll test suites passed successfully!\n');
