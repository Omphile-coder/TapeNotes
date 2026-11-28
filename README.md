# Tape Notes

Tape Notes is an offline voice journal built with Expo and React Native. Its Cassette Journal interface lets you record, find, play, rename, and delete voice notes on your device.

## Run the app

Install Node.js, then run these commands in the project folder:

```powershell
npm ci
npx expo start
```

Open the app using the options shown by Expo. Grant microphone access when you start your first recording. Record and play a short note on a device to verify audio behavior.

## Use Tape Notes

1. Tap **New recording** to open the recorder.
2. Tap **Start recording**. Pause and resume if needed, then tap **Stop and save**.
3. Open a note from the journal to play it, seek along the progress track, skip ten seconds, rename it, or delete it.
4. Use **Search by name** to filter the saved list.

Recordings are stored in the app's document directory. The note list is saved locally with Expo SQLite. Notes remain available offline after an app restart. Deleting a note removes its list entry and audio file.

## Project layout

- `src/app/index.tsx` opens the journal screen in `App.tsx`.
- `src/app/record.tsx` handles microphone permission and recording.
- `src/app/note/[id].tsx` plays and manages one note.
- `src/components/` contains the cassette illustration, sound levels, and shared button.
- `src/notes.ts` reads, saves, and formats note details.

## Check the code

```powershell
npx tsc --noEmit
npx expo lint
npx expo export --platform android
```

The project uses Expo SDK 58. Use `npx expo install <package>` when adding an Expo package so its version matches the SDK.

## Branches

`feature/functionality` contains the recorder workflow. `feature/cassette-journal-ui` contains the Cassette Journal screens and the functionality work. Merge the finished work into `main` after reviewing and testing it on a device.
