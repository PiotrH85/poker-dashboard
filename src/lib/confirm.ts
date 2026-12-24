import { Alert, Platform } from 'react-native';

/** Alert/potwierdzenie działające też w przeglądarce (Alert z przyciskami nie działa na web). */
export function confirmAlert(
  title: string,
  message: string,
  onConfirm?: () => void,
  confirmLabel = 'OK',
  destructive = false,
) {
  if (Platform.OS === 'web') {
    if (!onConfirm) {
      window.alert(`${title}\n\n${message}`);
      return;
    }
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  if (!onConfirm) {
    Alert.alert(title, message);
    return;
  }
  Alert.alert(title, message, [
    { text: 'Anuluj', style: 'cancel' },
    { text: confirmLabel, style: destructive ? 'destructive' : 'default', onPress: onConfirm },
  ]);
}
