# BackSNAPPER – Kicker Ticker

Ergebnisse, Statistiken und Elo-Ranking unserer Kicker-Matches.
Next.js (App Router) + TanStack Query, Daten in Azure Blob Storage.

## Setup

```bash
cp .env.example .env.local   # Connection String eintragen
npm install
npm run dev
```

| Variable | Beschreibung |
| --- | --- |
| `AZURE_STORAGE_CONNECTION_STRING` | Connection String des Storage Accounts mit dem Container `results` |

## Architektur

- **Daten:** Alle Matches liegen als JSON-Array in einem Blob `results/matches.json`
  (Rohdaten, ungefiltert, mit fortlaufender `id`). Lesen/Schreiben: `app/_components/matchStore.ts`.
  - Gibt es die Datei nicht, wird sie beim ersten Laden einmalig aus dem alten Layout
    (`matchData.json` + `matchData_N.json`) erzeugt. Die alten Blobs bleiben als Backup liegen.
  - Neue Matches werden mit ETag-Check angehängt, gleichzeitiges Speichern verliert nichts.
- **API:** `GET /api/matches` liefert gefilterte Matches inkl. Elo-Punkten
  (`app/_components/getMatchData.ts`, 60 s In-Memory-Cache pro Server-Instanz),
  `POST /api/matches` speichert ein neues Match.
- **Frontend:** Alle Seiten sind Client Components und holen die Daten über
  `useMatchData()` (`app/_components/useMatchData.ts`). Der Query-Cache wird im
  `localStorage` persistiert, daher erscheinen Daten beim nächsten Besuch sofort.
- **Elo:** Startwert 1200, K-Faktor 16 (`app/_components/StatisticUtils.ts`).
  Ausgeschlossene Spieler: `EXCLUDED_PLAYERS` in `getMatchData.ts`.
