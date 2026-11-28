import { useState } from 'react';
import { Alert, Button, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { File } from 'expo-file-system';
import Storage from 'expo-sqlite/kv-store';
import Cassette from './src/components/Cassette';
import JournalButton from './src/components/JournalButton';

// Each note stores where its audio lives and the details shown in the list.
type VoiceNote = { id: string; name: string; uri: string; createdAt: string; durationMillis: number };
const STORAGE_KEY = 'voice-notes';

// Read saved notes once when React creates the screen.
function loadNotes(): VoiceNote[] {
  try {
    const saved = Storage.getItemSync(STORAGE_KEY);
    return saved ? JSON.parse(saved) as VoiceNote[] : [];
  } catch {
    return [];
  }
}

// Show a duration as minutes and seconds.
function formatTime(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

// The main screen manages recording and the list of saved voice notes.
export default function App() {
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, directory: 'document' });
  const recording = useAudioRecorderState(recorder);
  const [notes, setNotes] = useState<VoiceNote[]>(loadNotes);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);

  // Save changes before updating the screen.
  function saveNotes(updated: VoiceNote[]) {
    Storage.setItemSync(STORAGE_KEY, JSON.stringify(updated));
    setNotes(updated);
  }

  // Request microphone access and start a new audio file.
  async function startRecording() {
    if (busy || recording.isRecording) return;
    setBusy(true);
    try {
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Microphone needed', 'Allow microphone access in device settings.');
        return;
      }
      setSelectedId(null);
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      Alert.alert('Recording failed', 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  // Stop recording and keep its file location across app restarts.
  async function stopRecording() {
    if (busy || !recording.isRecording) return;
    setBusy(true);
    try {
      const durationMillis = recording.durationMillis;
      await recorder.stop();
      if (!recorder.uri || durationMillis <= 0) throw new Error('Missing audio file');
      const createdAt = new Date().toISOString();
      const note: VoiceNote = {
        id: `${Date.now()}-${Math.random()}`,
        name: `Voice note ${new Date(createdAt).toLocaleString()}`,
        uri: recorder.uri, createdAt, durationMillis,
      };
      saveNotes([note, ...notes]);
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      setSelectedId(note.id);
    } catch {
      Alert.alert('Could not save recording', 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  // Give the selected note a new name.
  function renameNote() {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 80) {
      Alert.alert('Enter a name', 'Use a name between 1 and 80 characters.');
      return;
    }
    try {
      saveNotes(notes.map((note) => note.id === selectedId ? { ...note, name: trimmed } : note));
      setEditing(false);
    } catch {
      Alert.alert('Could not rename note', 'Please try again.');
    }
  }

  // Confirm deletion before removing both the list entry and audio file.
  function confirmDelete(note: VoiceNote) {
    Alert.alert('Delete recording?', `Delete "${note.name}" permanently?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => {
        try {
          saveNotes(notes.filter((item) => item.id !== note.id));
          setSelectedId(null);
          new File(note.uri).delete();
        } catch {
          Alert.alert('Could not delete recording', 'Please try again.');
        }
      } },
    ]);
  }

  const selected = notes.find((note) => note.id === selectedId);
  const visible = notes.filter((note) => note.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Cassette />
        <Text style={styles.title}>Tape Notes</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Help" style={styles.help} onPress={() => Alert.alert('Tape Notes', 'Record, then open a note to play, rename or delete it. Recordings and names stay on this device and work offline. For support, contact the person who provided the app.')}>
          <Text style={styles.helpText}>?</Text>
          <Text>Help</Text>
        </Pressable>
      </View>
      <TextInput accessibilityLabel="Search notes by name" placeholder="⌕  Search by name" placeholderTextColor="#756F62" autoCapitalize="none" value={search} onChangeText={setSearch} style={styles.input} />
      {search.length > 0 && <Button title="Clear search" onPress={() => setSearch('')} />}
      <FlatList
        data={visible}
        keyExtractor={(note) => note.id}
        ListEmptyComponent={<Text style={styles.empty}>{search ? 'No matching notes' : 'No recordings yet. Tap New recording to begin.'}</Text>}
        renderItem={({ item }) => (
          <View style={styles.note}>
            <View style={styles.noteRow}>
              <Cassette color={['#C65B38', '#8B9874', '#DBA438'][notes.indexOf(item) % 3]} />
              <View style={styles.noteDetails}>
                <Text style={styles.noteTitle}>{item.name}</Text>
                <Text accessibilityLabel={`Recorded ${new Date(item.createdAt).toLocaleString()}, duration ${formatTime(item.durationMillis)}`}>{formatTime(item.durationMillis)} · {new Date(item.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</Text>
              </View>
              <JournalButton label="Play" compact onPress={() => { setSelectedId(item.id); setEditing(false); }} />
            </View>
          </View>
        )}
      />
      {selected && !recording.isRecording && (
        <View style={styles.note}>
          <Text style={styles.noteTitle}>{selected.name}</Text>
          <RecordingPlayer key={selected.id} uri={selected.uri} />
          <Button title="Close recording" onPress={() => { setSelectedId(null); setEditing(false); }} />
          {editing ? (
            <View>
              <TextInput accessibilityLabel="New recording name" maxLength={80} value={name} onChangeText={setName} onSubmitEditing={renameNote} returnKeyType="done" style={styles.input} />
              <Button title="Save name" onPress={renameNote} />
              <Button title="Cancel" onPress={() => setEditing(false)} />
            </View>
          ) : <Button title="Rename" onPress={() => { setName(selected.name); setEditing(true); }} />}
          <Button title="Delete" color="#B64F2E" onPress={() => confirmDelete(selected)} />
        </View>
      )}
      {recording.isRecording && <Text style={styles.timer} accessibilityLabel={`Recording time ${formatTime(recording.durationMillis)}`}>{formatTime(recording.durationMillis)}</Text>}
      <JournalButton label={recording.isRecording ? 'Stop and save' : 'New recording'} onPress={recording.isRecording ? stopRecording : startRecording} disabled={busy} />
    </View>
  );
}

// This component plays one selected recording and shows its progress.
function RecordingPlayer({ uri }: { uri: string }) {
  const player = useAudioPlayer(uri);
  const status = useAudioPlayerStatus(player);

  // Play from the current position or pause.
  async function togglePlayback() {
    if (status.playing) {
      player.pause();
      return;
    }
    if (status.duration > 0 && status.currentTime >= status.duration) await player.seekTo(0);
    player.play();
  }

  // Seek ten seconds without passing the start or end.
  async function skip(seconds: number) {
    await player.seekTo(Math.max(0, Math.min(status.duration, status.currentTime + seconds)));
  }

  return (
    <View>
      {!status.isLoaded && <Text>Loading recording…</Text>}
      <Text accessibilityLabel={`Playback ${formatTime(status.currentTime * 1000)} of ${formatTime(status.duration * 1000)}`}>{formatTime(status.currentTime * 1000)} / {formatTime(status.duration * 1000)}</Text>
      <Button title={status.playing ? 'Pause' : 'Play'} onPress={togglePlayback} disabled={!status.isLoaded} />
      <Button title="Back 10 seconds" onPress={() => skip(-10)} disabled={!status.isLoaded || status.currentTime <= 0} />
      <Button title="Forward 10 seconds" onPress={() => skip(10)} disabled={!status.isLoaded || status.currentTime >= status.duration} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, paddingTop: 55, paddingBottom: 35, backgroundColor: '#FAF1E4' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 22 },
  title: { flex: 1, fontSize: 28, fontWeight: '900', color: '#A8492D' },
  help: { alignItems: 'center', backgroundColor: '#DFDFC9', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 5 },
  helpText: { fontSize: 25, fontWeight: '700' },
  input: { backgroundColor: '#E9DFCD', borderRadius: 14, padding: 16, marginVertical: 10, fontSize: 16 },
  empty: { textAlign: 'center', marginTop: 30, color: '#666' },
  note: { backgroundColor: '#FFF9EF', borderColor: '#E8D8C2', borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10 },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  noteDetails: { flex: 1 },
  noteTitle: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
  timer: { fontSize: 36, textAlign: 'center', color: '#B64F2E', fontWeight: '700' },
});
