import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { PRESET_TUNINGS, Tuning } from '../constants/tunings';

interface Props {
  tunings: Tuning[];
  selected: Tuning;
  onSelect: (t: Tuning) => void;
  onRequestNewCustom: () => void;
  onRequestDeleteCustom: (id: string) => void;
}

export function TuningSelector({
  tunings,
  selected,
  onSelect,
  onRequestNewCustom,
  onRequestDeleteCustom,
}: Props) {
  const [open, setOpen] = useState(false);

  const allTunings = [...PRESET_TUNINGS, ...tunings.filter((t) => t.custom)];

  const handleSelect = (t: Tuning) => {
    onSelect(t);
    setOpen(false);
  };

  return (
    <>
      <TouchableOpacity style={styles.trigger} onPress={() => setOpen(true)} activeOpacity={0.8}>
        <Text style={styles.triggerLabel}>TUNING</Text>
        <Text style={styles.triggerName} numberOfLines={1}>
          {selected.name}
        </Text>
        <Text style={styles.chevron}>▾</Text>
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>Select Tuning</Text>

          <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
            {allTunings.map((t) => {
              const isActive = t.id === selected.id;
              return (
                <View key={t.id} style={styles.row}>
                  <TouchableOpacity
                    style={[styles.item, isActive && styles.itemActive]}
                    onPress={() => handleSelect(t)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.itemName, isActive && styles.itemNameActive]}>
                      {t.name}
                    </Text>
                    <Text style={styles.itemNotes}>
                      {t.strings.map((s) => s.note).join(' ')}
                    </Text>
                  </TouchableOpacity>
                  {t.custom && (
                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() => {
                        onRequestDeleteCustom(t.id);
                        if (isActive) handleSelect(PRESET_TUNINGS[0]);
                      }}
                      hitSlop={8}
                    >
                      <Text style={styles.deleteBtnText}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </ScrollView>

          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => {
              setOpen(false);
              onRequestNewCustom();
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.addBtnText}>+ New Custom Tuning</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  triggerLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#555',
    letterSpacing: 1.2,
  },
  triggerName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#e2e8f0',
  },
  chevron: {
    fontSize: 16,
    color: '#666',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    backgroundColor: '#111',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 36,
    maxHeight: '70%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#333',
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#e2e8f0',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  item: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: '#2a2a2a',
  },
  itemActive: {
    backgroundColor: '#0d2e1a',
    borderColor: '#4ade80',
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ccc',
  },
  itemNameActive: {
    color: '#4ade80',
  },
  itemNotes: {
    fontSize: 12,
    color: '#555',
    marginTop: 2,
    letterSpacing: 2,
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2a1010',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#5a2020',
  },
  deleteBtnText: {
    color: '#f87171',
    fontSize: 12,
    fontWeight: '700',
  },
  addBtn: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: '#0d2e1a',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#4ade80',
  },
  addBtnText: {
    color: '#4ade80',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
