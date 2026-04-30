import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { StringNote } from '../constants/tunings';

const headstockImage = require('../assets/headstock.png');

interface Props {
  strings: [StringNote, StringNote, StringNote, StringNote, StringNote, StringNote];
  activeIndex: number;
  lockedIndex: number | null;
  inTune: boolean;
  hasPitch: boolean;
  frozen: boolean;
  onSelect: (index: number) => void;
}

const BTN_D   = 52;
const BTN_GAP = 6; // horizontal gap between button and image edge
const IMG_W   = 250;
const IMG_H   = 465; // maintains 317:589 source aspect ratio

const STRING_POSITIONS = [
  { string: 6, side: 'left',  top: '20%' },
  { string: 5, side: 'left',  top: '39%' },
  { string: 4, side: 'left',  top: '58%' },
  { string: 3, side: 'right', top: '20%' },
  { string: 2, side: 'right', top: '39%' },
  { string: 1, side: 'right', top: '58%' },
] as const;

// ─── Button ───────────────────────────────────────────────────────────────────

interface BtnProps {
  sn: StringNote;
  stringNum: number;
  isActive: boolean;
  frozen: boolean;
  onPress: () => void;
}

function StringButton({ sn, stringNum, isActive, frozen, onPress }: BtnProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.btn,
        isActive ? styles.btnActive : styles.btnInactive,
        frozen && isActive && { opacity: 0.55 },
        pressed && { opacity: 0.75 },
      ]}
      onPress={onPress}
      accessibilityLabel={`String ${stringNum}: ${sn.note}${sn.octave}`}
      accessibilityRole="button"
    >
      <Text style={styles.btnNum}>{stringNum}</Text>
      <Text style={styles.btnNote}>{sn.note}</Text>
    </Pressable>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function FretboardSelector({ strings, activeIndex, frozen, onSelect }: Props) {
  return (
    <View style={styles.container}>
      <Image
        source={headstockImage}
        style={styles.img}
        resizeMode="contain"
      />

      {STRING_POSITIONS.map(({ string: stringNum, side, top }) => {
        const index = 6 - stringNum; // string 6 → index 0, string 1 → index 5
        const topPx = parseFloat(top) / 100 * IMG_H - BTN_D / 2;
        return (
          <View
            key={stringNum}
            style={[
              styles.btnWrap,
              side === 'left' ? { left: 0 } : { right: 0 },
              { top: topPx },
            ]}
          >
            <StringButton
              sn={strings[index]}
              stringNum={stringNum}
              isActive={index === activeIndex}
              frozen={frozen}
              onPress={() => onSelect(index)}
            />
          </View>
        );
      })}
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    width: IMG_W + 2 * (BTN_D + BTN_GAP),
    height: IMG_H,
    alignSelf: 'center',
  },

  img: {
    position: 'absolute',
    left: BTN_D + BTN_GAP,
    width: IMG_W,
    height: IMG_H,
  },

  btnWrap: {
    position: 'absolute',
    width: BTN_D,
    height: BTN_D,
  },

  btn: {
    width: BTN_D,
    height: BTN_D,
    borderRadius: BTN_D / 2,
    backgroundColor: '#1e1e1e',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  btnActive: {
    borderColor: '#4CAF50',
    borderWidth: 2.5,
    backgroundColor: '#0d1f0d',
  },
  btnInactive: {
    borderColor: '#383838',
  },

  btnNum: {
    fontSize: 9,
    fontWeight: '600',
    color: '#777',
    letterSpacing: 0.3,
    lineHeight: 11,
  },
  btnNote: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.3,
    lineHeight: 21,
  },
});
