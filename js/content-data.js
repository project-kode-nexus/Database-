// ==========================================================================
// KODE NEXUS — CONTENT DATA
// Subjects -> Chapters -> Topics -> Questions
// JEE content lives in js/drafts/ (physics.js, chemistry.js, maths.js).
// This module assigns stable ids and assembles the exported bank.
// ==========================================================================

import { PHYSICS_DRAFT } from './drafts/physics.js';
import { CHEMISTRY_DRAFT } from './drafts/chemistry.js';
import { MATHS_DRAFT } from './drafts/maths.js';

let _uid = 1000;
const nid = () => 'q' + (_uid++).toString(36);

// drafts carry no question ids — regenerate them here so every question
// (and the backend seed) sees a stable, unique id.
const withIds = s => ({
  ...s,
  chapters: s.chapters.map(c => ({
    ...c,
    topics: c.topics.map(t => ({
      ...t,
      questions: t.questions.map(q => ({ ...q, id: nid() })),
    })),
  })),
});

export const SUBJECTS = [PHYSICS_DRAFT, CHEMISTRY_DRAFT, MATHS_DRAFT].map(withIds);

export const ALL_QUESTIONS = SUBJECTS.flatMap(s =>
  s.chapters.flatMap(c =>
    c.topics.flatMap(t =>
      t.questions.map(q => ({
        ...q,
        subject: s.name, subjectId: s.id, subjectAccent: s.accent,
        chapter: c.name, chapterId: c.id,
        topic: t.name, topicId: t.id,
      }))
    )
  )
);

export const qById = id => ALL_QUESTIONS.find(q => q.id === id);

const secsPerQ = 75; // ~75s per MCQ, a realistic exam pace
export const MOCK_TESTS = [
  { id: 'mt-physics-1', name: 'Physics Mastery Test', subjectId: 'physics', description: 'Mechanics and motion — kinematics, forces, friction and energy in one timed round.', questionIds: ALL_QUESTIONS.filter(q => q.subjectId === 'physics').map(q => q.id) },
  { id: 'mt-chem-1', name: 'Chemistry Mastery Test', subjectId: 'chemistry', description: 'Atomic structure, bonding, mole concept and equilibrium under the clock.', questionIds: ALL_QUESTIONS.filter(q => q.subjectId === 'chemistry').map(q => q.id) },
  { id: 'mt-maths-1', name: 'Mathematics Mastery Test', subjectId: 'maths', description: 'Sets, quadratics, complex numbers and calculus in one timed round.', questionIds: ALL_QUESTIONS.filter(q => q.subjectId === 'maths').map(q => q.id) },
  { id: 'mt-full-1', name: 'Nexus Full Mock #1', subjectId: null, description: 'The complete cross-subject simulation — all three subjects, one clock.', questionIds: ALL_QUESTIONS.filter((_, i) => i % 2 === 0).map(q => q.id) },
].map(t => ({ ...t, duration: Math.max(t.questionIds.length * secsPerQ, 300) }));

export const totalQuestionCount = ALL_QUESTIONS.length;
export const totalTopicCount = SUBJECTS.reduce((n, s) => n + s.chapters.reduce((m, c) => m + c.topics.length, 0), 0);
