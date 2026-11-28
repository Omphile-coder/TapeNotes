import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { File } from 'expo-file-system';
import Cassette from '../../components/Cassette';
import JournalButton from '../../components/JournalButton';
import { formatTime, loadNotes, saveNotes } from '../../notes';

// The player loads the note selected from the journal list.
export default function NoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [note, setNote] = useState(() => loadNotes().find((item) => item.id === id));
  const [name, setName] = useState(note?.name ?? '');
  const [editing, setEditing] = useState(false);

  if (!note) {
    return <View style={styles.screen}><Text>Recording not found.</Text><Text onPress={() => router.replace('/')}>Back to notes</Text></View>;
  }
  return <NotePlayer key={note.id} note={note} name={name} editing={editing} setName={setName} setEditing={setEditing} setNote={setNote} />;
}

type Note = NonNullable<ReturnType<typeof loadNotes>[number]>;
type PlayerProps = {
  note: Note;
  name: string;
  editing: boolean;
  setName: (value: string) => void;
  setEditing: (value: boolean) => void;
  setNote: (value: Note) => void;
};

// A separate component keeps the audio hook attached to the selected file.
function NotePlayer({ note, name, editing, setName, setEditing, setNote }: PlayerProps) {
  const insets = useSafeAreaInsets();
  const player = useAudioPlayer(note.uri);
  const status = useAudioPlayerStatus(player);
  const [trackWidth, setTrackWidth] = useState(1);

  // Pause, resume, or replay from the beginning.
  async function togglePlayback() {
    if (status.playing) {
      player.pause();
      return;
    }
    if (status.duration > 0 && status.currentTime >= status.duration) await player.seekTo(0);
    player.play();
  }

  // Jump ten seconds while staying inside the recording.
  async function skip(seconds: number) {
    await player.seekTo(Math.max(0, Math.min(status.duration, status.currentTime + seconds)));
  }

  // Store a changed name for the next time the journal opens.
  function rename() {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 80) {
      Alert.alert('Enter a name', 'Use a name between 1 and 80 characters.');
      return;
    }
    try {
      saveNotes(loadNotes().map((item) => item.id === note.id ? { ...item, name: trimmed } : item));
      setNote({ ...note, name: trimmed });
      setEditing(false);
    } catch {
      Alert.alert('Could not rename note', 'Please try again.');
    }
  }

  // Confirm before deleting the note and its audio file.
  function confirmDelete() {
    Alert.alert('Delete recording?', `Delete "${note.name}" permanently?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => {
        try {
          player.pause();
          saveNotes(loadNotes().filter((item) => item.id !== note.id));
          new File(note.uri).delete();
          router.replace('/');
        } catch {
          Alert.alert('Could not delete recording', 'Please try again.');
        }
      } },
    ]);
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 20 }]}>
      <Text onPress={() => router.back()} accessibilityRole="button" style={styles.back}>‹</Text>
      <Text style={styles.heading} numberOfLines={2} ellipsizeMode="tail">{note.name}</Text>
      <Text style={styles.date}>{new Date(note.createdAt).toLocaleString()}</Text>
      <View style={styles.cassette}><Cassette large /></View>
      <Pressable
        accessibilityRole="adjustable"
        accessibilityLabel="Playback position"
        onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
        onPress={(event) => {
          if (status.isLoaded && status.duration > 0) {
            player.seekTo((event.nativeEvent.locationX / trackWidth) * status.duration);
          }
        }}
        style={styles.track}
      >
        <View style={[styles.trackFill, { width: `${status.duration > 0 ? Math.min(100, status.currentTime / status.duration * 100) : 0}%` }]} />
      </Pressable>
      <Text style={styles.progress}>{formatTime(status.currentTime * 1000)} / {formatTime(status.duration * 1000)}</Text>
      <View style={styles.controls}>
        <Pressable onPress={() => skip(-10)} disabled={!status.isLoaded || status.currentTime <= 0} accessibilityRole="button" accessibilityLabel="Back 10 seconds" style={styles.skipButton}><Text style={styles.skip}>↶ 10</Text></Pressable>
        <JournalButton label={status.playing ? 'Pause' : 'Play'} onPress={togglePlayback} disabled={!status.isLoaded} />
        <Pressable onPress={() => skip(10)} disabled={!status.isLoaded || status.currentTime >= status.duration} accessibilityRole="button" accessibilityLabel="Forward 10 seconds" style={styles.skipButton}><Text style={styles.skip}>10 ↷</Text></Pressable>
      </View>
      {editing ? (
        <View style={styles.edit}>
          <TextInput accessibilityLabel="New recording name" maxLength={80} value={name} onChangeText={setName} style={styles.input} />
          <JournalButton label="Save name" onPress={rename} />
          <JournalButton label="Cancel" tone="sage" onPress={() => { setName(note.name); setEditing(false); }} />
        </View>
      ) : <JournalButton label="Rename" tone="sage" onPress={() => setEditing(true)} />}
      <View style={styles.delete}><JournalButton label="Delete" tone="soft" onPress={confirmDelete} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, paddingTop: 58, backgroundColor: '#FAF1E4', alignItems: 'center' },
  back: { alignSelf: 'flex-start', fontSize: 38, color: '#333', lineHeight: 42 },
  heading: { marginTop: 12, fontSize: 30, fontWeight: '800', textAlign: 'center', color: '#292620' },
  date: { marginTop: 6, fontSize: 16, color: '#756F62' },
  cassette: { flex: 1, justifyContent: 'center' },
  track: { alignSelf: 'stretch', height: 9, borderRadius: 5, backgroundColor: '#D8D0B8' },
  trackFill: { height: 9, borderRadius: 5, backgroundColor: '#B94D2C' },
  progress: { alignSelf: 'stretch', textAlign: 'center', fontSize: 17, color: '#686B4E', marginBottom: 20 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', alignSelf: 'stretch', marginBottom: 30 },
  skip: { fontSize: 20, color: '#292620' },
  skipButton: { backgroundColor: '#DDDEC5', padding: 14, borderRadius: 16 },
  edit: { alignSelf: 'stretch' },
  input: { backgroundColor: '#FFF', padding: 14, borderRadius: 12, marginBottom: 10 },
  delete: { alignSelf: 'stretch', marginTop: 12 },
});
