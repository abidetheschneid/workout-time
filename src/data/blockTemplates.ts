import { StrengthBlockTemplate, HiitBlockTemplate } from '../types';

export const strengthBlockTemplates: Record<string, StrengthBlockTemplate> = {
  'strength-superset': {
    type: 'strength-superset',
    exerciseCount: 2,
    sets: 3,
    restBetweenSets: 60,
    estimatedMinutes: 8,
    repRange: [8, 12],
  },
  'strength-tri-set': {
    type: 'strength-tri-set',
    exerciseCount: 3,
    sets: 3,
    restBetweenSets: 75,
    estimatedMinutes: 10,
    repRange: [8, 12],
  },
  'strength-giant-set': {
    type: 'strength-giant-set',
    exerciseCount: 4,
    sets: 3,
    restBetweenSets: 90,
    estimatedMinutes: 12,
    repRange: [8, 10],
  },
};

export const hiitBlockTemplates: Record<string, HiitBlockTemplate> = {
  tabata: {
    type: 'tabata',
    exerciseCount: 2,
    rounds: 8,
    workInterval: 20,
    restInterval: 10,
    estimatedMinutes: 4,
  },
  emom: {
    type: 'emom',
    exerciseCount: 3,
    rounds: 8,
    workInterval: 60,
    restInterval: 0,
    estimatedMinutes: 8,
  },
  amrap: {
    type: 'amrap',
    exerciseCount: 4,
    rounds: 1,
    workInterval: 40,
    restInterval: 0,
    estimatedMinutes: 8,
    timeCap: 480,
  },
  intervals: {
    type: 'intervals',
    exerciseCount: 3,
    rounds: 6,
    workInterval: 30,
    restInterval: 30,
    estimatedMinutes: 6,
  },
  'density-circuit': {
    type: 'density-circuit',
    exerciseCount: 5,
    rounds: 3,
    workInterval: 40,
    restInterval: 15,
    estimatedMinutes: 10,
    timeCap: 600,
  },
};

export const allBlockTemplates: Record<string, StrengthBlockTemplate | HiitBlockTemplate> = {
  ...strengthBlockTemplates,
  ...hiitBlockTemplates,
};
