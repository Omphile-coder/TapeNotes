import { Stack } from 'expo-router';

// Stack keeps the screen structure ready for the journal, recorder, and player.
export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
