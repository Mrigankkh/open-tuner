import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { StringNote } from '../constants/tunings';

const headstockImage = require('../assets/headstock.jpeg');

// Resolve source dimensions once at module load — gives exact w/h for the asset
const IMG_SRC = Image.resolveAssetSource(headstockImage);
const SRC_ASPECT = IMG_SRC.width / IMG_SRC.height; // width ÷ height (< 1 = portrait)

interface Props {
  strings: [StringNote, StringNote, StringNote, StringNote, StringNote, StringNote];
  activeIndex: number;
  lockedIndex: number | null;
  inTune: boolean;
  hasPitch: boolean;
  frozen: boolean;
  onSelect: (index: number) => void;
}

const BTN_D  = 52;  // button diameter
const H_GAP  = 8;   // gap between button edge and image side edge

/*
 Fractional vertical positions of each button row within the rendered image.
 These are tuned to land on the three rows of tuning-peg buttons in the photo.
 Adjust if the specific photo crops differently.
*/
const FRACS = [0.24, 0.51, 0.77] as const;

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

export function FretboardSelector({
  strings,
  activeIndex,
  frozen,
  onSelect,
}: Props) {
  const { width: W, height: H } = useWindowDimensions();

  /*
   Compute the tightest image size that:
     • stays within 60 % of screen width
     • stays within 46 % of screen height
   while preserving the source aspect ratio.
  */
  const maxW = Math.round(W * 0.60);
  const maxH = Math.round(H * 0.46);

  let imgW: number;
  let imgH: number;

  if (maxW / SRC_ASPECT <= maxH) {
    // width is the binding constraint
    imgW = maxW;
    imgH = Math.round(imgW / SRC_ASPECT);
  } else {
    // height is the binding constraint
    imgH = maxH;
    imgW = Math.round(imgH * SRC_ASPECT);
  }

  // Total container width: image + button columns on each side
  const containerW = imgW + 2 * (BTN_D + H_GAP);

  return (
    /*
     position:'relative' makes this the containing block for the absolute buttons.
     The container is sized exactly to the image so there is no extra space above
     or below the image for buttons to drift into.
    */
    <View style={[styles.container, { width: containerW, height: imgH }]}>
      {/* Headstock photo — centred between the two button columns */}
      <Image
        source={headstockImage}
        style={[styles.img, { width: imgW, height: imgH }]}
        resizeMode="contain"
      />

      {/* Left column: strings 6 (0), 5 (1), 4 (2) */}
      {([0, 1, 2] as const).map((i) => (
        <View
          key={i}
          style={[
            styles.btnWrap,
            {
              left: 0,
              top: Math.round(FRACS[i] * imgH) - BTN_D / 2,
            },
          ]}
        >
          <StringButton
            sn={strings[i]}
            stringNum={6 - i}
            isActive={i === activeIndex}
            frozen={frozen}
            onPress={() => onSelect(i)}
          />
        </View>
      ))}

      {/* Right column: strings 3 (3), 2 (4), 1 (5) */}
      {([3, 4, 5] as const).map((i) => (
        <View
          key={i}
          style={[
            styles.btnWrap,
            {
              right: 0,
              top: Math.round(FRACS[i - 3] * imgH) - BTN_D / 2,
            },
          ]}
        >
          <StringButton
            sn={strings[i]}
            stringNum={6 - i}
            isActive={i === activeIndex}
            frozen={frozen}
            onPress={() => onSelect(i)}
          />
        </View>
      ))}
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignSelf: 'center',
    backgroundColor: '#0d0d0d', // hides transparent/checkerboard areas in the photo
  },

  img: {
    position: 'absolute',
    // centre horizontally between the two button columns
    left: BTN_D + H_GAP,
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
