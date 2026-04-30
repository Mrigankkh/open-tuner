import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

import { CustomTuningModal } from './components/CustomTuningModal';
import { FretboardSelector } from './components/FretboardSelector';
import { TuningNeedle } from './components/TuningNeedle';
import { TuningSelector } from './components/TuningSelector';
import { PRESET_TUNINGS, Tuning } from './constants/tunings';
import { useAutoStringDetect } from './hooks/useAutoStringDetect';
import { useCustomTunings } from './hooks/useCustomTunings';
import { usePitchDetector } from './hooks/usePitchDetector';
import { centsFromTarget, clampCents, frequencyToNote } from './utils/noteUtils';

const IN_TUNE_THRESHOLD = 5; // cents
const CENTS_HISTORY_SIZE = 4;

// ─── Bottom nav tab definition ───────────────────────────────────────────────

const NAV_TABS = ['Tunings', 'Tools', 'Settings', 'Profile'] as const;
type NavTab = (typeof NAV_TABS)[number];

const TAB_ICONS: Record<NavTab, string> = {
  Tunings:  '♬',
  Tools:    '⚙',
  Settings: '≡',
  Profile:  '◯',
};

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  // Listening is always active (auto-starts like GuitarTuna)
  const [isListening, setIsListening] = useState(true);
  const [selectedTuning, setSelectedTuning] = useState<Tuning>(PRESET_TUNINGS[0]);
  // null = auto-detect mode; number = user-locked to that string index
  const [lockedIndex, setLockedIndex] = useState<number | null>(null);
  // Whether AUTO string detection is enabled
  const [isAutoMode, setIsAutoMode] = useState(true);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [activeNavTab, setActiveNavTab] = useState<NavTab>('Tunings');

  const { customTunings, saveTuning, deleteTuning } = useCustomTunings();
  const pitchResult = usePitchDetector(isListening);
  const autoIndex = useAutoStringDetect(pitchResult, selectedTuning);

  // When AUTO is on: always follow auto-detect.
  // When AUTO is off: respect locked index (or fall back to auto-detect).
  const activeStringIndex = isAutoMode ? autoIndex : (lockedIndex ?? autoIndex);

  const hasPitch = pitchResult !== null;
  const frozen = pitchResult?.frozen ?? false;

  // ── String tap: locks to string and disables AUTO ────────────────────────
  const handleStringTap = useCallback(
    (index: number) => {
      if (!isAutoMode && lockedIndex === index) {
        // Tapping the already-locked string → unlock and re-enable AUTO
        setLockedIndex(null);
        setIsAutoMode(true);
      } else {
        setLockedIndex(index);
        setIsAutoMode(false);
      }
    },
    [isAutoMode, lockedIndex],
  );

  const handleAutoToggle = useCallback((value: boolean) => {
    setIsAutoMode(value);
    if (value) setLockedIndex(null);
  }, []);

  const handleStartOver = useCallback(() => {
    setLockedIndex(null);
    setIsAutoMode(true);
  }, []);

  // ── Rolling average history for needle smoothing ─────────────────────────
  const centsHistoryRef = useRef<number[]>([]);
  const lastTargetKeyRef = useRef('');

  useEffect(() => {
    const key = `${selectedTuning.id}:${activeStringIndex}`;
    if (key !== lastTargetKeyRef.current) {
      lastTargetKeyRef.current = key;
      centsHistoryRef.current = [];
    }
    if (!pitchResult) {
      centsHistoryRef.current = [];
      return;
    }
    if (!pitchResult.frozen) {
      const target = selectedTuning.strings[activeStringIndex];
      const raw = centsFromTarget(pitchResult.frequency, target.note, target.octave);
      const h = centsHistoryRef.current;
      h.push(clampCents(raw));
      if (h.length > CENTS_HISTORY_SIZE) h.shift();
    }
  }, [pitchResult, selectedTuning, activeStringIndex]);

  // ── Derive display values ─────────────────────────────────────────────────
  const { detectedNote, cents, inTune } = useMemo(() => {
    if (!pitchResult) return { detectedNote: null, cents: null, inTune: false };

    const { frequency, frozen: fr } = pitchResult;
    const note = frequencyToNote(frequency);
    const target = selectedTuning.strings[activeStringIndex];
    const rawCents = centsFromTarget(frequency, target.note, target.octave);

    // Guard against stale history when the target string just changed
    const currentKey = `${selectedTuning.id}:${activeStringIndex}`;
    const h = currentKey === lastTargetKeyRef.current ? centsHistoryRef.current : [];
    const avgCents =
      h.length > 0
        ? clampCents(h.reduce((sum, c) => sum + c, 0) / h.length)
        : clampCents(rawCents);

    return {
      detectedNote: note,
      cents: avgCents,
      inTune: !fr && Math.abs(avgCents) <= IN_TUNE_THRESHOLD,
    };
  }, [pitchResult, selectedTuning, activeStringIndex]);

  const allTunings = useMemo(() => [...PRESET_TUNINGS, ...customTunings], [customTunings]);
  const targetString = selectedTuning.strings[activeStringIndex];

  return (
    <SafeAreaView style={styles.safe}>
      <ExpoStatusBar style="light" />

      <View style={styles.root}>
        {/* ── Header: instrument name + tuning selector + AUTO toggle ── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.instrumentRow}>
              <Text style={styles.instrumentText}>Guitar 6-string</Text>
              <Text style={styles.instrumentChevron}>›</Text>
            </View>
            <TuningSelector
              tunings={allTunings}
              selected={selectedTuning}
              onSelect={(t) => {
                setSelectedTuning(t);
                setLockedIndex(null);
                setIsAutoMode(true);
              }}
              onRequestNewCustom={() => setShowCustomModal(true)}
              onRequestDeleteCustom={(id) => {
                deleteTuning(id);
                if (selectedTuning.id === id) setSelectedTuning(PRESET_TUNINGS[0]);
              }}
            />
          </View>

          <View style={styles.autoRow}>
            <Text style={styles.autoLabel}>AUTO</Text>
            <Switch
              value={isAutoMode}
              onValueChange={handleAutoToggle}
              trackColor={{ false: '#2a2a2a', true: '#166534' }}
              thumbColor={isAutoMode ? '#4ade80' : '#555'}
              ios_backgroundColor="#2a2a2a"
            />
          </View>
        </View>

        {/* ── Target string label ── */}
        <View style={styles.targetRow}>
          <Text style={styles.targetLabel}>TARGET</Text>
          <Text style={[styles.targetNote, !isAutoMode && styles.targetNoteLocked]}>
            {targetString.note}{targetString.octave}
          </Text>
          {!isAutoMode && lockedIndex !== null && (
            <Text style={styles.lockedBadge}>LOCKED</Text>
          )}
          {inTune && (
            <View style={styles.inTunePill}>
              <Text style={styles.inTunePillText}>✓ IN TUNE</Text>
            </View>
          )}
        </View>

        {/* ── Needle area ── */}
        <TuningNeedle
          cents={cents}
          inTune={inTune}
          frozen={frozen}
          detectedNote={detectedNote}
        />

        {/* ── Headstock + string buttons ── */}
        <View style={styles.headstockSection}>
          <FretboardSelector
            strings={selectedTuning.strings}
            activeIndex={activeStringIndex}
            lockedIndex={isAutoMode ? null : lockedIndex}
            inTune={inTune}
            hasPitch={hasPitch}
            frozen={frozen}
            onSelect={handleStringTap}
          />
        </View>

        {/* ── Start Over button ── */}
        <View style={styles.startOverSection}>
          <TouchableOpacity
            style={styles.startOverBtn}
            onPress={handleStartOver}
            activeOpacity={0.8}
          >
            <Text style={styles.startOverText}>Start over</Text>
          </TouchableOpacity>
          {!isListening && (
            <TouchableOpacity
              style={styles.listenBtn}
              onPress={() => setIsListening(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.listenBtnText}>▶ Start Tuning</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ── Bottom nav ── */}
        <View style={styles.bottomNav}>
          {NAV_TABS.map((tab) => {
            const isActive = tab === activeNavTab;
            return (
              <Pressable
                key={tab}
                style={styles.navTab}
                onPress={() => setActiveNavTab(tab)}
              >
                <Text style={[styles.navIcon, isActive && styles.navActive]}>
                  {TAB_ICONS[tab]}
                </Text>
                <Text style={[styles.navLabel, isActive && styles.navActive]}>{tab}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* ── Custom tuning modal ── */}
      <CustomTuningModal
        visible={showCustomModal}
        onSave={(t) => {
          saveTuning(t);
          setSelectedTuning(t);
          setLockedIndex(null);
          setIsAutoMode(true);
          setShowCustomModal(false);
        }}
        onCancel={() => setShowCustomModal(false)}
      />
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0d0d0d',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  root: {
    flex: 1,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
  },
  headerLeft: {
    flex: 1,
    gap: 4,
  },
  instrumentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  instrumentText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#aaa',
    letterSpacing: 0.3,
  },
  instrumentChevron: {
    fontSize: 13,
    color: '#4ade80',
    fontWeight: '700',
  },
  autoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  autoLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#666',
    letterSpacing: 1.5,
  },

  // Target row
  targetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 4,
    paddingHorizontal: 16,
  },
  targetLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#444',
    letterSpacing: 1.5,
  },
  targetNote: {
    fontSize: 15,
    fontWeight: '800',
    color: '#818cf8',
    letterSpacing: 1,
  },
  targetNoteLocked: {
    color: '#a78bfa',
  },
  lockedBadge: {
    fontSize: 9,
    fontWeight: '700',
    color: '#6d5bc8',
    letterSpacing: 1.5,
    borderWidth: 1,
    borderColor: '#6d5bc8',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  inTunePill: {
    backgroundColor: '#052e16',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#4ade80',
  },
  inTunePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#4ade80',
    letterSpacing: 1.5,
  },

  // Headstock area — let it size to its content (the image + buttons)
  headstockSection: {
    alignItems: 'center',
    paddingVertical: 12,
  },

  // Start over
  startOverSection: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  startOverBtn: {
    backgroundColor: '#166534',
    borderRadius: 24,
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#4ade80',
  },
  startOverText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4ade80',
    letterSpacing: 0.5,
  },
  listenBtn: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    paddingHorizontal: 28,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  listenBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
    letterSpacing: 1,
  },

  // Bottom nav
  bottomNav: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#1a1a1a',
    backgroundColor: '#0d0d0d',
  },
  navTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    gap: 3,
  },
  navIcon: {
    fontSize: 18,
    color: '#444',
  },
  navLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#444',
    letterSpacing: 0.5,
  },
  navActive: {
    color: '#4ade80',
  },
});
