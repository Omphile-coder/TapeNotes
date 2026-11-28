import { useCallback, useState } from 'react';
import { Alert, Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Cassette from './src/components/Cassette';
import JournalButton from './src/components/JournalButton';
import { formatTime, loadNotes, type VoiceNote } from './src/notes';

// The journal lists saved recordings and opens the recorder or player.
export default function App() {
  const insets = useSafeAreaInsets();
  const [notes, setNotes] = useState<VoiceNote[]>([]);
  const [search, setSearch] = useState('');

  // Refresh after returning from a recording, rename, or delete.
  useFocusEffect(useCallback(() => {
    try {
      setNotes(loadNotes());
    } catch {
      Alert.alert('Could not load notes', 'Please restart the app.');
    }
  }, []));

  const visible = notes.filter((note) => note.name.toLowerCase().includes(search.trim().toLowerCase()));
  const groups = new Map<string, VoiceNote[]>();
  for (const note of visible) {
    const day = new Date(note.createdAt).toDateString();
    groups.set(day, [...(groups.get(day) ?? []), note]);
  }
  const sections = Array.from(groups, ([day, data]) => ({ day, data }));

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 20 }]}>
      <View style={styles.header}>
        <Cassette />
        <Text style={styles.title}>Tape Notes</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Help" style={styles.help} onPress={() => Alert.alert('Tape Notes', 'Record, then open a note to play, rename or delete it. Recordings and names stay on this device and work offline. For support, contact the person who provided the app.')}>
          <Text style={styles.helpText}>?</Text>
          <Text>Help</Text>
        </Pressable>
      </View>
      <TextInput accessibilityLabel="Search notes by name" placeholder="⌕  Search by name" placeholderTextColor="#756F62" autoCapitalize="none" value={search} onChangeText={setSearch} style={styles.input} />
      {search.length > 0 && <Text onPress={() => setSearch('')} accessibilityRole="button" style={styles.clear}>Clear search</Text>}
      <SectionList
        sections={sections}
        keyExtractor={(note) => note.id}
        ListEmptyComponent={<Text style={styles.empty}>{search ? 'No matching notes' : 'No recordings yet. Tap New recording to begin.'}</Text>}
        renderSectionHeader={({ section }) => {
          const today = new Date();
          const yesterday = new Date(today);
          yesterday.setDate(today.getDate() - 1);
          const label = section.day === today.toDateString() ? 'Today' : section.day === yesterday.toDateString() ? 'Yesterday' : section.day;
          return <Text style={styles.day}>{label}</Text>;
        }}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" accessibilityLabel={`Open ${item.name}`} onPress={() => router.push({ pathname: '/note/[id]', params: { id: item.id } })} style={styles.note}>
            <Cassette color={['#C65B38', '#8B9874', '#DBA438'][notes.indexOf(item) % 3]} />
            <View style={styles.noteDetails}>
              <Text style={styles.noteTitle} numberOfLines={2} ellipsizeMode="tail">{item.name}</Text>
              <Text style={styles.meta}>{formatTime(item.durationMillis)} · {new Date(item.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</Text>
            </View>
            <Text style={styles.play}>▶</Text>
          </Pressable>
        )}
      />
      <JournalButton label="New recording" onPress={() => router.push('/record')} />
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
  clear: { color: '#A8492D', marginBottom: 8, alignSelf: 'flex-end' },
  empty: { textAlign: 'center', marginTop: 30, color: '#666' },
  day: { alignSelf: 'flex-start', backgroundColor: '#F0D5AF', color: '#292620', paddingHorizontal: 12, paddingVertical: 5, fontSize: 18, fontWeight: '700', marginVertical: 12 },
  note: { backgroundColor: '#FFF9EF', borderColor: '#E8D8C2', borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  noteDetails: { flex: 1 },
  noteTitle: { fontSize: 17, fontWeight: '700', color: '#292620' },
  meta: { color: '#756F62', marginTop: 4 },
  play: { color: '#B94D2C', fontSize: 23 },
});
