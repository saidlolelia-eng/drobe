import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '../navigation';
import { useAppStore } from '../store/useAppStore';
import { useTheme, radius, shadows } from '../theme';
import type { Category, Pattern, Season, Style } from '../types';
import {
  CATEGORIES,
  CATEGORY_META,
  COLORS,
  PATTERNS,
  SEASONS,
  STYLES,
} from '../lib/constants';
import { pickClothingImage, pickMultipleClothingImages, type ImageSource } from '../lib/images';
import { analyzeClothingWithAi, analyzeClothingBatchWithAi } from '../lib/ai';
import { isDemoImage } from '../lib/demoImages';
import { removeBackground, cropImage } from '../lib/background';
import { normalizeBatchItems, mergeBatchItems, expandBox, shouldRescanRegion, dedupeRegions, mapBoxFromCrop } from '../lib/batch';
import { AiSetupSheet } from '../components/AiSetupSheet';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { DrobeyMascot } from '../components/DrobeyMascot';
import { EmptyState } from '../components/EmptyState';
import { GarmentImage } from '../components/GarmentImage';
import { InputField } from '../components/InputField';
import { Screen, ScreenScroll } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';
import { Sheet } from '../components/Sheet';

interface FormState {
  name: string;
  category: Category;
  type: string;
  color: string;
  colorHex: string;
  secondaryColors: string[];
  pattern: Pattern;
  seasons: Season[];
  styles: Style[];
  favorite: boolean;
  notes: string;
}

type AnalysisState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'success' }
  | { kind: 'unavailable'; message?: string }
  | { kind: 'error'; message: string };

function emptyForm(): FormState {
  return {
    name: '',
    category: 'T-shirts',
    type: '',
    color: 'Black',
    colorHex: '#1B1B1B',
    secondaryColors: [],
    pattern: 'Solid',
    seasons: ['All seasons'],
    styles: ['Classic'],
    favorite: false,
    notes: '',
  };
}

interface AddItemScreenProps {
  editItemId?: string;
}

export function AddItemScreen({ editItemId }: AddItemScreenProps) {
  const navigation = useNavigation();
  const { colors, dark } = useTheme();
  const items = useAppStore((s) => s.items);
  const addItem = useAppStore((s) => s.addItem);
  const updateItem = useAppStore((s) => s.updateItem);
  const showToast = useAppStore((s) => s.showToast);
  const refreshAiStatus = useAppStore((s) => s.refreshAiStatus);

  const existing = editItemId ? items.find((i) => i.id === editItemId) : undefined;

  const [step, setStep] = useState<'photo' | 'form'>(editItemId ? 'form' : 'photo');
  const [imageUri, setImageUri] = useState(existing?.imageUri ?? '');
  const [originalImageUri, setOriginalImageUri] = useState(existing?.imageUri ?? '');
  const [removingBg, setRemovingBg] = useState(false);
  const [form, setForm] = useState<FormState>(() =>
    existing
      ? {
          name: existing.name,
          category: existing.category,
          type: existing.type,
          color: existing.color,
          colorHex: existing.colorHex,
          secondaryColors: [...existing.secondaryColors],
          pattern: existing.pattern,
          seasons: [...existing.seasons],
          styles: [...existing.styles],
          favorite: existing.favorite,
          notes: existing.notes,
        }
      : emptyForm(),
  );
  const [errors, setErrors] = useState<{ name?: string; type?: string; seasons?: string; styles?: string }>({});
  const [pickError, setPickError] = useState('');
  const [picking, setPicking] = useState<ImageSource | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisState>({ kind: 'idle' });
  const [photoSheetOpen, setPhotoSheetOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);

  type ReviewItem = {
    uid: string;
    photoIndex: number;
    imageUri: string;
    selected: boolean;
    name: string;
    category: Category;
    type: string;
    color: string;
    colorHex: string;
    secondaryColors: string[];
    pattern: Pattern;
    seasons: Season[];
    styles: Style[];
    notes: string;
  };
  type PhotoProgress = { uri: string; status: 'pending' | 'analyzing' | 'done' | 'error'; count: number; note?: string; error?: string };
  const [batchMode, setBatchMode] = useState(false);
  const [photoProgress, setPhotoProgress] = useState<PhotoProgress[]>([]);
  const [reviewItems, setReviewItems] = useState<ReviewItem[]>([]);
  const [batchRunning, setBatchRunning] = useState(false);
  const [batchSaving, setBatchSaving] = useState(false);

  const colorOptions = useMemo(() => {
    if (form.color && !COLORS.some((c) => c.name.toLowerCase() === form.color.toLowerCase())) {
      return [{ name: form.color, hex: form.colorHex }, ...COLORS];
    }
    return COLORS;
  }, [form.color, form.colorHex]);

  const typeSuggestions = CATEGORY_META[form.category].types;

  const runAnalysis = async (uri: string) => {
    if (isDemoImage(uri)) return;
    setAnalysis({ kind: 'loading' });
    let status = useAppStore.getState().aiStatus;
    if (!status.configured) {
      await refreshAiStatus();
      status = useAppStore.getState().aiStatus;
    }
    if (!status.configured) {
      setAnalysis({
        kind: 'unavailable',
        message: status.reachable
          ? 'Drobey AI is not connected yet, so nothing was guessed. Fill in the details below, or set up a key.'
          : 'The styling server is offline, so AI recognition is off. Add the details below, or start the server and try again.',
      });
      return;
    }
    try {
      const result = await analyzeClothingWithAi(uri);
      setForm((prev) => ({
        ...prev,
        name: result.name || prev.name,
        category: CATEGORIES.includes(result.category) ? result.category : prev.category,
        type: result.type || prev.type,
        color: result.color || prev.color,
        colorHex: result.colorHex || prev.colorHex,
        secondaryColors: result.secondaryColors ?? [],
        pattern: PATTERNS.includes(result.pattern) ? result.pattern : 'Solid',
        seasons: result.seasons.length ? result.seasons : ['All seasons'],
        styles: result.styles.length ? result.styles : ['Classic'],
        notes: result.notes || prev.notes,
      }));
      setErrors({});
      setAnalysis({ kind: 'success' });
    } catch (error) {
      setAnalysis({
        kind: 'error',
        message: error instanceof Error ? error.message : 'Drobey could not analyze that photo. Fill in the details below.',
      });
    }
  };

  const choosePhoto = async (source: ImageSource, replace = false) => {
    setPickError('');
    setPicking(source);
    try {
      const uri = await pickClothingImage(source);
      if (!uri) return;
      setImageUri(uri);
      setOriginalImageUri(uri);
      setPhotoSheetOpen(false);
      setStep('form');
      if (replace) {
        setForm(emptyForm());
        setErrors({});
        setAnalysis({ kind: 'idle' });
      }
      void runAnalysis(uri);
    } catch (error) {
      setPickError(error instanceof Error ? error.message : 'Could not open that photo. Try again.');
    } finally {
      setPicking(null);
    }
  };

  const runBatch = async (uris: string[]) => {
    setBatchMode(true);
    setBatchRunning(true);
    setReviewItems([]);
    const progress: PhotoProgress[] = uris.map((uri) => ({ uri, status: 'pending', count: 0 }));
    setPhotoProgress(progress);

    let allItems: ReviewItem[] = [];
    for (let i = 0; i < uris.length; i++) {
      setPhotoProgress((prev) => prev.map((p, idx) => (idx === i ? { ...p, status: 'analyzing' } : p)));
      let errorMessage: string | undefined;
      let found = 0;
      let note = '';
      try {
        const status = useAppStore.getState().aiStatus;
        if (!status.configured) await refreshAiStatus();
        if (!useAppStore.getState().aiStatus.configured) {
          throw new Error('Drobey AI is not connected.');
        }
        const result = await analyzeClothingBatchWithAi(uris[i]);
        note = result.note;
        if (result.quality === 'poor') {
          errorMessage = result.note || 'Photo too blurry or dark to read.';
        }
        let photoItems = normalizeBatchItems(result.items);

        // Second pass: crop dense regions (stacks, piles, shelves, racks) and rescan them.
        if (result.quality !== 'poor' && (photoItems.length < 12 || photoItems.some(shouldRescanRegion))) {
          let regions = photoItems.filter(shouldRescanRegion).map((item) => expandBox(item.box));
          if (regions.length === 0) {
            regions = [
              { x: 0, y: 0, width: 0.55, height: 0.55 },
              { x: 0.45, y: 0, width: 0.55, height: 0.55 },
              { x: 0, y: 0.45, width: 0.55, height: 0.55 },
              { x: 0.45, y: 0.45, width: 0.55, height: 0.55 },
            ];
          }
          regions = dedupeRegions(regions).slice(0, 4);
          for (const region of regions) {
            try {
              const croppedDataUrl = await cropImage(uris[i], region);
              if (croppedDataUrl && croppedDataUrl !== uris[i]) {
                const cropResult = await analyzeClothingBatchWithAi(croppedDataUrl);
                if (cropResult.quality !== 'poor') {
                  const cropItems = normalizeBatchItems(cropResult.items).map((item) => ({
                    ...item,
                    box: mapBoxFromCrop(region, item.box),
                  }));
                  photoItems = mergeBatchItems(photoItems, cropItems);
                }
              }
            } catch {
              // Keep the first-pass items if a crop pass fails.
            }
          }
        }

        found = photoItems.length;
        for (const d of photoItems) {
          // crop + background removal (web); fallback to original photo on native/failure
          let imageUri = uris[i];
          try {
            const cropped = await cropImage(uris[i], d.box);
            const cleaned = await removeBackground(cropped);
            imageUri = cleaned;
          } catch {
            imageUri = uris[i];
          }
          allItems = [
            ...allItems,
            {
              uid: `rev_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
              photoIndex: i,
              imageUri,
              selected: true,
              name: d.name || 'New piece',
              category: d.category as Category,
              type: d.type || 'T-shirt',
              color: d.color || 'Grey',
              colorHex: d.colorHex || '#808080',
              secondaryColors: d.secondaryColors ?? [],
              pattern: d.pattern as Pattern,
              seasons: (d.seasons?.length ? d.seasons : ['All seasons']) as Season[],
              styles: (d.styles?.length ? d.styles : ['Classic']) as Style[],
              notes: d.notes ?? '',
            },
          ];
          setReviewItems([...allItems]);
        }
      } catch (error) {
        errorMessage = error instanceof Error ? error.message : 'Could not analyze this photo.';
      }
      setPhotoProgress((prev) =>
        prev.map((p, idx) =>
          idx === i
            ? { ...p, status: errorMessage && found === 0 ? 'error' : 'done', count: found, note, error: errorMessage }
            : p,
        ),
      );
    }
    setBatchRunning(false);
    if (allItems.length === 0) {
      showToast('No pieces found. Try a clearer photo.', 'error');
    } else {
      showToast(`Found ${allItems.length} piece${allItems.length === 1 ? '' : 's'}. Review before saving.`, 'success');
    }
  };

  const startBatchPick = async () => {
    setPickError('');
    try {
      const uris = await pickMultipleClothingImages();
      if (!uris.length) return;
      void runBatch(uris);
    } catch (error) {
      setPickError(error instanceof Error ? error.message : 'Could not open those photos.');
    }
  };

  const saveBatchReview = async () => {
    const selected = reviewItems.filter((r) => r.selected);
    if (!selected.length) {
      showToast('Select at least one piece to save.', 'error');
      return;
    }
    setBatchSaving(true);
    for (const r of selected) {
      addItem({
        name: r.name.trim() || 'New piece',
        category: r.category,
        type: r.type.trim() || r.category,
        color: r.color,
        colorHex: r.colorHex,
        secondaryColors: r.secondaryColors,
        pattern: r.pattern,
        seasons: r.seasons,
        styles: r.styles,
        imageUri: r.imageUri,
        favorite: false,
        notes: r.notes.trim(),
      });
    }
    setBatchSaving(false);
    showToast(`Saved ${selected.length} piece${selected.length === 1 ? '' : 's'} to your closet.`, 'success');
    setBatchMode(false);
    setPhotoProgress([]);
    setReviewItems([]);
    navigation.navigateTab('closet');
  };

  const addMissedPiece = () => {
    const uri = photoProgress[0]?.uri ?? '';
    setReviewItems((prev) => [
      ...prev,
      {
        uid: `rev_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        photoIndex: 0,
        imageUri: uri,
        selected: true,
        name: 'New piece',
        category: 'T-shirts',
        type: 'T-shirt',
        color: 'Grey',
        colorHex: '#808080',
        secondaryColors: [],
        pattern: 'Solid',
        seasons: ['All seasons'],
        styles: ['Classic'],
        notes: '',
      },
    ]);
  };

  const selectCategory = (category: Category) => {
    setForm((prev) => ({ ...prev, category, type: prev.category === category ? prev.type : '' }));
  };

  const selectColor = (name: string, hex: string) => {
    setForm((prev) => ({
      ...prev,
      color: name,
      colorHex: hex,
      secondaryColors: prev.secondaryColors.filter((c) => c.toLowerCase() !== name.toLowerCase()),
    }));
  };

  const toggleSecondary = (name: string) => {
    if (name.toLowerCase() === form.color.toLowerCase()) return;
    setForm((prev) => ({
      ...prev,
      secondaryColors: prev.secondaryColors.some((c) => c.toLowerCase() === name.toLowerCase())
        ? prev.secondaryColors.filter((c) => c.toLowerCase() !== name.toLowerCase())
        : [...prev.secondaryColors, name],
    }));
  };

  const toggleSeason = (season: Season) => {
    setForm((prev) => {
      if (season === 'All seasons') return { ...prev, seasons: ['All seasons'] };
      const withoutAll = prev.seasons.filter((s) => s !== 'All seasons');
      const next = withoutAll.includes(season) ? withoutAll.filter((s) => s !== season) : [...withoutAll, season];
      return { ...prev, seasons: next };
    });
  };

  const toggleStyle = (style: Style) => {
    setForm((prev) => ({
      ...prev,
      styles: prev.styles.includes(style) ? prev.styles.filter((s) => s !== style) : [...prev.styles, style],
    }));
  };

  const save = () => {
    const nextErrors: typeof errors = {};
    if (!form.name.trim()) nextErrors.name = 'Give this piece a name, like “White Oxford Shirt”.';
    if (!form.type.trim()) nextErrors.type = 'Add a clothing type, or pick a suggestion below.';
    if (!form.seasons.length) nextErrors.seasons = 'Pick at least one season.';
    if (!form.styles.length) nextErrors.styles = 'Pick at least one style.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showToast('Please check the highlighted details.', 'error');
      return;
    }
    const payload = {
      name: form.name.trim(),
      category: form.category,
      type: form.type.trim(),
      color: form.color,
      colorHex: form.colorHex,
      secondaryColors: form.secondaryColors,
      pattern: form.pattern,
      seasons: form.seasons,
      styles: form.styles,
      imageUri,
      favorite: form.favorite,
      notes: form.notes.trim(),
    };

    if (existing) {
      updateItem(existing.id, payload);
      showToast('Changes saved.', 'success');
      navigation.back();
    } else {
      addItem(payload);
      showToast('Added to your closet.', 'success');
      navigation.navigateTab('closet');
    }
  };

  if (editItemId && !existing) {
    return (
      <Screen>
        <ScreenHeader title="Edit piece" onBack={() => navigation.back()} />
        <EmptyState
          icon="alert-circle-outline"
          title="This piece is no longer here"
          message="It may have been deleted. Go back to your closet to pick another piece."
          actionLabel="Back to closet"
          onAction={() => navigation.navigateTab('closet')}
        />
      </Screen>
    );
  }

  const headerTitle = existing ? 'Edit piece' : 'Add to closet';

  /* ------------------------------- Photo step ------------------------------- */
  if (step === 'photo') {
    return (
      <Screen>
        <ScreenHeader title={headerTitle} onBack={() => navigation.back()} />
        <ScreenScroll contentStyle={{ paddingTop: 8 }}>
          <View style={[styles.photoHero, { backgroundColor: colors.accentSoft }]}>
            <DrobeyMascot size={150} />
            <View style={{ flex: 1 }}>
              <AppText variant="h1">Let&apos;s meet your piece.</AppText>
              <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 6 }}>
                Take a photo or pick one from your gallery. Drobey can recognize the details for you.
              </AppText>
            </View>
          </View>

          {pickError ? (
            <View style={[styles.errorBanner, { backgroundColor: colors.dangerSoft }]}>
              <Ionicons name="alert-circle-outline" size={19} color={colors.danger} />
              <AppText variant="small" color={colors.danger} style={{ flex: 1 }}>
                {pickError}
              </AppText>
            </View>
          ) : null}

          <View style={{ gap: 12, marginTop: 22 }}>
            <PhotoOption
              testID="pick-camera"
              icon="camera-outline"
              title="Take a photo"
              subtitle="Snap the piece now with your camera"
              loading={picking === 'camera'}
              disabled={picking !== null}
              onPress={() => void choosePhoto('camera')}
            />
            <PhotoOption
              testID="pick-library"
              icon="images-outline"
              title="Choose from gallery"
              subtitle="Upload a photo you already have"
              loading={picking === 'library'}
              disabled={picking !== null}
              onPress={() => void choosePhoto('library')}
            />
          </View>

          <Pressable
            testID="batch-scan"
            accessibilityRole="button"
            onPress={() => void startBatchPick()}
            disabled={batchRunning}
            style={({ pressed }) => [
              styles.photoOption,
              { backgroundColor: colors.accentSoft, borderColor: colors.border, opacity: batchRunning ? 0.6 : pressed ? 0.85 : 1 },
            ]}
          >
            <View style={[styles.photoOptionIcon, { backgroundColor: colors.surface }]}>
              {batchRunning ? <ActivityIndicator color={colors.accentDeep} /> : <Ionicons name="layers-outline" size={24} color={colors.accentDeep} />}
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="title">Batch scan</AppText>
              <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                Pick several photos; Drobey reads each and saves them.
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={19} color={colors.textMuted} />
          </Pressable>

          {batchMode ? (
            <View style={{ gap: 12, marginTop: 12 }}>
              <View style={[styles.tipCard, { backgroundColor: colors.warningSoft, borderColor: colors.border }]}>
                <Ionicons name="information-circle-outline" size={19} color={colors.warning} />
                <AppText variant="small" color={colors.textSecondary} style={{ flex: 1 }}>
                  Batch scan can be wrong or miss pieces. Check the list below before saving.
                </AppText>
              </View>

              {photoProgress.map((p, idx) => (
                <View key={idx} style={[styles.analysisCard, { backgroundColor: colors.secondaryBg }]}>
                  <Ionicons
                    name={p.status === 'done' ? 'checkmark-circle' : p.status === 'error' ? 'alert-circle' : p.status === 'analyzing' ? 'hourglass-outline' : 'ellipse-outline'}
                    size={20}
                    color={p.status === 'error' ? colors.danger : colors.accentDeep}
                  />
                  <View style={{ flex: 1 }}>
                    <AppText variant="smallMedium">Photo {idx + 1}</AppText>
                    <AppText variant="caption" color={colors.textSecondary}>
                      {p.status === 'analyzing'
                        ? 'Scanning for every piece…'
                        : p.status === 'error'
                          ? p.error || 'Could not read this photo.'
                          : `${p.count} piece${p.count === 1 ? '' : 's'} found${p.note ? ` · ${p.note}` : ''}`}
                    </AppText>
                  </View>
                </View>
              ))}

              {reviewItems.length > 0 ? (
                <View style={{ gap: 10 }}>
                  <AppText variant="subtitle">Review detected pieces ({reviewItems.filter((r) => r.selected).length} selected)</AppText>
                  {reviewItems.map((r) => (
                    <View key={r.uid} style={[styles.reviewRow, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
                      <Pressable onPress={() => setReviewItems((prev) => prev.map((x) => (x.uid === r.uid ? { ...x, selected: !x.selected } : x)))}>
                        <Ionicons name={r.selected ? 'checkbox' : 'square-outline'} size={22} color={r.selected ? colors.accentDeep : colors.textMuted} />
                      </Pressable>
                      <GarmentImage uri={r.imageUri} style={{ width: 52, height: 52, borderRadius: 12 }} />
                      <View style={{ flex: 1, gap: 4 }}>
                        <InputField
                          label=""
                          value={r.name}
                          onChangeText={(name) => setReviewItems((prev) => prev.map((x) => (x.uid === r.uid ? { ...x, name } : x)))}
                          placeholder="Name"
                          maxLength={60}
                        />
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                          {CATEGORIES.map((cat) => (
                            <Chip
                              key={cat}
                              label={cat}
                              selected={r.category === cat}
                              onPress={() => setReviewItems((prev) => prev.map((x) => (x.uid === r.uid ? { ...x, category: cat } : x)))}
                              small
                            />
                          ))}
                        </View>
                      </View>
                      <Pressable onPress={() => setReviewItems((prev) => prev.filter((x) => x.uid !== r.uid))}>
                        <Ionicons name="trash-outline" size={18} color={colors.danger} />
                      </Pressable>
                    </View>
                  ))}
                  <Button label="Add a missed piece" icon="add" variant="secondary" onPress={addMissedPiece} />
                  <Button
                    label={batchSaving ? 'Saving…' : `Save ${reviewItems.filter((r) => r.selected).length} piece${reviewItems.filter((r) => r.selected).length === 1 ? '' : 's'}`}
                    icon="checkmark"
                    size="lg"
                    loading={batchSaving}
                    disabled={batchSaving || reviewItems.filter((r) => r.selected).length === 0}
                    onPress={() => void saveBatchReview()}
                  />
                  <Button
                    label="Cancel"
                    variant="outline"
                    onPress={() => {
                      setBatchMode(false);
                      setPhotoProgress([]);
                      setReviewItems([]);
                    }}
                  />
                </View>
              ) : !batchRunning ? (
                <AppText variant="small" color={colors.textSecondary}>
                  No pieces found in these photos.
                </AppText>
              ) : null}
            </View>
          ) : null}

          <View style={[styles.tipCard, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
            <View style={[styles.tipIcon, { backgroundColor: colors.elevated }]}>
              <Ionicons name="sunny-outline" size={19} color={colors.accentDeep} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">For the best result</AppText>
              <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                Lay the piece flat on a plain surface in good light. Keep the whole item in frame.
              </AppText>
            </View>
          </View>

          <Pressable onPress={() => setSetupOpen(true)} style={styles.privacyRow} accessibilityRole="button">
            <Ionicons name="lock-closed-outline" size={14} color={colors.textMuted} />
            <AppText variant="caption" color={colors.textMuted} style={{ flex: 1 }}>
              Photos stay in your closet on this device. AI recognition needs a server-side key.
            </AppText>
            <AppText variant="caption" color={colors.accentDeep}>
              Set up
            </AppText>
          </Pressable>
        </ScreenScroll>
        <AiSetupSheet visible={setupOpen} onClose={() => setSetupOpen(false)} />
      </Screen>
    );
  }

  /* -------------------------------- Form step ------------------------------- */
  const isAiAvailable = useAppStore.getState().aiStatus.configured;

  return (
    <Screen>
      <ScreenHeader title={headerTitle} onBack={() => (existing ? navigation.back() : setStep('photo'))} />
      <ScreenScroll contentStyle={{ paddingTop: 8 }} keyboard bottomExtra={20}>
        {/* Photo preview */}
        <View style={[styles.previewCard, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
          <GarmentImage uri={imageUri} style={styles.previewImage} />
          <View style={styles.previewBadge}>
            {analysis.kind === 'success' ? (
              <View style={[styles.badgePill, { backgroundColor: colors.accent }]}>
                <Ionicons name="sparkles" size={12} color={colors.onAccent} />
                <AppText variant="caption" color={colors.onAccent} style={{ fontSize: 11 }}>
                  Filled in by Drobey
                </AppText>
              </View>
            ) : null}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change photo"
            onPress={() => setPhotoSheetOpen(true)}
            style={({ pressed }) => [styles.changePhoto, { opacity: pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="camera-outline" size={15} color="#222222" />
            <AppText variant="caption" color="#222222">
              Change photo
            </AppText>
          </Pressable>
        </View>

        {/* Background removal */}
        {!isDemoImage(imageUri) ? (
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
            <Button
              label={removingBg ? 'Removing…' : 'Remove background'}
              icon="cut-outline"
              variant="secondary"
              size="sm"
              loading={removingBg}
              disabled={removingBg}
              onPress={async () => {
                setRemovingBg(true);
                try {
                  const cleaned = await removeBackground(imageUri);
                  if (cleaned !== imageUri) {
                    setOriginalImageUri((prev) => (prev === imageUri ? imageUri : prev));
                    setImageUri(cleaned);
                    showToast('Background removed. Undo to keep the original.', 'success');
                  } else {
                    showToast('Could not remove the background. Original kept.', 'default');
                  }
                } finally {
                  setRemovingBg(false);
                }
              }}
            />
            {imageUri !== originalImageUri ? (
              <Button
                label="Undo"
                icon="arrow-undo-outline"
                variant="outline"
                size="sm"
                onPress={() => {
                  setImageUri(originalImageUri);
                  showToast('Original photo restored.', 'default');
                }}
              />
            ) : null}
          </View>
        ) : null}

        {/* Analysis status */}
        {analysis.kind === 'loading' ? (
          <View style={[styles.analysisCard, { backgroundColor: colors.accentSoft }]}>
            <ActivityIndicator color={colors.accentDeep} />
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">Drobey is studying your piece…</AppText>
              <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                Looking at the category, color, pattern and season. This usually takes a few seconds.
              </AppText>
            </View>
          </View>
        ) : null}

        {analysis.kind === 'success' ? (
          <View style={[styles.analysisCard, { backgroundColor: colors.successSoft }]}>
            <Ionicons name="checkmark-circle" size={22} color={colors.success} />
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">Drobey&apos;s read is ready</AppText>
              <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                Check every detail below. Tap any field to edit it before you save.
              </AppText>
            </View>
          </View>
        ) : null}

        {analysis.kind === 'unavailable' ? (
          <View style={[styles.analysisCard, { backgroundColor: colors.warningSoft }]}>
            <Ionicons name="sparkles-outline" size={22} color={colors.warning} />
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">AI recognition is off</AppText>
              <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                {analysis.message}
              </AppText>
              <Pressable onPress={() => setSetupOpen(true)} hitSlop={6} style={{ marginTop: 6 }}>
                <AppText variant="smallMedium" color={colors.accentDeep}>
                  How to connect Drobey AI
                </AppText>
              </Pressable>
            </View>
          </View>
        ) : null}

        {analysis.kind === 'error' ? (
          <View style={[styles.analysisCard, { backgroundColor: colors.dangerSoft }]}>
            <Ionicons name="alert-circle-outline" size={22} color={colors.danger} />
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">Drobey couldn&apos;t finish that</AppText>
              <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                {analysis.message}
              </AppText>
              <Pressable onPress={() => void runAnalysis(imageUri)} hitSlop={6} style={{ marginTop: 6 }}>
                <AppText variant="smallMedium" color={colors.accentDeep}>
                  Try analyzing again
                </AppText>
              </Pressable>
            </View>
          </View>
        ) : null}

        {analysis.kind === 'idle' && !isDemoImage(imageUri) ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => void runAnalysis(imageUri)}
            style={({ pressed }) => [
              styles.analyzeRow,
              { backgroundColor: colors.secondaryBg, borderColor: colors.border, opacity: pressed ? 0.75 : 1 },
            ]}
          >
            <View style={[styles.tipIcon, { backgroundColor: colors.accentSoft }]}>
              <Ionicons name="sparkles-outline" size={18} color={colors.accentDeep} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="smallMedium">{isAiAvailable ? 'Let Drobey fill this in' : 'AI recognition is off'}</AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                {isAiAvailable ? 'Tap to analyze this photo again.' : 'Tap to check, or fill in the fields below.'}
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
          </Pressable>
        ) : null}

        {/* Details form */}
        <View style={{ gap: 20, marginTop: 22 }}>
          <InputField
            label="NAME"
            value={form.name}
            onChangeText={(name) => setForm((f) => ({ ...f, name }))}
            placeholder="e.g. White Oxford Shirt"
            maxLength={60}
            error={errors.name}
            testID="item-name"
          />

          <FormSection title="CATEGORY" error={undefined}>
            <View style={styles.chipWrap}>
              {CATEGORIES.map((cat) => (
                <Chip
                  key={cat}
                  label={cat}
                  selected={form.category === cat}
                  onPress={() => selectCategory(cat)}
                  small
                  testID={`item-category-${cat}`}
                />
              ))}
            </View>
          </FormSection>

          <View style={{ gap: 8 }}>
            <InputField
              label="TYPE"
              value={form.type}
              onChangeText={(type) => setForm((f) => ({ ...f, type }))}
              placeholder="e.g. Oxford shirt"
              maxLength={50}
              error={errors.type}
              testID="item-type"
            />
            <View style={styles.chipWrap}>
              {typeSuggestions.map((suggestion) => (
                <Chip
                  key={suggestion}
                  label={suggestion}
                  selected={form.type === suggestion}
                  onPress={() => setForm((f) => ({ ...f, type: suggestion }))}
                  small
                />
              ))}
            </View>
          </View>

          <FormSection title="MAIN COLOR">
            <View style={styles.colorGrid}>
              {colorOptions.map((c) => {
                const selected = form.color.toLowerCase() === c.name.toLowerCase();
                return (
                  <Pressable
                    key={c.name}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => selectColor(c.name, c.hex)}
                    style={styles.colorOption}
                  >
                    <View
                      style={[
                        styles.swatchRing,
                        { borderColor: selected ? colors.primary : 'transparent' },
                      ]}
                    >
                      <View style={[styles.swatch, { backgroundColor: c.hex, borderColor: colors.border }]}>
                        {selected ? (
                          <Ionicons
                            name="checkmark"
                            size={16}
                            color={c.name === 'White' || c.name === 'Cream' || c.name === 'Yellow' || c.name === 'Beige' ? '#222222' : '#FFFFFF'}
                          />
                        ) : null}
                      </View>
                    </View>
                    <AppText
                      variant="caption"
                      color={selected ? colors.text : colors.textSecondary}
                      align="center"
                      numberOfLines={1}
                      style={{ fontFamily: selected ? 'DMSans_600SemiBold' : 'DMSans_500Medium', fontSize: 11 }}
                    >
                      {c.name}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </FormSection>

          <FormSection title="SECONDARY COLORS (OPTIONAL)">
            <View style={styles.chipWrap}>
              {COLORS.filter((c) => c.name.toLowerCase() !== form.color.toLowerCase()).map((c) => (
                <Chip
                  key={c.name}
                  label={c.name}
                  swatch={c.hex}
                  selected={form.secondaryColors.some((s) => s.toLowerCase() === c.name.toLowerCase())}
                  onPress={() => toggleSecondary(c.name)}
                  small
                />
              ))}
            </View>
          </FormSection>

          <FormSection title="PATTERN">
            <View style={styles.chipWrap}>
              {PATTERNS.map((p) => (
                <Chip
                  key={p}
                  label={p}
                  selected={form.pattern === p}
                  onPress={() => setForm((f) => ({ ...f, pattern: p }))}
                  small
                />
              ))}
            </View>
          </FormSection>

          <FormSection title="SEASON" error={errors.seasons}>
            <View style={styles.chipWrap}>
              {SEASONS.map((s) => (
                <Chip
                  key={s}
                  label={s}
                  selected={form.seasons.includes(s)}
                  onPress={() => toggleSeason(s)}
                  small
                  testID={`item-season-${s}`}
                />
              ))}
            </View>
          </FormSection>

          <FormSection title="STYLE" error={errors.styles}>
            <View style={styles.chipWrap}>
              {STYLES.map((s) => (
                <Chip
                  key={s}
                  label={s}
                  selected={form.styles.includes(s)}
                  onPress={() => toggleStyle(s)}
                  small
                />
              ))}
            </View>
          </FormSection>

          <View style={[styles.favoriteRow, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
            <View style={[styles.tipIcon, { backgroundColor: colors.elevated }]}>
              <Ionicons name="heart-outline" size={19} color="#D6546A" />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">Add to favorites</AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                Favorites are quicker to spot and get a small boost in suggestions.
              </AppText>
            </View>
            <Switch
              value={form.favorite}
              onValueChange={(favorite) => setForm((f) => ({ ...f, favorite }))}
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Favorite this piece"
            />
          </View>

          <InputField
            label="NOTES (OPTIONAL)"
            value={form.notes}
            onChangeText={(notes) => setForm((f) => ({ ...f, notes }))}
            placeholder="Fit, fabric, care, or when you like to wear it…"
            multiline
            maxLength={240}
          />
        </View>

        <View style={{ marginTop: 26 }}>
          <Button
            testID="save-item"
            label={existing ? 'Save changes' : 'Add to my closet'}
            icon={existing ? 'checkmark' : 'add'}
            size="lg"
            onPress={save}
          />
        </View>
        <AppText variant="caption" color={colors.textMuted} align="center" style={{ marginTop: 12 }}>
          Saved on this device. You can edit or delete it anytime.
        </AppText>
      </ScreenScroll>

      <Sheet visible={photoSheetOpen} onClose={() => setPhotoSheetOpen(false)} title="Change photo" subtitle="A new photo resets the details so Drobey can read them again.">
        <Button
          label={picking === 'camera' ? 'Opening camera…' : 'Take a photo'}
          icon="camera-outline"
          variant="secondary"
          loading={picking === 'camera'}
          disabled={picking !== null}
          onPress={() => void choosePhoto('camera', true)}
        />
        <Button
          label={picking === 'library' ? 'Opening gallery…' : 'Choose from gallery'}
          icon="images-outline"
          variant="secondary"
          loading={picking === 'library'}
          disabled={picking !== null}
          onPress={() => void choosePhoto('library', true)}
        />
        {pickError ? (
          <AppText variant="small" color={colors.danger}>
            {pickError}
          </AppText>
        ) : null}
      </Sheet>

      <AiSetupSheet visible={setupOpen} onClose={() => setSetupOpen(false)} />
    </Screen>
  );
}

function FormSection({ title, error, children }: { title: string; error?: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 9 }}>
      <AppText variant="label" color={colors.textSecondary} style={{ marginLeft: 2 }}>
        {title}
      </AppText>
      {children}
      {error ? (
        <AppText variant="caption" color={colors.danger} style={{ marginLeft: 2 }}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

function PhotoOption({
  icon,
  title,
  subtitle,
  onPress,
  loading,
  disabled,
  testID,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  testID?: string;
}) {
  const { colors, dark } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.photoOption,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: disabled && !loading ? 0.5 : pressed ? 0.85 : 1,
        },
        !dark ? shadows.card : null,
      ]}
    >
      <View style={[styles.photoOptionIcon, { backgroundColor: colors.accentSoft }]}>
        {loading ? <ActivityIndicator color={colors.accentDeep} /> : <Ionicons name={icon} size={24} color={colors.accentDeep} />}
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="title">{title}</AppText>
        <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
          {subtitle}
        </AppText>
      </View>
      <Ionicons name="chevron-forward" size={19} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  photoHero: {
    borderRadius: 28,
    padding: 18,
    paddingTop: 22,
    alignItems: 'center',
    gap: 6,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    borderRadius: 16,
    padding: 12,
    marginTop: 14,
  },
  photoOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: 15,
  },
  photoOptionIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: 14,
    marginTop: 22,
  },
  tipIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 16,
    paddingHorizontal: 4,
  },
  previewCard: {
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    aspectRatio: 1.15,
  },
  previewBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  changePhoto: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  analysisCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    borderRadius: 18,
    padding: 14,
    marginTop: 12,
  },
  analyzeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
    marginTop: 12,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 12,
  },
  colorOption: {
    width: '20%',
    alignItems: 'center',
    gap: 4,
  },
  swatchRing: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: 18,
    borderWidth: 1,
    padding: 13,
  },
  reviewRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
  },
});
