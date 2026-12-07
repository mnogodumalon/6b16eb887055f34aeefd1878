/**
 * pages — the plan's DESIGNED public pages as data: ONE spec per page (`orchestrator/pagespec.py`), generated
 * from plan + structure. Its parts are in the plural (sources with their role, creates, selections,
 * counters, previews, extras); `src/config/entries.ts` and `src/config/lists.ts` are VIEWS of it.
 */
import type { PageSpec } from '@/lib/journey/pageSpec';

/** slug → the page's spec. Empty when the plan has no designed page shape. */
export const PAGES: Record<string, PageSpec> = {
  "workshops-anmelden": {
    "slug": "workshops-anmelden",
    "shape": "entry",
    "frame": {
      "link": null
    },
    "sources": [
      {
        "role": "subject",
        "entity": "workshops",
        "parentRef": null,
        "mode": "all",
        "conditions": [],
        "maxRecords": null,
        "title": "titel",
        "body": [
          "beschreibung",
          "ende",
          "max_teilnehmer",
          "preis_nichtmitglieder"
        ],
        "scopedByDoor": false
      }
    ],
    "creates": [
      {
        "role": "main",
        "entity": "anmeldungen",
        "fields": [
          {
            "key": "vorname",
            "required": true
          },
          {
            "key": "nachname",
            "required": true
          },
          {
            "key": "email",
            "required": true
          },
          {
            "key": "ist_mitglied",
            "required": false
          },
          {
            "key": "mitgliedsnummer",
            "required": false,
            "when": {
              "field": "ist_mitglied",
              "values": [
                "true"
              ],
              "op": "in"
            }
          },
          {
            "key": "zahlung_vor_ort",
            "required": false,
            "when": {
              "field": "ist_mitglied",
              "values": [
                "false"
              ],
              "op": "in"
            }
          },
          {
            "key": "einweisung_datum",
            "required": false,
            "when": {
              "field": "einweisung_erforderlich",
              "values": [
                "true"
              ],
              "op": "in",
              "of": "subject"
            }
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "linkRef": null,
        "shownRef": "workshop"
      }
    ],
    "selections": [
      {
        "kind": "one",
        "field": "workshop",
        "source": "workshops"
      }
    ],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {
      "workshops": [
        "einweisung_erforderlich",
        "max_teilnehmer"
      ]
    },
    "choices": [
      {
        "id": "places-workshops-anmelden",
        "on": {
          "part": "main",
          "field": "workshop"
        },
        "source": {
          "kind": "shown"
        },
        "taken": {
          "entity": "anmeldungen",
          "per": "workshop",
          "keys": [],
          "free": null,
          "skip": null
        },
        "max": {
          "each": null,
          "stock": {
            "field": "max_teilnehmer",
            "mode": "count",
            "quantity": null,
            "waitlist": null
          },
          "perSend": null
        }
      }
    ]
  },
  "mitglied-werden": {
    "slug": "mitglied-werden",
    "shape": "entry",
    "frame": {
      "link": null
    },
    "sources": [],
    "creates": [
      {
        "role": "main",
        "entity": "mitgliedsantraege",
        "fields": [
          {
            "key": "vorname",
            "required": true
          },
          {
            "key": "nachname",
            "required": true
          },
          {
            "key": "email",
            "required": true
          },
          {
            "key": "interessen",
            "required": true
          },
          {
            "key": "herkunft",
            "required": false
          },
          {
            "key": "hausordnung_akzeptiert",
            "required": true
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "linkRef": null,
        "shownRef": null
      }
    ],
    "selections": [],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {},
    "choices": []
  }
};
