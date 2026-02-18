# Running Wersja 4

## Prerequisites

- Node.js 18+
- npm
- Valid OpenAI API key with sufficient credits (multiple API calls per generation)

## Installation

```bash
cd "Wersja 4/ChatExtractor v4/app"
npm install
```

## Configuration

Edit `.env` in the `app/` directory:

```
OPENAI_API_KEY=sk-your-key-here
```

## Running

```bash
# Development mode
npm start
# or
npm run dev

# Build portable package
npm run pack

# Build distributable installer
npm run dist
```

## Expected Behavior

1. Electron window opens at 1280x900 pixels with dark theme.
2. Three sections visible:
   - "Dokumentacja projektu" — textarea for documentation input.
   - "Logi" — `<pre>` element showing real-time log output.
   - "ANALIZUJ AUDYT" button — opens audit results.
3. Paste project documentation (requirements, feature specs, API definitions).
4. Click "GENERUJ PROJEKT".
5. Watch logs stream:
   - `[ORCH] Czyszczenie poprzedniego projektu...`
   - `[PLANNER] Analiza dokumentacji...`
   - `[PLANNER] Modulow: N`
   - `[GEN] Generowanie modulu: X...` (repeated per module)
   - `[ORCH] Audyt projektu...`
   - `[ORCH] Auto-fix bledow...`
   - `[ORCH] Zakonczono pelny pipeline.`
6. Click "ANALIZUJ AUDYT" to view JSON audit results.
7. Generated files in `ChatExtractor v4/project-output/`.
8. Logs in `project-output/logs/` (build.json, audit.json, fixes.json, raw/).

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| API error in logs | Model `gpt-4.1-mini` not available | Change in `backend/engine-planner.js:40`, `engine-generator.js:37`, `stable-openai.js:68` |
| Generation hangs | API timeout or rate limit | Check DevTools console; reduce doc size |
| Partial output | Generation paused or crashed | Check `project-output/` for partial files |
| Audit button shows nothing | No audit run yet | Ensure full pipeline completed |
| `electron-builder` fails | Missing native build tools | Install Visual Studio Build Tools (Windows) or Xcode (macOS) |
