import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Workshops {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    titel?: string;
    beschreibung?: string;
    foto?: string;
    beginn?: string; // Format: YYYY-MM-DD oder ISO String
    ende?: string; // Format: YYYY-MM-DD oder ISO String
    max_teilnehmer?: number;
    preis_nichtmitglieder?: number;
    einweisung_erforderlich?: boolean;
  };
}

export interface Anmeldungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    workshop?: RecordUrl; // applookup -> URL zu 'Workshops' Record
    vorname?: string;
    nachname?: string;
    email?: string;
    ist_mitglied?: boolean;
    mitgliedsnummer?: string;
    einweisung_datum?: string; // Format: YYYY-MM-DD oder ISO String
    zahlung_vor_ort?: boolean;
  };
}

export interface Mitgliedsantraege {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    email?: string;
    interessen?: LookupValue[];
    herkunft?: string;
    hausordnung_akzeptiert?: boolean;
  };
}

export const APP_IDS = {
  WORKSHOPS: '6b16eb59b84d8f4bff18080a',
  ANMELDUNGEN: '6b16eb62ccc42e504a1018c2',
  MITGLIEDSANTRAEGE: '6b16eb688f6953f9139ea831',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'mitgliedsantraege': {
    interessen: [{ key: "elektronik", get label() { return lookupLabel('mitgliedsantraege', 'interessen', "elektronik") ?? "Elektronik"; } }, { key: "holz", get label() { return lookupLabel('mitgliedsantraege', 'interessen', "holz") ?? "Holz"; } }, { key: "textilien", get label() { return lookupLabel('mitgliedsantraege', 'interessen', "textilien") ?? "Textilien"; } }, { key: "_3d_druck", get label() { return lookupLabel('mitgliedsantraege', 'interessen', "_3d_druck") ?? "3D-Druck"; } }, { key: "sonstiges", get label() { return lookupLabel('mitgliedsantraege', 'interessen', "sonstiges") ?? "Sonstiges"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'workshops': {
    'titel': 'string/text',
    'beschreibung': 'string/textarea',
    'foto': 'file',
    'beginn': 'date/datetimeminute',
    'ende': 'date/datetimeminute',
    'max_teilnehmer': 'number',
    'preis_nichtmitglieder': 'number',
    'einweisung_erforderlich': 'bool',
  },
  'anmeldungen': {
    'workshop': 'applookup/select',
    'vorname': 'string/text',
    'nachname': 'string/text',
    'email': 'string/email',
    'ist_mitglied': 'bool',
    'mitgliedsnummer': 'string/text',
    'einweisung_datum': 'date/date',
    'zahlung_vor_ort': 'bool',
  },
  'mitgliedsantraege': {
    'vorname': 'string/text',
    'nachname': 'string/text',
    'email': 'string/email',
    'interessen': 'multiplelookup/checkbox',
    'herkunft': 'string/textarea',
    'hausordnung_akzeptiert': 'bool',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateWorkshops = StripLookup<Workshops['fields']>;
export type CreateAnmeldungen = StripLookup<Anmeldungen['fields']>;
export type CreateMitgliedsantraege = StripLookup<Mitgliedsantraege['fields']>;