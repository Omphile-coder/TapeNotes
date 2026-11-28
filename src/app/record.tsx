import { useEffect, useState } from 'react';
import { Alert, BackHandler, StyleSheet, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import Cassette from '../components/Cassette';
import JournalButton from '../components/JournalButton';
import SoundLevels from '../components/SoundLevels';
import { formatTime, loadNotes, saveNotes, type VoiceNote } from '../notes';

// The recording screen keeps the live recorder separate from the note list.
export default function RecordScreen() {
  const insets = useSafeAreaInsets();
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, directory: 'document', isMeteringEnabled: true });
  const status = useAudioRecorderState(recorder);
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false);

  // Start recording after the device grants microphone access.
  async function start() {
    if (busy || status.isRecording) return;
    setBusy(true);
    try {
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Microphone needed', 'Allow microphone access in device settings.');
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      Alert.alert('Recording failed', 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  // Stop and store the new recording before opening its player.
  async function stop() {
    if (busy || (!status.isRecording && !paused)) return;
    setBusy(true);
    try {
      const durationMillis = status.durationMillis;
      await recorder.stop();
      setPaused(false);
      if (!recorder.uri || durationMillis <= 0) throw new Error('Empty recording');
      const createdAt = new Date().toISOString();
      const note: VoiceNote = {
        id: `${Date.now()}-${Math.random()}`,
        name: `Voice note ${new Date(createdAt).toLocaleString()}`,
        uri: recorder.uri, createdAt, durationMillis,
      };
      saveNotes([note, ...loadNotes()]);
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      router.replace({ pathname: '/note/[id]', params: { id: note.id } });
    } catch {
      Alert.alert('Could not save recording', 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  // Pause or continue the current recording without making a new file.
  function togglePause() {
    if (paused) {
      recorder.record();
      setPaused(false);
    } else if (status.isRecording) {
      recorder.pause();
      setPaused(true);
    }
  }

  // Keep an active recording from being lost through the back button.
  function goBack() {
    if (!status.isRecording && !paused) {
      router.back();
      return;
    }
    Alert.alert('Recording in progress', 'Save this recording before leaving.', [
      { text: 'Keep recording', style: 'cancel' },
      { text: 'Stop and save', onPress: stop },
    ]);
  }

  // The Android system back button follows the same recording safeguard.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      goBack();
      return true;
    });
    return () => subscription.remove();
  });

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 20 }]}>
      <Stack.Screen options={{ gestureEnabled: false }} />
      <Text onPress={goBack} accessibilityRole="button" style={styles.back}>‹</Text>
      <Text style={styles.heading}>Recording</Text>
      <Text style={styles.live}>{paused ? 'Paused' : status.isRecording ? '● Live' : 'Ready to record'}</Text>
      <Text style={styles.timer}>{formatTime(status.durationMillis)}</Text>
      <View style={styles.cassette}>
        <Cassette large />
        <SoundLevels metering={status.metering} />
      </View>
      <View style={styles.actions}>
        {(status.isRecording || paused) && <JournalButton label={paused ? 'Resume' : 'Pause'} tone="sage" onPress={togglePause} disabled={busy} />}
        <JournalButton label={status.isRecording || paused ? 'Stop and save' : 'Start recording'} onPress={status.isRecording || paused ? stop : start} disabled={busy} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, paddingTop: 58, backgroundColor: '#FAF1E4', alignItems: 'center' },
  back: { alignSelf: 'flex-start', fontSize: 38, color: '#333', lineHeight: 42 },
  heading: { fontSize: 28, fontWeight: '700', color: '#292620' },
  live: { marginTop: 50, backgroundColor: '#E3E1CA', padding: 12, borderRadius: 20, color: '#686B4E' },
  timer: { marginTop: 25, fontSize: 72, fontWeight: '900', color: '#B94D2C' },
  cassette: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 26 },
  actions: { alignSelf: 'stretch', marginBottom: 35, gap: 12 },
});
