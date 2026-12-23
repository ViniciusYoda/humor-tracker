import { useEffect } from 'react';
import { Inter_800ExtraBold, Inter_500Medium_Italic, Inter_400Regular, useFonts } from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-get-random-values';

import { AppRoutes } from './Routes';


void SplashScreen.preventAutoHideAsync().catch(error => {
  console.error('Failed to keep the splash screen visible.', error);
});

export default function App() {
  const [loaded, err] = useFonts({
    extraBold: Inter_800ExtraBold,
    mediumItalic: Inter_500Medium_Italic,
    regular: Inter_400Regular
  });

  useEffect(() => {
    if (loaded || err) {
      void SplashScreen.hideAsync().catch(error => {
        console.error('Failed to hide the splash screen.', error);
      });
    }
  }, [loaded, err]);

  useEffect(() => {
    if (err) console.error('Failed to load app fonts.', err);
  }, [err]);

  if (!loaded && !err) {
    return null;
  }


  return (
    <AppRoutes />
  );
}
