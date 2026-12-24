import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Sheet } from './Sheet';
import { Avatar, Button, Field, styles } from './ui';
import { pickPhoto, takePhoto } from '../lib/photos';
import { colors } from '../theme';

export function PlayerSheet({
  visible,
  initial,
  onClose,
  onSave,
  onDelete,
}: {
  visible: boolean;
  initial?: { name: string; photo?: string };
  onClose: () => void;
  onSave: (name: string, photo?: string) => void;
  onDelete?: () => void;
}) {
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState<string | undefined>();

  useEffect(() => {
    if (visible) {
      setName(initial?.name ?? '');
      setPhoto(initial?.photo);
    }
  }, [visible, initial]);

  const save = () => {
    if (!name.trim()) return;
    onSave(name.trim(), photo);
    onClose();
  };

  return (
    <Sheet visible={visible} title={initial ? 'Edytuj gracza' : 'Nowy gracz'} onClose={onClose}>
      <View style={{ alignItems: 'center', marginBottom: 16 }}>
        <Avatar name={name || '?'} photo={photo} size={110} />
        <View style={[styles.row, { gap: 8, marginTop: 12 }]}>
          <Button small variant="secondary" title="📷 Zrób zdjęcie" onPress={async () => {
            const p = await takePhoto();
            if (p) setPhoto(p);
          }} />
          <Button small variant="secondary" title="🖼 Z galerii" onPress={async () => {
            const p = await pickPhoto();
            if (p) setPhoto(p);
          }} />
          {photo ? (
            <Button small variant="ghost" title="Usuń" onPress={() => setPhoto(undefined)} />
          ) : null}
        </View>
      </View>
      <Field
        label="Nazwa gracza"
        value={name}
        onChangeText={setName}
        placeholder="np. Marek"
        autoFocus={!initial}
        returnKeyType="done"
        onSubmitEditing={save}
      />
      <Button title="Zapisz" onPress={save} disabled={!name.trim()} />
      {onDelete ? (
        <>
          <View style={{ height: 10 }} />
          <Button variant="danger" title="Usuń gracza" onPress={onDelete} />
          <Text style={[styles.muted, { marginTop: 8, fontSize: 12, color: colors.muted }]}>
            Historia gier i statystyki tego gracza zostaną zachowane.
          </Text>
        </>
      ) : null}
    </Sheet>
  );
}
