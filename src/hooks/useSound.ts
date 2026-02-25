// Core
import { useCallback, useEffect, useRef } from 'react';
import { Audio, AVPlaybackSource } from 'expo-av';
import { Vibration } from 'react-native';

// Types
import { SoundId } from '@/types/models';

// Assets
import beep from '../../assets/sounds/beep.wav';
import bell from '../../assets/sounds/bell.wav';
import boxingGong from '../../assets/sounds/boxing-gong.mp3';
import chime from '../../assets/sounds/chime.wav';
import gong from '../../assets/sounds/gong.wav';
import tick from '../../assets/sounds/tick.wav';
import classicGong from '../../assets/sounds/the-sound-of-a-gong.mp3';

const SOUND_ASSETS: Record<SoundId, AVPlaybackSource> = {
  'boxing-gong': boxingGong,
  'classic-gong': classicGong,
  gong,
  beep,
  bell,
  tick,
  chime,
};

export const soundOptions: { id: SoundId; label: string }[] = [
  { id: 'boxing-gong', label: 'Boxing Gong (Default)' },
  { id: 'classic-gong', label: 'Classic Gong' },
  { id: 'gong', label: 'Gong (Legacy)' },
  { id: 'beep', label: 'Beep' },
  { id: 'bell', label: 'Bell' },
  { id: 'tick', label: 'Tick' },
  { id: 'chime', label: 'Chime' },
];

export const useSound = () => {
  const soundsRef = useRef<Partial<Record<SoundId, Audio.Sound>>>({});

  useEffect(() => {
    let mounted = true;

    const prepare = async () => {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });

      const entries = await Promise.all(
        Object.entries(SOUND_ASSETS).map(async ([id, source]) => {
          const { sound } = await Audio.Sound.createAsync(source);
          return [id as SoundId, sound] as const;
        }),
      );

      if (!mounted) {
        await Promise.all(entries.map(([, sound]) => sound.unloadAsync()));
        return;
      }

      soundsRef.current = Object.fromEntries(entries);
    };

    void prepare();

    return () => {
      mounted = false;
      void Promise.all(
        Object.values(soundsRef.current).map(async (sound) => {
          if (!sound) {
            return;
          }
          await sound.unloadAsync();
        }),
      );
    };
  }, []);

  const play = useCallback(async (soundId: SoundId, options?: { vibrate?: boolean }) => {
    if (options?.vibrate !== false) {
      Vibration.vibrate(180);
    }

    const prepared = soundsRef.current[soundId];
    if (prepared) {
      await prepared.stopAsync();
      await prepared.setPositionAsync(0);
      await prepared.playAsync();
      return;
    }

    const source = SOUND_ASSETS[soundId];
    const { sound } = await Audio.Sound.createAsync(source);
    await sound.playAsync();

    sound.setOnPlaybackStatusUpdate((status) => {
      if ('didJustFinish' in status && status.didJustFinish) {
        void sound.unloadAsync();
      }
    });
  }, []);

  return {
    play,
    soundOptions,
  };
};
