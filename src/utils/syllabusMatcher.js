import { GATE_CSE_SYLLABUS } from '../data/syllabus.js';
import { lookupKeyword } from './topicKeywordMap.js';

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasWord(text, word) {
  const reg = new RegExp('\\b' + escapeRegExp(word) + '\\b', 'i');
  return reg.test(text);
}

function hasPhrase(text, phrase) {
  return text.toLowerCase().includes(phrase.toLowerCase());
}

// Subject definitions with explicit aliases
const SUBJECT_DEFINITIONS = [
  { 
    id: 'dm', 
    name: 'Discrete Mathematics', 
    aliases: [
      'discrete mathematics', 'discrete maths', 'discrete math', 'discrete', 
      'combinatorics', 'graph theory', 'boolean algebra', 'predicates', 
      'propositional logic', 'poset', 'recurrence relations', 'generating functions', 'lattices', 'groups'
    ] 
  },
  { 
    id: 'em', 
    name: 'Engineering Mathematics', 
    aliases: [
      'engineering mathematics', 'engineering maths', 'engineering math', 
      'linear algebra', 'eigenvalues', 'eigenvectors', 'calculus', 'probability', 
      'random variables', 'maxima', 'minima', 'matrices', 'determinants'
    ] 
  },
  { 
    id: 'dl', 
    name: 'Digital Logic', 
    aliases: [
      'digital logic', 'boolean logic', 'k-map', 'kmap', 'multiplexer', 
      'combinational circuits', 'sequential circuits', 'flip flop', 'counters', 'number representation'
    ] 
  },
  { 
    id: 'coa', 
    name: 'Computer Organization and Architecture', 
    aliases: [
      'computer organization', 'coa', 'computer architecture', 'pipelining', 
      'cache memory', 'instruction set', 'addressing modes', 'memory hierarchy', 'io interface'
    ] 
  },
  { 
    id: 'ds', 
    name: 'Programming and Data Structures', 
    aliases: [
      'programming and data structures', 'data structures', 'c programming', 
      'dsa', 'arrays', 'linked list', 'trees', 'binary tree', 'stacks', 'queues', 'heaps', 'recursion'
    ] 
  },
  { 
    id: 'algo', 
    name: 'Algorithms', 
    aliases: [
      'algorithms', 'algorithm', 'algo', 'dynamic programming', 'greedy algorithms', 
      'asymptotic analysis', 'divide and conquer', 'sorting', 'graph algorithms', 'shortest path', 'minimum spanning tree'
    ] 
  },
  { 
    id: 'toc', 
    name: 'Theory of Computation', 
    aliases: [
      'theory of computation', 'toc', 'automata', 'dfa', 'nfa', 'regular expressions', 
      'context free grammar', 'cfg', 'pda', 'turing machine', 'decidability', 'chomsky'
    ] 
  },
  { 
    id: 'cd', 
    name: 'Compiler Design', 
    aliases: [
      'compiler design', 'compiler', 'compilers', 'cd', 'lexical analysis', 
      'parsing', 'syntax directed translation', 'intermediate code', 'runtime environment', 'code optimization'
    ] 
  },
  { 
    id: 'os', 
    name: 'Operating Systems', 
    aliases: [
      'operating systems', 'operating system', 'os', 'paging', 'virtual memory', 
      'deadlock', 'deadlocks', 'cpu scheduling', 'process synchronization', 'semaphores', 'threads', 'disk scheduling'
    ] 
  },
  { 
    id: 'dbms', 
    name: 'Databases (DBMS)', 
    aliases: [
      'databases', 'database', 'dbms', 'sql', 'relational model', 
      'transactions', 'concurrency control', 'normalization', 'b-tree', 'indexing', 'acid properties'
    ] 
  },
  { 
    id: 'cn', 
    name: 'Computer Networks', 
    aliases: [
      'computer networks', 'computer network', 'cn', 'networking', 
      'osi model', 'tcp/ip', 'ip addressing', 'routing', 'sliding window', 'congestion control', 'flow control'
    ] 
  },
  { 
    id: 'ga', 
    name: 'General Aptitude', 
    aliases: [
      'general aptitude', 'aptitude', 'verbal ability', 'numerical ability', 
      'analytical aptitude', 'spatial aptitude', 'reading comprehension', 'english grammar'
    ] 
  }
];

// Common subject words that shouldn't falsely trigger a topic match
const SUBJECT_STOP_WORDS = new Set([
  'systems', 'system', 'mathematics', 'maths', 'math', 'aptitude', 'engineering', 
  'discrete', 'science', 'computer', 'logic', 'design', 'theory', 'organization', 
  'architecture', 'structures', 'structure', 'networks', 'network', 'databases', 'database'
]);

// High value technical acronyms allowed despite short length
const KEY_ACRONYMS = new Set([
  'dfa', 'nfa', 'cfg', 'pda', 'sql', 'tcp', 'udp', 'dns', 'bgp', 'ip', 
  'lan', 'alu', 'tlb', 'bst', 'avl', 'dfs', 'bfs', 'mst', 'dag', 'cpu', 
  'lr', 'll', 'cnf', 'dnf', 'slr', 'lalr', 'clr', 'gbn', 'arp', 'nat',
  'cidr', 'ttl', 'scc', 'dsu', 'lis', 'lcs', 'mcm', 'tac', 'sdd', 'gnf',
  'rag', 'mlq', 'sjf', 'rr'
]);

/**
 * Intelligent Syllabus & Topic Matcher
 * 1. First checks the comprehensive keyword map (topicKeywordMap.js) for exact/phrase matches.
 *    - If 1 match  → returns it directly (no conflict)
 *    - If >1 match → returns { conflicts: [...] } so caller can show picker
 * 2. Falls back to the fuzzy scoring algorithm if no keyword-map hit.
 *
 * @param {string} text - User's goal or session note
 * @returns {object|null}
 *   - Normal match: { subjectId, subjectName, subjectShort, topicId, topicName, matchedSnippet, subtopic, score, verified }
 *   - Conflict:     { conflicts: [{ subjectId, subjectName, topicId, topicName, subtopic, matchedKeyword }] }
 *   - No match:     null
 */
export function matchGoalToSyllabus(text) {
  if (!text || typeof text !== 'string' || text.trim().length < 2) {
    return null;
  }

  const cleanText = text.toLowerCase().trim();

  // ── Step 1: Keyword Map Lookup (fast, authoritative) ──────────────────────
  const keywordMatches = lookupKeyword(cleanText);

  if (keywordMatches.length === 1) {
    // Unambiguous match — return it directly
    const km = keywordMatches[0];
    const subjectObj = GATE_CSE_SYLLABUS.find(s => s.id === km.subjectId);
    return {
      subjectId: km.subjectId,
      subjectName: km.subjectName,
      subjectShort: subjectObj?.short || km.subjectName,
      topicId: km.topicId,
      topicName: km.topicName,
      subtopic: km.subtopic,
      matchedSnippet: km.matchedKeyword || km.subtopic,
      score: 200,  // Keyword hits outrank fuzzy scores
      verified: true,
      fromKeywordMap: true
    };
  }

  if (keywordMatches.length > 1) {
    // Check if all matches point to the same subject — if so, pick best one
    const uniqueSubjects = new Set(keywordMatches.map(m => m.subjectId));
    if (uniqueSubjects.size === 1) {
      // Same subject, just return first entry
      const km = keywordMatches[0];
      const subjectObj = GATE_CSE_SYLLABUS.find(s => s.id === km.subjectId);
      return {
        subjectId: km.subjectId,
        subjectName: km.subjectName,
        subjectShort: subjectObj?.short || km.subjectName,
        topicId: km.topicId,
        topicName: km.topicName,
        subtopic: km.subtopic,
        matchedSnippet: km.matchedKeyword || km.subtopic,
        score: 200,
        verified: true,
        fromKeywordMap: true
      };
    }
    // True multi-subject conflict → return conflicts for the UI to handle
    return { conflicts: keywordMatches };
  }

  // ── Step 2: Fuzzy Scoring Fallback ────────────────────────────────────────
  let bestMatch = null;
  let highestScore = 0;

  for (const def of SUBJECT_DEFINITIONS) {
    let subjScore = 0;
    let matchedAlias = null;

    if (hasPhrase(cleanText, def.name)) {
      subjScore += 100;
      matchedAlias = def.name;
    } else {
      for (const alias of def.aliases) {
        if (alias.includes(' ')) {
          if (hasPhrase(cleanText, alias)) {
            const score = 80;
            if (score > subjScore) { subjScore = score; matchedAlias = alias; }
          }
        } else {
          if (hasWord(cleanText, alias)) {
            const score = alias.length <= 2 ? 50 : 65;
            if (score > subjScore) { subjScore = score; matchedAlias = alias; }
          }
        }
      }
    }

    const subjectObj = GATE_CSE_SYLLABUS.find(s => s.id === def.id);
    if (!subjectObj) continue;

    let bestTopicInSubject = null;
    let highestTopicScore = 0;

    for (const topic of subjectObj.topics) {
      let tScore = 0;
      let tSnippet = null;
      const tNameLower = topic.name.toLowerCase();

      if (hasPhrase(cleanText, tNameLower)) {
        tScore += 90;
        tSnippet = topic.name;
      } else {
        const words = tNameLower
          .replace(/[^a-z0-9\s]/g, ' ')
          .split(/\s+/)
          .filter(w => (w.length >= 4 || KEY_ACRONYMS.has(w)) && 
                       !['with', 'from', 'this', 'that', 'general', 'practice', 'theory', 'standard', 'using', 'into'].includes(w) && 
                       !SUBJECT_STOP_WORDS.has(w));

        let matchCount = 0;
        for (const w of words) {
          if (hasWord(cleanText, w)) {
            matchCount++;
            tScore += 35;
            if (!tSnippet) tSnippet = w;
          }
        }
        if (matchCount >= 2) tScore += 20;
      }

      // Granular subtopics search
      if (topic.subtopics && Array.isArray(topic.subtopics)) {
        for (const sub of topic.subtopics) {
          const subLower = sub.toLowerCase();
          if (hasPhrase(cleanText, subLower)) {
            tScore += 80;
            tSnippet = sub;
            break;
          }

          const subKeywords = subLower
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter(w => (w.length >= 4 || KEY_ACRONYMS.has(w)) && 
                         !['with', 'from', 'types', 'properties', 'using', 'into'].includes(w) && 
                         !SUBJECT_STOP_WORDS.has(w));

          let subHits = 0;
          for (const sk of subKeywords) {
            if (hasWord(cleanText, sk)) {
              subHits++;
              if (!tSnippet) tSnippet = sk;
            }
          }
          if (subHits >= 2) {
            tScore += 65;
            break;
          } else if (subHits === 1 && !tSnippet) {
            tScore += 30;
          }
        }
      }

      if (tScore > highestTopicScore) {
        highestTopicScore = tScore;
        bestTopicInSubject = { topic, score: tScore, snippet: tSnippet };
      }
    }

    const totalScore = subjScore + highestTopicScore;
    if (totalScore > highestScore && totalScore >= 30) {
      highestScore = totalScore;
      bestMatch = {
        subjectId: subjectObj.id,
        subjectName: subjectObj.name,
        subjectShort: subjectObj.short || subjectObj.name,
        topicId: bestTopicInSubject && bestTopicInSubject.score >= 25 ? bestTopicInSubject.topic.id : '',
        topicName: bestTopicInSubject && bestTopicInSubject.score >= 25 ? bestTopicInSubject.topic.name : '',
        subtopic: '',
        matchedSnippet: (bestTopicInSubject && bestTopicInSubject.snippet) ? bestTopicInSubject.snippet : (matchedAlias || subjectObj.name),
        score: totalScore,
        verified: true
      };
    }
  }

  return bestMatch;
}
