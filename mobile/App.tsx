import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/presentation/navigation/AppNavigator';
import { useThemeStore } from './src/presentation/stores';

export default function App() {
  const { mode } = useThemeStore();

  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <AppNavigator />
    </>
  );
}
