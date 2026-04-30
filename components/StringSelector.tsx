import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StringNote } from '../constants/tunings';

interface Props {
  strings: StringNote[];
  activeIndex: number;
  /** index 0 = string 6 (lowest), 5 = string 1 (highest) */
  onSelect: (index: number) => void;
}

/** Visual string widths: thicker for lower strings */
const STRING_WIDTHS = [3.5, 3, 2.5, 2, 1.5, 1];

export function StringSelector({ strings, activeIndex, onSelect }: Props) {
  return (
    <View style={styles.wrapper}>
      {strings.map((sn, i) => {
        const isActive = i === activeIndex;
        const stringNum = 6 - i; // display string numbers 6→1
        return (
          <Pressable
            key={i}
            onPress={() => onSelect(i)}
            style={({ pressed }) => [
              styles.btn,
              isActive && styles.btnActive,
              pressed && styles.btnPressed,
            ]}
            accessibilityLabel={`String ${stringNum}: ${sn.note}${sn.octave}`}
            accessibilityRole="button"
          >
            {/* Simulated guitar string line */}
            <View
              style={[
                styles.stringLine,
                {
                  height: STRING_WIDTHS[i],
                  backgroundColor: isActive ? '#4ade80' : '#666',
                },
              ]}
            />
            <Text style={[styles.noteText, isActive && styles.noteActive]}>
              {sn.note}
            </Text>
            <Text style={[styles.numText, isActive && styles.numActive]}>
              {stringNum}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  btn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#1a1a1a',
    borderWidth: 1.5,
    borderColor: '#2a2a2a',
    gap: 6,
  },
  btnActive: {
    backgroundColor: '#0d2e1a',
    borderColor: '#4ade80',
  },
  btnPressed: {
    opacity: 0.7,
  },
  stringLine: {
    width: '80%',
    borderRadius: 4,
  },
  noteText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ccc',
    letterSpacing: 0.5,
  },
  noteActive: {
    color: '#4ade80',
  },
  numText: {
    fontSize: 11,
    color: '#555',
    fontWeight: '500',
  },
  numActive: {
    color: '#36b368',
  },
});
