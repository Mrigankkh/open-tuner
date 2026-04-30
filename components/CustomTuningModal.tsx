import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StringNote, Tuning } from '../constants/tunings';
import { NOTE_NAMES, NoteName } from '../utils/noteUtils';

interface Props {
  visible: boolean;
  initialTuning?: Tuning;
  onSave: (tuning: Tuning) => void;
  onCancel: () => void;
}

const OCTAVES = [1, 2, 3, 4, 5];

const DEFAULT_STRINGS: StringNote[] = [
  { note: 'E', octave: 2 },
  { note: 'A', octave: 2 },
  { note: 'D', octave: 3 },
  { note: 'G', octave: 3 },
  { note: 'B', octave: 3 },
  { note: 'E', octave: 4 },
];

function NoteOctavePicker({
  value,
  onChange,
  stringIndex,
}: {
  value: StringNote;
  onChange: (v: StringNote) => void;
  stringIndex: number;
}) {
  const stringNum = 6 - stringIndex;
  return (
    <View style={styles.pickerRow}>
      <Text style={styles.pickerLabel}>String {stringNum}</Text>

      {/* Note picker */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.noteList}
      >
        {NOTE_NAMES.map((n) => (
          <TouchableOpacity
            key={n}
            style={[styles.noteChip, value.note === n && styles.noteChipActive]}
            onPress={() => onChange({ ...value, note: n as NoteName })}
            activeOpacity={0.7}
          >
            <Text style={[styles.noteChipText, value.note === n && styles.noteChipTextActive]}>
              {n}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Octave picker */}
      <View style={styles.octaveRow}>
        {OCTAVES.map((o) => (
          <TouchableOpacity
            key={o}
            style={[styles.octaveChip, value.octave === o && styles.octaveChipActive]}
            onPress={() => onChange({ ...value, octave: o })}
            activeOpacity={0.7}
          >
            <Text style={[styles.octaveChipText, value.octave === o && styles.octaveChipTextActive]}>
              {o}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export function CustomTuningModal({ visible, initialTuning, onSave, onCancel }: Props) {
  const [name, setName] = useState('My Tuning');
  const [strings, setStrings] = useState<StringNote[]>([...DEFAULT_STRINGS]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setName(initialTuning?.name ?? 'My Tuning');
      setStrings(initialTuning ? [...initialTuning.strings] : [...DEFAULT_STRINGS]);
      setError('');
    }
  }, [visible, initialTuning]);

  const updateString = (i: number, val: StringNote) => {
    const next = [...strings];
    next[i] = val;
    setStrings(next);
  };

  const handleSave = () => {
    if (!name.trim()) {
      setError('Please enter a tuning name.');
      return;
    }
    const id = initialTuning?.id ?? `custom-${Date.now()}`;
    onSave({
      id,
      name: name.trim(),
      strings: strings as Tuning['strings'],
      custom: true,
    });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.sheetWrapper}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>{initialTuning ? 'Edit Tuning' : 'New Custom Tuning'}</Text>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Name field */}
            <View style={styles.nameRow}>
              <Text style={styles.fieldLabel}>Name</Text>
              <TextInput
                style={[styles.nameInput, error ? styles.nameInputError : null]}
                value={name}
                onChangeText={(t) => {
                  setName(t);
                  setError('');
                }}
                placeholder="e.g. Open E"
                placeholderTextColor="#444"
                maxLength={40}
                returnKeyType="done"
              />
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>

            <Text style={styles.sectionLabel}>Strings (6 = lowest)</Text>
            {strings.map((s, i) => (
              <NoteOctavePicker key={i} value={s} onChange={(v) => updateString(i, v)} stringIndex={i} />
            ))}
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel} activeOpacity={0.8}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.8}>
              <Text style={styles.saveBtnText}>Save Tuning</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheetWrapper: {
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#111',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#333',
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#e2e8f0',
    textAlign: 'center',
    paddingVertical: 10,
    letterSpacing: 0.3,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  nameRow: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  nameInput: {
    backgroundColor: '#1a1a1a',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#2a2a2a',
    color: '#e2e8f0',
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  nameInputError: {
    borderColor: '#f87171',
  },
  errorText: {
    color: '#f87171',
    fontSize: 12,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#555',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 4,
  },
  pickerRow: {
    backgroundColor: '#1a1a1a',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2a2a2a',
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 8,
  },
  pickerLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#777',
  },
  noteList: {
    flexDirection: 'row',
    gap: 6,
    paddingRight: 4,
  },
  noteChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#242424',
    borderWidth: 1,
    borderColor: '#333',
  },
  noteChipActive: {
    backgroundColor: '#0d2e1a',
    borderColor: '#4ade80',
  },
  noteChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
  },
  noteChipTextActive: {
    color: '#4ade80',
  },
  octaveRow: {
    flexDirection: 'row',
    gap: 6,
  },
  octaveChip: {
    width: 34,
    height: 28,
    borderRadius: 7,
    backgroundColor: '#242424',
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  octaveChipActive: {
    backgroundColor: '#1a1a3e',
    borderColor: '#818cf8',
  },
  octaveChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#777',
  },
  octaveChipTextActive: {
    color: '#818cf8',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 36,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  cancelBtnText: {
    color: '#888',
    fontSize: 15,
    fontWeight: '600',
  },
  saveBtn: {
    flex: 2,
    backgroundColor: '#0d2e1a',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#4ade80',
  },
  saveBtnText: {
    color: '#4ade80',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
