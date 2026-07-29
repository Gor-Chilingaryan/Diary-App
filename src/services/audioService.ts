import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

const VOICE_NOTES_DIR = `${FileSystem.documentDirectory}voice-notes/`;

async function ensureVoiceNotesDir(): Promise<void> {
  const info = await FileSystem.getInfoAsync(VOICE_NOTES_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(VOICE_NOTES_DIR, { intermediates: true });
  }
}

export async function requestAudioPermissions(): Promise<boolean> {
  const { status } = await Audio.requestPermissionsAsync();
  return status === 'granted';
}

export async function startRecording(): Promise<Audio.Recording> {
  await Audio.setAudioModeAsync({
    allowsRecordingIOS: true,
    playsInSilentModeIOS: true,
  });

  const recording = new Audio.Recording();
  await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
  await recording.startAsync();
  return recording;
}

// Stops the recording and moves the temp file into persistent app storage.
// Returns the final uri and duration (ms), or null if something went wrong.
export async function stopRecording(
  recording: Audio.Recording,
): Promise<{ uri: string; durationMs: number } | null> {
  try {
    await recording.stopAndUnloadAsync();
    await Audio.setAudioModeAsync({ allowsRecordingIOS: false });

    const status = await recording.getStatusAsync();
    const tempUri = recording.getURI();
    if (!tempUri) return null;

    await ensureVoiceNotesDir();
    const fileName = `note-${Date.now()}.m4a`;
    const finalUri = `${VOICE_NOTES_DIR}${fileName}`;
    await FileSystem.moveAsync({ from: tempUri, to: finalUri });

    return { uri: finalUri, durationMs: status.durationMillis ?? 0 };
  } catch (error) {
    console.warn('Failed to stop/save recording', error);
    return null;
  }
}

export async function deleteVoiceNote(uri?: string): Promise<void> {
  if (!uri) return;
  try {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch (error) {
    console.warn('Failed to delete voice note file', error);
  }
}

export async function createPlaybackSound(uri: string): Promise<Audio.Sound> {
  await Audio.setAudioModeAsync({
    allowsRecordingIOS: false,
    playsInSilentModeIOS: true,
  });
  const { sound } = await Audio.Sound.createAsync({ uri });
  return sound;
}

export function formatDurationLabel(durationMs?: number): string {
  if (!durationMs || durationMs <= 0) return '0:00';
  const totalSeconds = Math.round(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
