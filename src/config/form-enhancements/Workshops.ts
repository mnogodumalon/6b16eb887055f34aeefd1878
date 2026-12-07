// Auto-generated. Per-entity form-enhancements config for "Workshops".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["titel", {"row": ["beginn", "ende"]}, {"row": ["max_teilnehmer", "preis_nichtmitglieder"], "cols": "1fr 1fr"}, "einweisung_erforderlich", "beschreibung"],
  defaults: {
    'beginn': { kind: 'today', withTime: true },
  },
  computed: {
    '_workshop_dauer_stunden': { kind: 'dateDiff', from: 'beginn', to: 'ende', unit: 'hours' },
  },
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
