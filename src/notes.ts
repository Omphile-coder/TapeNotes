import Storage from 'expo-sqlite/kv-store';

// The database stores this small description of each audio file.
export type VoiceNote = {
  id: string;
  name: string;
  uri: string;
  createdAt: string;
  durationMillis: number;
};

const STORAGE_KEY = 'voice-notes';

// Read the saved list each time a screen needs fresh note details.
export function loadNotes(): VoiceNote[] {
  const saved = Storage.getItemSync(STORAGE_KEY);
  return saved ? JSON.parse(saved) as VoiceNote[] : [];
}

// Save the entire list so it is available after the app restarts.
export function saveNotes(notes: VoiceNote[]) {
  Storage.setItemSync(STORAGE_KEY, JSON.stringify(notes));
}

// Format a time in milliseconds as minutes and seconds.
export function formatTime(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}
