import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Sheet } from './Sheet';
import { Button, Field, styles } from './ui';
import { formatMoney, moneyToInput, parseMoney } from '../lib/money';
import type { Money } from '../types';
import { colors, radius } from '../theme';

/** Panel do wpisania kwoty (wpłata, dokupienie, wypłata na koniec). */
export function AmountSheet({
  visible,
  title,
  subtitle,
  initial,
  quick = [],
  allowZero,
  confirmLabel = 'Zapisz',
  onClose,
  onSave,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  initial?: Money;
  quick?: Money[];
  allowZero?: boolean;
  confirmLabel?: string;
  onClose: () => void;
  onSave: (amount: Money) => void;
}) {
  const [text, setText] = useState('');
  useEffect(() => {
    if (visible) setText(initial != null ? moneyToInput(initial) : '');
  }, [visible, initial]);

  const value = parseMoney(text);
  const valid = value != null && (allowZero ? value >= 0 : value > 0);

  const save = () => {
    if (!valid || value == null) return;
    onSave(value);
    onClose();
  };

  return (
    <Sheet visible={visible} title={title} onClose={onClose}>
      {subtitle ? <Text style={[styles.muted, { marginBottom: 12 }]}>{subtitle}</Text> : null}
      <Field
        label="Kwota (zł)"
        value={text}
        onChangeText={setText}
        keyboardType="decimal-pad"
        placeholder="0"
        autoFocus
        style={{ fontSize: 28, fontWeight: '700' }}
        returnKeyType="done"
        onSubmitEditing={save}
      />
      {quick.length > 0 ? (
        <View style={[styles.row, { flexWrap: 'wrap', gap: 8, marginBottom: 16 }]}>
          {[...new Set(quick)].filter((q) => (allowZero ? q >= 0 : q > 0)).map((q) => (
            <Pressable
              key={q}
              onPress={() => setText(moneyToInput(q))}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 14,
                borderRadius: radius.sm,
                backgroundColor: colors.surface2,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text style={{ color: colors.text, fontWeight: '600' }}>{formatMoney(q)}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <Button title={confirmLabel} onPress={save} disabled={!valid} />
    </Sheet>
  );
}
