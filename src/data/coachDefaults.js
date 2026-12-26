// Single Source of Truth for the 45-Day GATE 2027 CS Triage Plan,
// Daily Hour-by-Hour Execution Template, Baseline Audit, and PYQ Sprint Tracking.

export const TRIAGE_TIERS = [
  {
    tier: 'Tier 1',
    label: 'Must Lock (Core ROI)',
    targetMarks: '35–48',
    subjects: [
      { id: 'ga', name: 'General Aptitude', weight: '15 fixed', focus: 'Daily 30–45m PYQ lock; zero MCQ blind guesses' },
      { id: 'dbms', name: 'Databases (DBMS)', weight: '6–10', focus: 'Normalization, SQL, Transactions/2PL, B+ Trees' },
      { id: 'ds', name: 'C & Data Structures', weight: '9–15', focus: 'Pointers, static scope, recursion, Trees/BST/Heaps, Hashing' },
      { id: 'algo', name: 'Algorithms', weight: '6–12', focus: 'Asymptotics, Master Theorem, Sorting, MST, Shortest Paths, DFS' },
      { id: 'dl', name: 'Digital Logic', weight: '4–6', focus: 'K-maps, combinational/sequential, IEEE-754' }
    ]
  },
  {
    tier: 'Tier 2',
    label: 'Pick 3–4 High-Yield',
    targetMarks: '15–22',
    subjects: [
      { id: 'os', name: 'Operating Systems', weight: '8–12', focus: 'Scheduling, semaphores, deadlocks, paging, virtual memory' },
      { id: 'coa', name: 'COA', weight: '7–10', focus: 'Cache EAT/mapping, pipelining/hazards, addressing modes' },
      { id: 'cd', name: 'Compiler Design', weight: '4–6', focus: 'First/Follow, LL(1)/LR parsing, SDT, 3AC' },
      { id: 'toc', name: 'Core TOC', weight: '7–10', focus: 'DFA/NFA, closure properties, Undecidability' },
      { id: 'em', name: 'Engg. & Discrete Math', weight: '13–18', focus: 'Linear Algebra, Probability, FOL/Logic, Sets/Posets, Graphs' }
    ]
  },
  {
    tier: 'Tier 3',
    label: 'Selective Only',
    targetMarks: '3–6',
    subjects: [
      { id: 'cn', name: 'Computer Networks', weight: '8–12', focus: 'Only IPv4 subnetting & sliding window numericals after Tiers 1–2' }
    ]
  }
];

export const TRIAGE_PHASES = [
  { id: 'p1', range: 'Dec 24 – Dec 26', title: 'DBMS Sprint + Subject Tests', subjects: ['dbms', 'ga'], notes: '15 yrs PYQs + 1–2 topic tests (digital notes)' },
  { id: 'p2', range: 'Dec 27 – Dec 30', title: 'C & Data Structures', subjects: ['ds', 'ga'], notes: 'C digital + sorted DS A4 sheets' },
  { id: 'p3', range: 'Dec 31 – Jan 3', title: 'Algorithms', subjects: ['algo', 'ga'], notes: 'A4 / short notes PYQ sprint' },
  { id: 'p4', range: 'Jan 4 – Jan 6', title: 'Digital Logic', subjects: ['dl', 'ga'], notes: 'Full PYQ sprint + GOAPS city check (Jan 4)' },
  { id: 'p5', range: 'Jan 7 – Jan 10', title: 'Compiler Design + Core TOC', subjects: ['cd', 'toc', 'ga'], notes: 'CD digital + core TOC closures/undecidability' },
  { id: 'p6', range: 'Jan 11 – Jan 14', title: 'Operating Systems', subjects: ['os', 'ga'], notes: 'A4 / short notes + sync/paging' },
  { id: 'p7', range: 'Jan 15 – Jan 18', title: 'COA', subjects: ['coa', 'ga'], notes: 'Cache EAT + pipelining numericals' },
  { id: 'p8', range: 'Jan 19 – Jan 24', title: 'High-Yield Math + Selective CN', subjects: ['em', 'dm', 'cn', 'ga'], notes: 'Linear Algebra, Prob, Logic, IPv4/Sliding Window' },
  { id: 'p9', range: 'Jan 25 – Feb 4', title: '5–6 Full 3h Mocks + Mistake Log', subjects: ['ga'], notes: '2021–2026 GATE papers + test series; zero blind guesses' },
  { id: 'p10', range: 'Feb 5', title: 'Formula Log Light Skim & Rest', subjects: [], notes: 'Mistake & Formula Log skim only; sleep early for Feb 6–7' }
];

export const GUARDRAILS = [
  '30% Skim / 70% PYQs — never watch 9–10h passive marathons',
  '3-Minute Walk-Away Rule — skip and flag after 3m on any tough numerical',
  'Zero Blind MCQ Guesses — click only if 2+ options are eliminated',
  'Structured Rough Notes — sort weak-topic sheets without passive re-copying',
  'Fixed Break Windows & 11:30 PM Hard Screen Cutoff'
];

export const DEC24_ROUTINE_BLOCKS = [
  {
    id: 'blk_0730',
    start: '07:30',
    end: '08:30',
    title: 'Morning Warmup & DBMS Normalization PYQs (Round 1)',
    category: 'pyq',
    subjectId: 'dbms',
    sourceRef: 'Normalization · PYQ Set 1 (9 Assigned Qs)',
    details: 'Solve assigned candidate key, BCNF, and canonical cover PYQs within 3m/Q in Assigned Exam.',
    assignedBankIds: [
      'gfg_dbms_ch36_q3', 'gfg_dbms_ch36_q5', 'gfg_dbms_ch36_q6',
      'gfg_dbms_ch36_q9', 'gfg_dbms_ch36_q11', 'gfg_dbms_ch36_q14',
      'gfg_dbms_ch36_q16', 'gfg_dbms_ch36_q19', 'gfg_dbms_ch36_q27'
    ],
    status: 'pending',
    carryOver: false
  },
  {
    id: 'blk_0830',
    start: '08:30',
    end: '09:30',
    title: 'DBMS Round 2: Transactions & Concurrency',
    category: 'pyq',
    subjectId: 'dbms',
    sourceRef: 'Transactions & Concurrency · PYQ Set 2',
    details: '15m skim (Conflict/View/State serializability, Strict 2PL, Thomas Write, Undo/Redo) + solve 9 assigned PYQs.',
    assignedBankIds: [
      'gfg_dbms_ch41_q2', 'gfg_dbms_ch41_q4', 'gfg_dbms_ch41_q5',
      'gfg_dbms_ch41_q7', 'gfg_dbms_ch41_q10', 'gfg_dbms_ch41_q12',
      'gfg_dbms_ch41_q15', 'gfg_dbms_ch41_q23', 'gfg_dbms_ch41_q27'
    ],
    status: 'pending',
    carryOver: false
  },
  {
    id: 'blk_0930',
    start: '09:30',
    end: '10:30',
    title: 'DBMS: File Organization & B / B+ Trees',
    category: 'pyq',
    subjectId: 'dbms',
    sourceRef: 'Indexing & B+ Trees · PYQ Set 3',
    details: '20m order-p & block-size formula skim + 10 Indexing PYQs; log misses in Mistake Vault.',
    assignedBankIds: [
      'gfg_dbms_ch40_q1', 'gfg_dbms_ch40_q2', 'gfg_dbms_ch40_q3', 'gfg_dbms_ch40_q4',
      'gfg_dbms_ch40_q5', 'gfg_dbms_ch40_q6', 'gfg_dbms_ch40_q7', 'gfg_dbms_ch40_q8',
      'gfg_dbms_ch40_q9', 'gfg_dbms_ch40_q10'
    ],
    status: 'pending',
    carryOver: false
  },
  {
    id: 'blk_1030',
    start: '10:30',
    end: '11:30',
    title: 'General Aptitude Daily Lock (Tier-1 Core)',
    category: 'pyq',
    subjectId: 'ga',
    sourceRef: 'Quant & Analytical PYQs',
    details: '10m formula sheet skim + 10 Analytical & Quant PYQs. Enforce zero blind MCQ guesses.',
    assignedBankIds: [
      'gfg_ga_ch60_q1', 'gfg_ga_ch60_q2', 'gfg_ga_ch60_q3', 'gfg_ga_ch60_q4', 'gfg_ga_ch60_q5',
      'gfg_ga_ch61_q1', 'gfg_ga_ch61_q2', 'gfg_ga_ch61_q3', 'gfg_ga_ch61_q4', 'gfg_ga_ch61_q5'
    ],
    status: 'pending',
    carryOver: false
  },
  {
    id: 'blk_1130',
    start: '11:30',
    end: '12:30',
    title: 'DBMS: Relational Algebra & TRC',
    category: 'pyq',
    subjectId: 'dbms',
    sourceRef: 'Relational Algebra & TRC · PYQ Set 4',
    details: '20m skim (division, outer joins, TRC quantifier safety) + 10 Relational Algebra PYQs.',
    assignedBankIds: [
      'gfg_dbms_ch38_q1', 'gfg_dbms_ch38_q2', 'gfg_dbms_ch38_q3', 'gfg_dbms_ch38_q4',
      'gfg_dbms_ch38_q5', 'gfg_dbms_ch38_q6', 'gfg_dbms_ch38_q7', 'gfg_dbms_ch38_q8',
      'gfg_dbms_ch38_q9', 'gfg_dbms_ch38_q10'
    ],
    status: 'pending',
    carryOver: false
  },
  {
    id: 'blk_1230',
    start: '12:30',
    end: '14:00',
    title: 'Lunch & Midday Off-Screen Reset',
    category: 'break',
    subjectId: null,
    sourceRef: 'Recovery Window',
    details: 'Eat properly, walk, keep eyes off screens.',
    status: 'pending',
    carryOver: false
  },
  {
    id: 'blk_1400',
    start: '14:00',
    end: '15:30',
    title: 'DBMS: Structured Query Language (SQL)',
    category: 'pyq',
    subjectId: 'dbms',
    sourceRef: 'SQL Queries & Subqueries · PYQ Set 5',
    details: '25m skim (GROUP BY/HAVING, NULL 3-valued logic, EXISTS/ALL/ANY) + 10 SQL PYQs.',
    assignedBankIds: [
      'gfg_dbms_ch39_q1', 'gfg_dbms_ch39_q2', 'gfg_dbms_ch39_q3', 'gfg_dbms_ch39_q4',
      'gfg_dbms_ch39_q5', 'gfg_dbms_ch39_q6', 'gfg_dbms_ch39_q7', 'gfg_dbms_ch39_q8',
      'gfg_dbms_ch39_q9', 'gfg_dbms_ch39_q10'
    ],
    status: 'pending',
    carryOver: false
  },
  {
    id: 'blk_1530',
    start: '15:30',
    end: '16:15',
    title: 'DBMS: ER Model & Relational Mapping',
    category: 'pyq',
    subjectId: 'dbms',
    sourceRef: 'ER Model · PYQ Set 6',
    details: '8 ER reduction PYQs + review constant selection & participation cardinality rules.',
    assignedBankIds: [
      'gfg_dbms_ch37_q1', 'gfg_dbms_ch37_q2', 'gfg_dbms_ch37_q3', 'gfg_dbms_ch37_q4',
      'gfg_dbms_ch37_q5', 'gfg_dbms_ch37_q6', 'gfg_dbms_ch37_q7', 'gfg_dbms_ch37_q8'
    ],
    status: 'pending',
    carryOver: false
  },
  {
    id: 'blk_1615',
    start: '16:15',
    end: '17:00',
    title: 'Mistake Vault Compression & Targeted Review',
    category: 'review',
    subjectId: 'dbms',
    sourceRef: 'Mistake Vault Re-Solve Queue',
    details: 'Compress misses into concise 2-line rules and resolve flagged questions in Mistake Vault.',
    status: 'pending',
    carryOver: false
  },
  {
    id: 'blk_1700',
    start: '17:00',
    end: '17:45',
    title: 'Physical Notes Organization Sprint',
    category: 'physical',
    subjectId: null,
    sourceRef: 'Core Subject Notes Stack (Algo, DS, OS, COA, DL, TOC)',
    details: 'Sort loose physical study sheets strictly into 6 subject piles. Hard stop at 17:45.',
    status: 'pending',
    carryOver: true
  },
  {
    id: 'blk_1745',
    start: '17:45',
    end: '19:30',
    title: 'Evening Walk/Exercise + Dinner',
    category: 'health',
    subjectId: null,
    sourceRef: 'Physical Recovery Block',
    details: 'Exercise and complete dinner away from screens.',
    status: 'pending',
    carryOver: false
  },
  {
    id: 'blk_1930',
    start: '19:30',
    end: '20:30',
    title: 'Timed DBMS Mini-Test + Instant Audit',
    category: 'test',
    subjectId: 'dbms',
    sourceRef: 'Topic Mock Sprint',
    details: '40m timed sprint with 3-min walk-away rule & zero blind guesses + 20m error audit.',
    status: 'pending',
    carryOver: false
  },
  {
    id: 'blk_2030',
    start: '20:30',
    end: '21:15',
    title: 'Personal Break & Recharge Window',
    category: 'boundary',
    subjectId: null,
    sourceRef: '30–45 min fixed post-dinner break',
    details: 'Intentional off-study break with firm sign-off at 21:15 to protect sleep schedule.',
    status: 'pending',
    carryOver: false
  },
  {
    id: 'blk_2115',
    start: '21:15',
    end: '22:30',
    title: 'Second GA Sprint + Formula Log Recall',
    category: 'review',
    subjectId: 'ga',
    sourceRef: '10 Verbal/Spatial GA PYQs + Mistake Vault',
    details: '30m Verbal/Spatial PYQs + 30m active recall of Mistake Vault rules + 15m Dec 25 prep.',
    status: 'pending',
    carryOver: false
  },
  {
    id: 'blk_2230',
    start: '22:30',
    end: '23:30',
    title: 'Wind-Down Buffer & Hard Screen Cutoff (23:30)',
    category: 'boundary',
    subjectId: null,
    sourceRef: 'Pack bag for 7:30 AM library start',
    details: 'All screens & phone off strictly by 23:30 for full sleep.',
    status: 'pending',
    carryOver: false
  }
];

export const INITIAL_PYQ_SPRINTS = [
  // Round 1: Normalization starter template (all pending for fresh repo installs)
  { id: 'dbms_norm_q3', bankQuestionId: 'gfg_dbms_ch36_q3', routineBlockId: 'blk_0730', subjectId: 'dbms', chapter: 'Normalization', round: 'Round 1', qNum: 3, bookPage: 365, pdfPage: 369, qType: 'NAT', topicTag: 'Superkeys from 2 CKs {A,B},{A,C}', officialAnswer: '6', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_norm_q5', bankQuestionId: 'gfg_dbms_ch36_q5', routineBlockId: 'blk_0730', subjectId: 'dbms', chapter: 'Normalization', round: 'Round 1', qNum: 5, bookPage: 365, pdfPage: 369, qType: 'MSQ', topicTag: '3NF check on R1 & R2', officialAnswer: 'c, d', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_norm_q6', bankQuestionId: 'gfg_dbms_ch36_q6', routineBlockId: 'blk_0730', subjectId: 'dbms', chapter: 'Normalization', round: 'Round 1', qNum: 6, bookPage: 365, pdfPage: 369, qType: 'MSQ', topicTag: 'team(name,city,owner) BCNF/lossless', officialAnswer: 'b, c', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_norm_q9', bankQuestionId: 'gfg_dbms_ch36_q9', routineBlockId: 'blk_0730', subjectId: 'dbms', chapter: 'Normalization', round: 'Round 1', qNum: 9, bookPage: 366, pdfPage: 370, qType: 'NAT', topicTag: 'Useful FDs on 4 attributes', officialAnswer: '50', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_norm_q11', bankQuestionId: 'gfg_dbms_ch36_q11', routineBlockId: 'blk_0730', subjectId: 'dbms', chapter: 'Normalization', round: 'Round 1', qNum: 11, bookPage: 366, pdfPage: 370, qType: 'NAT', topicTag: 'Superkeys of R(A,B,C,D,E)', officialAnswer: '8', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_norm_q14', bankQuestionId: 'gfg_dbms_ch36_q14', routineBlockId: 'blk_0730', subjectId: 'dbms', chapter: 'Normalization', round: 'Round 1', qNum: 14, bookPage: 366, pdfPage: 370, qType: 'MCQ', topicTag: 'Lossless vs lossy D1 & D2', officialAnswer: 'c', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_norm_q16', bankQuestionId: 'gfg_dbms_ch36_q16', routineBlockId: 'blk_0730', subjectId: 'dbms', chapter: 'Normalization', round: 'Round 1', qNum: 16, bookPage: 367, pdfPage: 371, qType: 'MCQ', topicTag: 'X=(PQRS) -> Y(PR), Z(QRS)', officialAnswer: 'b', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_norm_q19', bankQuestionId: 'gfg_dbms_ch36_q19', routineBlockId: 'blk_0730', subjectId: 'dbms', chapter: 'Normalization', round: 'Round 1', qNum: 19, bookPage: 367, pdfPage: 371, qType: 'MCQ', topicTag: 'Irreducible minimal cover', officialAnswer: 'a', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_norm_q27', bankQuestionId: 'gfg_dbms_ch36_q27', routineBlockId: 'blk_0730', subjectId: 'dbms', chapter: 'Normalization', round: 'Round 1', qNum: 27, bookPage: 369, pdfPage: 373, qType: 'MCQ', topicTag: 'Candidate keys of R(ABCDEFGH)', officialAnswer: 'b', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },

  // Round 2: Transactions & Concurrency
  { id: 'dbms_tx_q2', bankQuestionId: 'gfg_dbms_ch41_q2', routineBlockId: 'blk_0830', subjectId: 'dbms', chapter: 'Transactions & Concurrency', round: 'Round 2', qNum: 2, bookPage: 429, pdfPage: 433, qType: 'MSQ', topicTag: 'Conflict-serializable schedules T1, T2', officialAnswer: 'b', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_tx_q4', bankQuestionId: 'gfg_dbms_ch41_q4', routineBlockId: 'blk_0830', subjectId: 'dbms', chapter: 'Transactions & Concurrency', round: 'Round 2', qNum: 4, bookPage: 429, pdfPage: 433, qType: 'MCQ', topicTag: 'Cascading rollback on ABORT(T1)', officialAnswer: 'c', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_tx_q5', bankQuestionId: 'gfg_dbms_ch41_q5', routineBlockId: 'blk_0830', subjectId: 'dbms', chapter: 'Transactions & Concurrency', round: 'Round 2', qNum: 5, bookPage: 429, pdfPage: 433, qType: 'MSQ', topicTag: '2PL properties & deadlock', officialAnswer: 'a, c, d', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_tx_q7', bankQuestionId: 'gfg_dbms_ch41_q7', routineBlockId: 'blk_0830', subjectId: 'dbms', chapter: 'Transactions & Concurrency', round: 'Round 2', qNum: 7, bookPage: 430, pdfPage: 434, qType: 'MSQ', topicTag: 'Serial schedules conflict-equiv to S', officialAnswer: 'b, c, d', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_tx_q10', bankQuestionId: 'gfg_dbms_ch41_q10', routineBlockId: 'blk_0830', subjectId: 'dbms', chapter: 'Transactions & Concurrency', round: 'Round 2', qNum: 10, bookPage: 430, pdfPage: 434, qType: 'MCQ', topicTag: 'Conflict serializable + recoverable P, Q', officialAnswer: 'd', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_tx_q12', bankQuestionId: 'gfg_dbms_ch41_q12', routineBlockId: 'blk_0830', subjectId: 'dbms', chapter: 'Transactions & Concurrency', round: 'Round 2', qNum: 12, bookPage: 430, pdfPage: 434, qType: 'MCQ', topicTag: 'Strict 2PL + Thomas Write Rule', officialAnswer: 'a', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_tx_q15', bankQuestionId: 'gfg_dbms_ch41_q15', routineBlockId: 'blk_0830', subjectId: 'dbms', chapter: 'Transactions & Concurrency', round: 'Round 2', qNum: 15, bookPage: 431, pdfPage: 435, qType: 'NAT', topicTag: 'Count conflict-serializable schedules', officialAnswer: '54', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_tx_q23', bankQuestionId: 'gfg_dbms_ch41_q23', routineBlockId: 'blk_0830', subjectId: 'dbms', chapter: 'Transactions & Concurrency', round: 'Round 2', qNum: 23, bookPage: 433, pdfPage: 437, qType: 'MCQ', topicTag: 'Checkpointing Undo & Redo lists', officialAnswer: 'a', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null },
  { id: 'dbms_tx_q27', bankQuestionId: 'gfg_dbms_ch41_q27', routineBlockId: 'blk_0830', subjectId: 'dbms', chapter: 'Transactions & Concurrency', round: 'Round 2', qNum: 27, bookPage: 433, pdfPage: 437, qType: 'MCQ', topicTag: 'Interleaving T1,T2 (state vs conflict)', officialAnswer: 'b', userAnswer: '', confidence: 'confident', status: 'pending', coachFeedback: '', updatedAt: null }
];

export const AIMT1_SEED_TEST = {
  id: 'sample_baseline_mock',
  name: 'Sample Baseline Mock (GATE CS)',
  platform: 'Mock Series',
  type: 'full',
  date: '2026-12-23',
  totalMarks: 100,
  marksObtained: 28.5,
  negativeMarks: 2.33,
  rank: 1450,
  totalCandidates: 5000,
  percentile: 71,
  timeMinutes: 165,
  attempted: 32,
  correct: 21,
  incorrect: 7,
  unattempted: 33,
  oneMarkAttempted: 16,
  oneMarkCorrect: 12,
  twoMarkAttempted: 16,
  twoMarkCorrect: 9,
  keyTakeaways:
    'Log full mocks here to track net marks vs negative marking impact, 1-mark vs 2-mark accuracy, and time sinks.'
};

export const AIMT1_SEED_MISTAKES = [
  {
    id: 'sample_err_neg_discipline',
    subjectId: 'ga',
    topicName: 'Negative-Marking Discipline',
    questionSnippet: 'Avoid blind guesses on uncertain MCQs; verify overlap or eliminate 2+ options first.',
    category: 'time',
    remedy: 'Skip uncertain MCQs on Pass-1; revisit only after completing straightforward 1-markers & NATs.',
    date: '2026-12-23',
    resolved: false
  },
  {
    id: 'sample_err_cache_eat',
    subjectId: 'coa',
    topicName: 'Hierarchical Cache EAT Bounds',
    questionSnippet: 'Verify unit sanity before locking numerical answer: hit latency tc < EAT < memory latency tm.',
    category: 'formula',
    remedy: 'Hierarchical EAT = h*tc + (1-h)*(tc + tm) or tc + (1-h)*tm; always check tc < EAT < tm.',
    date: '2026-12-23',
    resolved: false
  }
];

/**
 * Idempotently seed default template data ONLY when empty, without clobbering
 * existing aspirant logs, syllabus progress, tests, mistakes, or solved PYQs.
 */
export function applyCoachSeed(rawData = {}) {
  const data = { ...rawData };

  // 1. Seed sample baseline mock ONLY if no mock tests exist yet
  const existingTests = Array.isArray(data.mockTests) ? data.mockTests : [];
  data.mockTests = existingTests.length > 0 ? existingTests : [AIMT1_SEED_TEST];

  // 2. Deduplicate identical bankQuestionId mistakes; seed sample rules only when Vault is empty
  const rawMistakes = Array.isArray(data.mistakes) ? data.mistakes : [];
  const dedupedMap = new Map();
  for (const m of rawMistakes) {
    const inferredBankId = m.bankQuestionId || (/^err_(gfg_[a-z0-9_]+?)_\d+$/.exec(m.id || '')?.[1]);
    const normalized = inferredBankId && !m.bankQuestionId ? { ...m, bankQuestionId: inferredBankId } : m;
    const key = normalized.bankQuestionId || normalized.id || normalized.topicName;
    if (!dedupedMap.has(key)) {
      dedupedMap.set(key, { attemptCount: 1, failCount: 1, ...normalized });
    } else {
      const prev = dedupedMap.get(key);
      dedupedMap.set(key, {
        ...prev,
        attemptCount: Math.max(prev.attemptCount || 1, (prev.failCount || 1) + 1),
        failCount: (prev.failCount || 1) + 1,
        resolved: Boolean(prev.resolved && normalized.resolved)
      });
    }
  }
  if (dedupedMap.size === 0) {
    for (const m of AIMT1_SEED_MISTAKES) {
      dedupedMap.set(m.id, { attemptCount: 1, failCount: 1, ...m });
    }
  }
  data.mistakes = Array.from(dedupedMap.values());

  // 3. Seed Routine and backfill assignedBankIds onto Dec 24 blocks without clobbering status
  const existingRoutine = data.routine && typeof data.routine === 'object' ? data.routine : {};
  const existingDays = existingRoutine.days && typeof existingRoutine.days === 'object' ? existingRoutine.days : {};
  const dec24SeedMap = new Map(DEC24_ROUTINE_BLOCKS.map((b) => [b.id, b]));
  const dec24Cur = existingDays['2026-12-24'];
  const dec24Blocks = dec24Cur?.blocks
    ? dec24Cur.blocks.map((b) => {
        const tmpl = dec24SeedMap.get(b.id);
        return tmpl?.assignedBankIds && !b.assignedBankIds ? { ...b, assignedBankIds: tmpl.assignedBankIds } : b;
      })
    : DEC24_ROUTINE_BLOCKS;

  data.routine = {
    activePhaseId: existingRoutine.activePhaseId || 'p1',
    days: {
      ...existingDays,
      '2026-12-24': {
        ...(dec24Cur || {}),
        date: '2026-12-24',
        focusLabel: (dec24Cur && dec24Cur.focusLabel) || 'Day 1 of DBMS Lock + Carry-Over A4 Sort',
        blocks: dec24Blocks
      }
    }
  };

  // 4. Seed PYQ Sprints & backfill bankQuestionId/routineBlockId cleanly
  const sprintSeedMap = new Map(INITIAL_PYQ_SPRINTS.map((q) => [q.id, q]));
  const existingPyqs = Array.isArray(data.pyqSprints) ? data.pyqSprints : [];
  const mergedPyqs = existingPyqs.map((q) => {
    const tmpl = sprintSeedMap.get(q.id);
    if (!tmpl) return q;
    return {
      ...q,
      bankQuestionId: q.bankQuestionId || tmpl.bankQuestionId,
      routineBlockId: q.routineBlockId || tmpl.routineBlockId
    };
  });
  const existingPyqIds = new Set(mergedPyqs.map((q) => q.id));
  const missingPyqs = INITIAL_PYQ_SPRINTS.filter((q) => !existingPyqIds.has(q.id));
  data.pyqSprints = [...mergedPyqs, ...missingPyqs];

  // 5. Seed coachingNotes metadata if missing
  if (!Array.isArray(data.coachingNotes)) {
    data.coachingNotes = [
      {
        id: 'coach_init_1',
        timestamp: '2026-12-24T00:40:00+05:30',
        author: 'coach',
        title: 'Sprint Kickoff',
        text: 'Start with Round 1 DBMS Normalization PYQs in Assigned Exam, then move to Round 2 Transactions & Concurrency.'
      }
    ];
  }

  // 6. Keep targetGateDate fixed to 2027-02-06 if missing
  data.settings = {
    ...(data.settings || {}),
    targetGateDate: (data.settings && data.settings.targetGateDate) || '2027-02-06T09:30:00'
  };

  return data;
}

/**
 * Merge routine, pyqSprints, and coachingNotes cleanly by item ID and timestamp
 * so updates from Electron UI, Tablet Wi-Fi Sync, and MCP Server never clobber one another.
 */
export function mergeCoachPayload(local = {}, incoming = {}) {
  const localRoutine = local.routine || {};
  const incRoutine = incoming.routine || {};
  const mergedDays = { ...(localRoutine.days || {}) };

  for (const [dateKey, incDay] of Object.entries(incRoutine.days || {})) {
    const locDay = mergedDays[dateKey];
    if (!locDay || !Array.isArray(locDay.blocks)) {
      mergedDays[dateKey] = incDay;
      continue;
    }
    const locRep = locDay.replacedAt ? Date.parse(locDay.replacedAt) : 0;
    const incRep = incDay.replacedAt ? Date.parse(incDay.replacedAt) : 0;
    if (incRep > locRep) {
      const locMap = new Map(locDay.blocks.map((b) => [b.id, b]));
      const reconciled = (incDay.blocks || []).map((ib) => {
        const lb = locMap.get(ib.id);
        if (!lb) return ib;
        const lTime = lb.updatedAt ? Date.parse(lb.updatedAt) : 0;
        const iTime = ib.updatedAt ? Date.parse(ib.updatedAt) : 0;
        return lTime > Math.max(iTime, incRep) ? { ...ib, status: lb.status, note: lb.note, updatedAt: lb.updatedAt } : ib;
      });
      mergedDays[dateKey] = {
        ...locDay,
        ...incDay,
        blocks: reconciled.sort((a, b) => (a.start || '').localeCompare(b.start || ''))
      };
      continue;
    }
    if (locRep > incRep) {
      continue;
    }
    const blockMap = new Map(locDay.blocks.map((b) => [b.id, b]));
    for (const ib of incDay.blocks || []) {
      const lb = blockMap.get(ib.id);
      if (!lb) {
        blockMap.set(ib.id, ib);
      } else {
        const lTime = lb.updatedAt ? Date.parse(lb.updatedAt) : 0;
        const iTime = ib.updatedAt ? Date.parse(ib.updatedAt) : 0;
        blockMap.set(ib.id, iTime >= lTime ? { ...lb, ...ib } : { ...ib, ...lb });
      }
    }
    mergedDays[dateKey] = {
      ...locDay,
      ...incDay,
      blocks: Array.from(blockMap.values()).sort((a, b) => (a.start || '').localeCompare(b.start || ''))
    };
  }

  const pyqMap = new Map((local.pyqSprints || []).map((q) => [q.id, q]));
  for (const iq of incoming.pyqSprints || []) {
    const lq = pyqMap.get(iq.id);
    if (!lq) {
      pyqMap.set(iq.id, iq);
    } else {
      const lTime = lq.updatedAt ? Date.parse(lq.updatedAt) : 0;
      const iTime = iq.updatedAt ? Date.parse(iq.updatedAt) : 0;
      pyqMap.set(iq.id, iTime >= lTime ? { ...lq, ...iq } : { ...iq, ...lq });
    }
  }

  const noteMap = new Map((local.coachingNotes || []).map((n) => [n.id, n]));
  for (const n of incoming.coachingNotes || []) {
    noteMap.set(n.id, n);
  }

  return {
    routine: {
      activePhaseId: incRoutine.activePhaseId || localRoutine.activePhaseId || 'p1',
      days: mergedDays
    },
    pyqSprints: Array.from(pyqMap.values()),
    coachingNotes: Array.from(noteMap.values()).slice(0, 50)
  };
}

/**
 * Automatically mark routine blocks as 'done' when every question in block.assignedBankIds
 * has been finished (status === 'correct' or 'wrong') in pyqSprints.
 */
export function autoCompleteRoutineBlocks(data = {}) {
  const days = data.routine?.days;
  if (!days) return data;
  const sprints = data.pyqSprints || [];
  const byBankId = new Map();
  for (const q of sprints) {
    if (q.bankQuestionId) byBankId.set(q.bankQuestionId, q);
    if (q.id) byBankId.set(q.id, q);
  }

  let changed = false;
  const nextDays = {};
  const now = new Date().toISOString();

  for (const [dateKey, dayObj] of Object.entries(days)) {
    const blocks = (dayObj.blocks || []).map((b) => {
      if (!Array.isArray(b.assignedBankIds) || b.assignedBankIds.length === 0) return b;
      let solved = 0;
      let correctCount = 0;
      for (const bid of b.assignedBankIds) {
        const match = byBankId.get(bid);
        if (match && (match.status === 'correct' || match.status === 'wrong')) {
          solved++;
          if (match.status === 'correct') correctCount++;
        }
      }
      if (solved === b.assignedBankIds.length && b.status !== 'done') {
        changed = true;
        return {
          ...b,
          status: 'done',
          autoCompleted: true,
          note: b.note || `Auto-completed: ${correctCount}/${solved} assigned Qs solved cleanly.`,
          updatedAt: now
        };
      }
      return b;
    });
    nextDays[dateKey] = { ...dayObj, blocks };
  }

  if (!changed) return data;
  return {
    ...data,
    routine: {
      ...(data.routine || {}),
      days: nextDays
    }
  };
}


