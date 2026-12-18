import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Switch, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '../navigation';
import { useAppStore } from '../store/useAppStore';
import { useTheme, radius, shadows } from '../theme';
import type { OutfitConstraints, OutfitSuggestion, Weather, Occasion } from '../types';
import {
  COLORS,
  OCCASION_ICON,
  OCCASIONS,
  PREFERRED_STYLES,
  SLOT_LABEL,
  WEATHER_ICON,
  WEATHERS,
  slotForCategory,
} from '../lib/constants';
import { generateOutfitWithAi } from '../lib/ai';
import {
  generateLocalOutfit,
  getReplacementCandidates,
  outfitKey,
  validateGeneratedOutfit,
} from '../lib/recommend';
import { AiSetupSheet } from './AiSetupSheet';
import { AppText } from './AppText';
import { Button } from './Button';
import { Chip } from './Chip';
import { DrobeyMascot } from './DrobeyMascot';
import { EmptyState } from './EmptyState';
import { GarmentImage } from './GarmentImage';
import { InputField } from './InputField';
import { OutfitCollage } from './OutfitCollage';
import { Sheet } from './Sheet';

export function OutfitGenerator() {
  const navigation = useNavigation();
  const { colors, dark } = useTheme();
  const items = useAppStore((s) => s.items);
  const outfits = useAppStore((s) => s.outfits);
  const addOutfit = useAppStore((s) => s.addOutfit);
  const toggleOutfitFavorite = useAppStore((s) => s.toggleOutfitFavorite);
  const aiStatus = useAppStore((s) => s.aiStatus);
  const refreshAiStatus = useAppStore((s) => s.refreshAiStatus);
  const showToast = useAppStore((s) => s.showToast);

  const [occasion, setOccasion] = useState<Occasion>('Casual');
  const [weather, setWeather] = useState<Weather>('Mild');
  const [preferredStyle, setPreferredStyle] = useState('Any');
  const [preferredColors, setPreferredColors] = useState<string[]>([]);
  const [preferences, setPreferences] = useState('');

  const [result, setResult] = useState<OutfitSuggestion | null>(null);
  const [recentKeys, setRecentKeys] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'ai' | 'local' | 'warning' | 'error'; text: string } | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const [replaceId, setReplaceId] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [saveDescription, setSaveDescription] = useState('');
  const [saveFavorite, setSaveFavorite] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);

  useEffect(() => {
    void refreshAiStatus();
  }, [refreshAiStatus]);

  // Changing the brief clears an old result so it never sits under the wrong request.
  useEffect(() => {
    setResult(null);
    setSavedId(null);
    setNotice(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [occasion, weather, preferredStyle, preferredColors, preferences]);

  const constraints: OutfitConstraints = useMemo(
    () => ({ occasion, weather, preferredColors, preferredStyle, preferences: preferences.trim() }),
    [occasion, weather, preferredColors, preferredStyle, preferences],
  );

  const selectedItems = useMemo(
    () => (result ? result.itemIds.map((id) => items.find((i) => i.id === id)).filter((i): i is NonNullable<typeof i> => Boolean(i)) : []),
    [result, items],
  );
  const savedOutfit = savedId ? outfits.find((o) => o.id === savedId) : undefined;

  const togglePreferredColor = (name: string) => {
    setPreferredColors((prev) => {
      if (prev.includes(name)) return prev.filter((c) => c !== name);
      if (prev.length >= 4) {
        showToast('Pick up to four preferred colors.', 'default');
        return prev;
      }
      return [...prev, name];
    });
  };

  const runGenerate = async (again = false) => {
    if (items.length < 2) {
      showToast('Add at least two pieces before generating an outfit.', 'error');
      return;
    }
    setLoading(true);
    setNotice(null);
    setReplaceId(null);
    setSavedId(null);

    let status = useAppStore.getState().aiStatus;
    if (!status.configured) {
      await refreshAiStatus();
      status = useAppStore.getState().aiStatus;
    }

    let fallbackMessage = '';
    if (status.configured) {
      try {
        const aiResult = await generateOutfitWithAi(items, constraints);
        const check = validateGeneratedOutfit(aiResult.itemIds, items);
        if (check.valid) {
          setResult(aiResult);
          setRecentKeys((prev) => [...prev, outfitKey(aiResult.itemIds)].slice(-12));
          setNotice({ tone: 'ai', text: 'Styled by Drobey AI, using only pieces in your closet.' });
          setLoading(false);
          return;
        }
        fallbackMessage = 'Drobey AI returned a combination that did not pass the outfit checks. I used local matching instead.';
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Drobey AI could not answer right now.';
        fallbackMessage = `${message} I used local matching for this suggestion.`;
      }
    }

    const excludes = again ? recentKeys : [];
    const local = generateLocalOutfit(items, constraints, { excludeKeys: excludes });
    if (local) {
      setResult(local);
      setRecentKeys((prev) => [...prev, outfitKey(local.itemIds)].slice(-12));
      setNotice(
        fallbackMessage
          ? { tone: 'warning', text: fallbackMessage }
          : { tone: 'local', text: 'Local smart matching · AI is off, so this pick follows your wardrobe rules, not an AI model.' },
      );
    } else {
      setResult(null);
      setNotice({
        tone: 'error',
        text: 'I need at least one top and one bottom (or a dress) to build a complete outfit. Add a few more pieces and try again.',
      });
    }
    setLoading(false);
  };

  const openSaveSheet = () => {
    if (!result) return;
    setSaveName(result.title);
    setSaveDescription(result.description);
    setSaveFavorite(false);
    setSaveOpen(true);
  };

  const saveResult = () => {
    if (!result) return;
    if (!saveName.trim()) {
      showToast('Give this outfit a name first.', 'error');
      return;
    }
    const id = addOutfit({
      name: saveName.trim(),
      description: saveDescription.trim() || result.description,
      itemIds: [...result.itemIds],
      favorite: saveFavorite,
      source: result.source === 'ai' ? 'drobey' : 'manual',
      occasion,
    });
    setSavedId(id);
    setSaveOpen(false);
    showToast('Outfit saved to your collection.', 'success');
  };

  const favoriteResult = () => {
    if (!result) return;
    if (savedId) {
      toggleOutfitFavorite(savedId);
      return;
    }
    const id = addOutfit({
      name: result.title,
      description: result.description,
      itemIds: [...result.itemIds],
      favorite: true,
      source: result.source === 'ai' ? 'drobey' : 'manual',
      occasion,
    });
    setSavedId(id);
    showToast('Saved to your outfits as a favorite.', 'success');
  };

  const doReplace = (newItemId: string) => {
    if (!result || !replaceId) return;
    const nextIds = result.itemIds.map((id) => (id === replaceId ? newItemId : id));
    const check = validateGeneratedOutfit(nextIds, items);
    if (!check.valid) {
      showToast(check.reason ?? 'That swap does not work with this outfit.', 'error');
      return;
    }
    setResult({ ...result, itemIds: nextIds });
    setSavedId(null);
    setReplaceId(null);
    showToast('Piece swapped. Save the outfit to keep this version.', 'default');
  };

  const replacements = useMemo(() => {
    if (!result || !replaceId) return [];
    return getReplacementCandidates(result.itemIds, replaceId, items, constraints);
  }, [result, replaceId, items, constraints]);

  const replaceItem = replaceId ? items.find((i) => i.id === replaceId) : undefined;

  /* ----------------------------- Not enough items ---------------------------- */
  if (items.length < 2) {
    return (
      <View>
        <EmptyState
          mascot
          title="I need a couple more pieces"
          message={
            items.length === 0
              ? 'Add at least one top and one bottom (or a dress) and maybe some shoes. Then I can start styling real outfits from your closet.'
              : 'You have one piece so far. Add one more — a bottom for your top, or a top for your bottom — and I can build your first look.'
          }
          actionLabel="Add clothing"
          actionIcon="add"
          onAction={() => navigation.push({ name: 'add-item' })}
          secondaryLabel="Open my closet"
          onSecondary={() => navigation.navigateTab('closet')}
        />
      </View>
    );
  }

  const localOnly = !aiStatus.configured;

  return (
    <View>
      {/* AI availability banner */}
      {localOnly ? (
        <View style={[styles.aiBanner, { backgroundColor: colors.warningSoft }]}>
          <Ionicons name="information-circle-outline" size={20} color={colors.warning} />
          <View style={{ flex: 1 }}>
            <AppText variant="smallMedium">Drobey AI is not connected</AppText>
            <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
              {aiStatus.reachable
                ? 'Generate still works with local matching rules. Add an API key to turn on real AI styling.'
                : 'The styling server is offline. Local matching still works; start the server for AI styling.'}
            </AppText>
            <Pressable onPress={() => setSetupOpen(true)} hitSlop={6} style={{ marginTop: 5 }}>
              <AppText variant="smallMedium" color={colors.accentDeep}>
                How to connect Drobey AI
              </AppText>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Request builder */}
      <View style={[styles.requestCard, { backgroundColor: colors.surface, borderColor: colors.border }, !dark ? shadows.card : null]}>
        <View style={styles.requestHeader}>
          <DrobeyMascot size={64} tile tileColor={colors.accentSoft} />
          <View style={{ flex: 1 }}>
            <AppText variant="eyebrow" color={colors.accentDeep}>
              DROBEY OUTFIT GENERATOR
            </AppText>
            <AppText variant="title" style={{ marginTop: 3 }}>
              Tell me the plan.
            </AppText>
            <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
              I&apos;ll build a look from the pieces you own.
            </AppText>
          </View>
        </View>

        <View style={{ gap: 18, marginTop: 18 }}>
          <View style={{ gap: 9 }}>
            <AppText variant="label" color={colors.textSecondary}>
              OCCASION
            </AppText>
            <View style={styles.chipWrap}>
              {OCCASIONS.map((o) => (
                <Chip
                  key={o}
                  label={o}
                  icon={OCCASION_ICON[o] as keyof typeof Ionicons.glyphMap}
                  selected={occasion === o}
                  onPress={() => setOccasion(o)}
                  small
                  testID={`gen-occasion-${o}`}
                />
              ))}
            </View>
          </View>

          <View style={{ gap: 9 }}>
            <AppText variant="label" color={colors.textSecondary}>
              WEATHER
            </AppText>
            <View style={styles.chipWrap}>
              {WEATHERS.map((w) => (
                <Chip
                  key={w}
                  label={w}
                  icon={WEATHER_ICON[w] as keyof typeof Ionicons.glyphMap}
                  selected={weather === w}
                  onPress={() => setWeather(w)}
                  small
                  testID={`gen-weather-${w}`}
                />
              ))}
            </View>
          </View>

          <View style={{ gap: 9 }}>
            <AppText variant="label" color={colors.textSecondary}>
              PREFERRED STYLE
            </AppText>
            <View style={styles.chipWrap}>
              {PREFERRED_STYLES.map((s) => (
                <Chip
                  key={s}
                  label={s === 'Any' ? 'Any style' : s}
                  selected={preferredStyle === s}
                  onPress={() => setPreferredStyle(s)}
                  small
                />
              ))}
            </View>
          </View>

          <View style={{ gap: 9 }}>
            <AppText variant="label" color={colors.textSecondary}>
              PREFERRED COLORS <AppText variant="caption" color={colors.textMuted}>· up to 4, optional</AppText>
            </AppText>
            <View style={styles.chipWrap}>
              {COLORS.map((c) => (
                <Chip
                  key={c.name}
                  label={c.name}
                  swatch={c.hex}
                  selected={preferredColors.includes(c.name)}
                  onPress={() => togglePreferredColor(c.name)}
                  small
                />
              ))}
            </View>
          </View>

          <InputField
            label="ANYTHING ELSE? (OPTIONAL)"
            value={preferences}
            onChangeText={setPreferences}
            placeholder="e.g. comfy for lots of walking, nothing too formal…"
            multiline
            maxLength={220}
            minHeight={76}
          />
        </View>

        <View style={{ marginTop: 18 }}>
          <Button
            testID="generate-outfit"
            label={loading ? 'Styling your outfit…' : 'Generate an outfit'}
            icon="sparkles-outline"
            size="lg"
            loading={loading}
            onPress={() => void runGenerate(false)}
          />
          <AppText variant="caption" color={colors.textMuted} align="center" style={{ marginTop: 8 }}>
            {localOnly
              ? 'Uses local matching rules only. No AI model is called.'
              : `Uses ${aiStatus.textModel ?? 'your AI model'} and only pieces from your closet.`}
          </AppText>
        </View>
      </View>

      {/* Loading */}
      {loading ? (
        <View style={[styles.loadingCard, { backgroundColor: colors.accentSoft }]}>
          <DrobeyMascot size={86} />
          <ActivityIndicator color={colors.accentDeep} style={{ marginTop: 8 }} />
          <AppText variant="subtitle" style={{ marginTop: 10 }}>
            Drobey is going through your closet…
          </AppText>
          <AppText variant="small" color={colors.textSecondary} align="center" style={{ marginTop: 3 }}>
            Matching pieces for {occasion.toLowerCase()} in {weather.toLowerCase()} weather.
          </AppText>
        </View>
      ) : null}

      {/* Notice after a result or failure */}
      {!loading && notice ? (
        <View
          style={[
            styles.notice,
            {
              backgroundColor:
                notice.tone === 'ai'
                  ? colors.successSoft
                  : notice.tone === 'error'
                    ? colors.dangerSoft
                    : notice.tone === 'warning'
                      ? colors.warningSoft
                      : colors.secondaryBg,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons
            name={notice.tone === 'ai' ? 'sparkles' : notice.tone === 'error' ? 'alert-circle-outline' : 'information-circle-outline'}
            size={18}
            color={notice.tone === 'ai' ? colors.success : notice.tone === 'error' ? colors.danger : notice.tone === 'warning' ? colors.warning : colors.textSecondary}
          />
          <AppText variant="small" color={colors.textSecondary} style={{ flex: 1 }}>
            {notice.text}
          </AppText>
        </View>
      ) : null}

      {/* Result */}
      {!loading && result ? (
        <View style={[styles.resultCard, { backgroundColor: colors.surface, borderColor: colors.border }, !dark ? shadows.card : null]}>
          <View style={styles.resultHeader}>
            <DrobeyMascot size={46} tile tileColor={colors.accentSoft} />
            <View style={{ flex: 1 }}>
              <AppText variant="eyebrow" color={colors.accentDeep}>
                {result.source === 'ai' ? 'STYLED BY DROBEY AI' : 'LOCAL MATCH'}
              </AppText>
              <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                {occasion} · {weather} weather · {selectedItems.length} pieces from your closet
              </AppText>
            </View>
            <Pressable
              testID="result-favorite"
              accessibilityRole="button"
              accessibilityLabel={savedOutfit?.favorite ? 'Remove from favorites' : 'Favorite this outfit'}
              onPress={favoriteResult}
              style={({ pressed }) => [
                styles.heartButton,
                { backgroundColor: savedOutfit?.favorite ? colors.dangerSoft : colors.secondaryBg, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Ionicons
                name={savedOutfit?.favorite ? 'heart' : 'heart-outline'}
                size={21}
                color={savedOutfit?.favorite ? '#D6546A' : colors.textSecondary}
              />
            </Pressable>
          </View>

          <View style={{ marginTop: 14 }}>
            <OutfitCollage items={selectedItems} radius={24} aspectRatio={1.08} />
          </View>

          <AppText variant="h2" style={{ marginTop: 16 }}>
            {result.title}
          </AppText>
          <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 6 }}>
            {result.description}
          </AppText>

          <View style={[styles.tipBox, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
            <View style={[styles.tipIcon, { backgroundColor: colors.accent }]}>
              <Ionicons name="bulb-outline" size={17} color={colors.onAccent} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="label" color={colors.textSecondary}>
                STYLING TIP
              </AppText>
              <AppText variant="small" style={{ marginTop: 3 }}>
                {result.tip}
              </AppText>
            </View>
          </View>

          <AppText variant="label" color={colors.textSecondary} style={{ marginTop: 18, marginBottom: 8 }}>
            PIECES IN THIS LOOK
          </AppText>
          <View style={{ gap: 8 }}>
            {selectedItems.map((item) => {
              const options = getReplacementCandidates(result.itemIds, item.id, items, constraints);
              return (
                <View
                  key={item.id}
                  style={[styles.pieceRow, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}
                >
                  <GarmentImage uri={item.imageUri} style={styles.pieceThumb} />
                  <View style={{ flex: 1 }}>
                    <AppText variant="smallMedium" numberOfLines={1}>
                      {item.name}
                    </AppText>
                    <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
                      {SLOT_LABEL[slotForCategory(item.category)]} · {item.color} · {item.category}
                    </AppText>
                  </View>
                  {options.length > 0 ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Swap ${item.name}`}
                      onPress={() => setReplaceId(item.id)}
                      style={({ pressed }) => [
                        styles.swapButton,
                        { backgroundColor: colors.elevated, borderColor: colors.border, opacity: pressed ? 0.65 : 1 },
                      ]}
                    >
                      <Ionicons name="swap-horizontal" size={14} color={colors.text} />
                      <AppText variant="caption" color={colors.text}>
                        Swap
                      </AppText>
                    </Pressable>
                  ) : null}
                </View>
              );
            })}
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
            <Button
              testID="generate-another"
              label="Another"
              icon="refresh-outline"
              variant="secondary"
              onPress={() => void runGenerate(true)}
              style={{ flex: 1 }}
            />
            {savedId ? (
              <Button
                label="View saved outfit"
                icon="checkmark"
                onPress={() => navigation.openOutfit(savedId)}
                style={{ flex: 1.35 }}
              />
            ) : (
              <Button
                testID="save-generated-outfit"
                label="Save outfit"
                icon="bookmark-outline"
                onPress={openSaveSheet}
                style={{ flex: 1.35 }}
              />
            )}
          </View>
        </View>
      ) : null}

      {/* Replacement sheet */}
      <Sheet
        visible={Boolean(replaceId)}
        onClose={() => setReplaceId(null)}
        title={replaceItem ? `Swap this ${SLOT_LABEL[slotForCategory(replaceItem.category)].toLowerCase()}` : 'Swap piece'}
        subtitle="Only other pieces in your closet that fit this look are shown."
      >
        {replacements.length === 0 ? (
          <AppText variant="body" color={colors.textSecondary}>
            You don&apos;t own another piece for this spot yet. Add more clothing to unlock swaps.
          </AppText>
        ) : (
          replacements.map((candidate) => (
            <Pressable
              key={candidate.id}
              testID={`swap-option-${candidate.id}`}
              accessibilityRole="button"
              accessibilityLabel={`Use ${candidate.name}`}
              onPress={() => doReplace(candidate.id)}
              style={({ pressed }) => [
                styles.swapRow,
                { backgroundColor: colors.secondaryBg, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <GarmentImage uri={candidate.imageUri} style={styles.swapThumb} />
              <View style={{ flex: 1 }}>
                <AppText variant="smallMedium">{candidate.name}</AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  {candidate.color} · {candidate.type}
                </AppText>
              </View>
              <View style={[styles.swapPick, { backgroundColor: colors.elevated }]}>
                <Ionicons name="swap-horizontal" size={16} color={colors.accentDeep} />
              </View>
            </Pressable>
          ))
        )}
      </Sheet>

      {/* Save sheet */}
      <Sheet visible={saveOpen} onClose={() => setSaveOpen(false)} title="Save this outfit" subtitle="Give it a name and make it part of your collection.">
        <InputField label="OUTFIT NAME" value={saveName} onChangeText={setSaveName} placeholder="e.g. Friday Date Night" maxLength={60} />
        <InputField label="DESCRIPTION" value={saveDescription} onChangeText={setSaveDescription} placeholder="What makes this look work?" multiline maxLength={300} />
        <View style={[styles.favRow, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
          <Ionicons name="heart-outline" size={20} color="#D6546A" />
          <AppText variant="subtitle" style={{ flex: 1 }}>
            Add to favorites
          </AppText>
          <Switch
            value={saveFavorite}
            onValueChange={setSaveFavorite}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor="#FFFFFF"
          />
        </View>
        <Button label="Save outfit" icon="bookmark-outline" onPress={saveResult} testID="confirm-save-generated" />
      </Sheet>

      <AiSetupSheet visible={setupOpen} onClose={() => setSetupOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  aiBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
  },
  requestCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: 16,
  },
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  loadingCard: {
    borderRadius: radius.xl,
    marginTop: 16,
    padding: 24,
    alignItems: 'center',
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginTop: 14,
  },
  resultCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: 14,
    marginTop: 16,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  heartButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
    marginTop: 14,
  },
  tipIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    padding: 8,
  },
  pieceThumb: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },
  swapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  swapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 10,
  },
  swapThumb: {
    width: 58,
    height: 58,
    borderRadius: 14,
  },
  swapPick: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
  },
});
