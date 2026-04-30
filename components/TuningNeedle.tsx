import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect as SvgRect, Text as SvgText } from 'react-native-svg';
import { DetectedNote } from '../utils/noteUtils';

interface Props {
  cents: number | null;
  inTune: boolean;
  frozen?: boolean;
  detectedNote?: DetectedNote | null;
}

const NEEDLE_H = 190;
const CIRCLE_R = 26;
const H_PAD = 36; // keeps circle fully on screen at ±50 cents

export function TuningNeedle({ cents, inTune, frozen = false, detectedNote }: Props) {
  const [w, setW] = useState(340);
  const posAnim = useRef(new Animated.Value(170)).current;

  useEffect(() => {
    const clamped = cents !== null ? Math.max(-50, Math.min(50, cents)) : 0;
    const travelHalf = (w - H_PAD * 2) / 2;
    const target = w / 2 + (clamped / 50) * travelHalf;
    Animated.spring(posAnim, {
      toValue: target,
      useNativeDriver: false,
      tension: 120,
      friction: 16,
    }).start();
  }, [cents, w, posAnim]);

  const opacity = frozen ? 0.55 : 1;
  const needleColor = cents === null ? '#3a3a3a' : inTune ? '#4ade80' : '#e2e8f0';
  const circleColor = cents === null ? '#444' : inTune ? '#4ade80' : '#e2e8f0';
  const circleBg = inTune ? 'rgba(74,222,128,0.14)' : '#101010';
  const noteLabel = detectedNote?.note ?? '—';

  // Both the circle and the needle line share the same X — derive both from posAnim
  const circleLeft = Animated.subtract(posAnim, CIRCLE_R);
  const needleLeft = Animated.subtract(posAnim, 1);

  // Tick mark positions (in pixels)
  const travelHalf = (w - H_PAD * 2) / 2;
  const tickCents = [-40, -20, 20, 40];
  const largeTicks = [-40, 40];

  const TICK_AREA_TOP = NEEDLE_H - 58;
  const TICK_AREA_BOT = NEEDLE_H - 38;
  const CENTER_TICK_TOP = TICK_AREA_TOP - 10;

  return (
    <View
      style={styles.container}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
    >
      {/* ── Grid + tick marks (SVG) ── */}
      <Svg width={w} height={NEEDLE_H} style={StyleSheet.absoluteFill}>
        {/* Subtle grid */}
        {Array.from({ length: Math.ceil(NEEDLE_H / 22) + 1 }, (_, i) => (
          <Line key={`h${i}`} x1={0} y1={i * 22} x2={w} y2={i * 22} stroke="#181818" strokeWidth={0.5} />
        ))}
        {Array.from({ length: Math.ceil(w / 22) + 1 }, (_, i) => (
          <Line key={`v${i}`} x1={i * 22} y1={0} x2={i * 22} y2={NEEDLE_H} stroke="#181818" strokeWidth={0.5} />
        ))}

        {/* In-tune zone — faint green band in the center */}
        <SvgRect
          x={w / 2 - 8}
          y={0}
          width={16}
          height={NEEDLE_H}
          fill="rgba(74,222,128,0.04)"
        />

        {/* Center tick (green, taller) */}
        <Line
          x1={w / 2} y1={CENTER_TICK_TOP}
          x2={w / 2} y2={TICK_AREA_BOT + 6}
          stroke="#4ade80"
          strokeWidth={2}
          strokeLinecap="round"
        />

        {/* Cent tick marks */}
        {tickCents.map((c) => {
          const x = w / 2 + (c / 50) * travelHalf;
          const isLarge = largeTicks.includes(c);
          return (
            <Line
              key={c}
              x1={x} y1={isLarge ? TICK_AREA_TOP : TICK_AREA_TOP + 7}
              x2={x} y2={TICK_AREA_BOT}
              stroke="#2e2e2e"
              strokeWidth={isLarge ? 1.5 : 1}
              strokeLinecap="round"
            />
          );
        })}

        {/* ♭ flat label (left) */}
        <SvgText x={12} y={NEEDLE_H - 10} fill="#555" fontSize={18} fontWeight="400">
          ♭
        </SvgText>

        {/* ♯ sharp label (right) */}
        <SvgText
          x={w - 12}
          y={NEEDLE_H - 10}
          fill="#555"
          fontSize={18}
          fontWeight="400"
          textAnchor="end"
        >
          ♯
        </SvgText>
      </Svg>

      {/* ── Animated needle line ── */}
      <Animated.View
        style={[
          styles.needle,
          {
            opacity,
            left: needleLeft,
            backgroundColor: needleColor,
            top: CIRCLE_R * 2 + 8,
            bottom: 42,
          },
        ]}
      />

      {/* ── Animated note circle (at top of needle) ── */}
      <Animated.View
        style={[
          styles.noteCircle,
          {
            opacity,
            left: circleLeft,
            borderColor: circleColor,
            backgroundColor: circleBg,
          },
        ]}
      >
        <Text
          style={[styles.noteText, { color: circleColor }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {noteLabel}
        </Text>
      </Animated.View>

      {/* ── Cents readout ── */}
      <View style={styles.centsRow}>
        {cents !== null ? (
          <Text style={[styles.centsValue, inTune && styles.centsInTune]}>
            {cents > 0 ? '+' : ''}
            {Math.round(cents)} ¢
          </Text>
        ) : (
          <Text style={styles.centsEmpty}>— ¢</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: NEEDLE_H,
    backgroundColor: '#0d0d0d',
    overflow: 'hidden',
    position: 'relative',
  },
  needle: {
    position: 'absolute',
    width: 2,
    borderRadius: 1,
  },
  noteCircle: {
    position: 'absolute',
    top: 5,
    width: CIRCLE_R * 2,
    height: CIRCLE_R * 2,
    borderRadius: CIRCLE_R,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteText: {
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  centsRow: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  centsValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#f87171',
    letterSpacing: 1,
  },
  centsInTune: {
    color: '#4ade80',
  },
  centsEmpty: {
    fontSize: 13,
    fontWeight: '700',
    color: '#3a3a3a',
    letterSpacing: 1,
  },
});
