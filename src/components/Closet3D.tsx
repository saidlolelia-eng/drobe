import React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ClothingItem } from '../types';
import { useTheme } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { GarmentImage } from './GarmentImage';
import {
  hasCloset3DSupport,
  isHangingItem,
  layoutCloset3D,
  type Closet3DPlacement,
} from '../lib/closetData';
import { isTap, type PointerPoint } from '../lib/dragTap';
import { playTick, playSelect } from '../lib/sounds';

interface Closet3DProps {
  items: ClothingItem[];
  onSelectItem: (item: ClothingItem) => void;
  onAdd: () => void;
}

const W = 300;
const H = 400;
const D = 190;

export function Closet3D({ items, onSelectItem, onAdd }: Closet3DProps) {
  const { colors, dark } = useTheme();
  const layout = useMemo(() => layoutCloset3D(items), [items]);
  const [rotY, setRotY] = useState(-18);
  const [rotX, setRotX] = useState(-10);
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hintVisible, setHintVisible] = useState(true);

  const dragStart = useRef<PointerPoint | null>(null);
  const lastMove = useRef<PointerPoint | null>(null);
  const velocity = useRef({ x: 0, y: 0 });
  const momentumRef = useRef<number | null>(null);
  const tapItemId = useRef<string | null>(null);

  const stopMomentum = () => {
    if (momentumRef.current !== null) {
      cancelAnimationFrame(momentumRef.current);
      momentumRef.current = null;
    }
  };

  const startMomentum = useCallback(() => {
    stopMomentum();
    let vy = velocity.current.x;
    let vx = velocity.current.y;
    const step = () => {
      vy *= 0.9;
      vx *= 0.9;
      if (Math.abs(vy) < 0.04 && Math.abs(vx) < 0.04) {
        momentumRef.current = null;
        return;
      }
      setRotY((r) => r + vy);
      setRotX((r) => Math.max(-28, Math.min(24, r + vx)));
      momentumRef.current = requestAnimationFrame(step);
    };
    momentumRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    if (dragging) return;
    let raf = 0;
    const loop = () => {
      setRotY((r) => r + 0.12);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [dragging]);

  useEffect(() => {
    const timer = setTimeout(() => setHintVisible(false), 4200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => () => stopMomentum(), []);

  const pointFromEvent = (e: any): PointerPoint => ({
    x: e.clientX ?? e.touches?.[0]?.clientX ?? e.changedTouches?.[0]?.clientX ?? lastMove.current?.x ?? 0,
    y: e.clientY ?? e.touches?.[0]?.clientY ?? e.changedTouches?.[0]?.clientY ?? lastMove.current?.y ?? 0,
    t: Date.now(),
  });

  const itemIdFromTarget = (target: any): string | null => {
    let node = target;
    while (node && node !== document.body) {
      if (node.dataset && node.dataset.closetItem) return String(node.dataset.closetItem);
      node = node.parentNode;
    }
    return null;
  };

  const handlePointerDown = (e: any) => {
    stopMomentum();
    setDragging(true);
    const pt = pointFromEvent(e);
    dragStart.current = pt;
    lastMove.current = pt;
    velocity.current = { x: 0, y: 0 };
    tapItemId.current = itemIdFromTarget(e.target);
  };

  const handlePointerMove = (e: any) => {
    if (!dragging) return;
    const pt = pointFromEvent(e);
    const prev = lastMove.current;
    if (prev) {
      const dx = pt.x - prev.x;
      const dy = pt.y - prev.y;
      setRotY((r) => r + dx * 0.55);
      setRotX((r) => Math.max(-28, Math.min(24, r + dy * 0.35)));
      velocity.current = { x: dx * 0.55, y: dy * 0.35 };
    }
    lastMove.current = pt;
  };

  const handlePointerUp = (e: any) => {
    const start = dragStart.current;
    const pt = pointFromEvent(e);
    const wasTap = start ? isTap(start, pt) : false;
    const itemId = tapItemId.current;
    setDragging(false);
    if (wasTap && itemId) {
      const placement = layout.placements.find((p) => p.id === itemId);
      if (placement) {
        playTick();
        setSelectedId(itemId);
        playSelect();
        onSelectItem(placement.item);
      }
    }
    dragStart.current = null;
    tapItemId.current = null;
    startMomentum();
  };

  if (Platform.OS !== 'web') {
    return (
      <View style={{ padding: 24 }}>
        <AppText variant="body" color={colors.textSecondary} align="center">
          The 3D closet is available in the web version.
        </AppText>
      </View>
    );
  }

  if (!hasCloset3DSupport()) {
    return (
      <View style={{ padding: 24, alignItems: 'center' }}>
        <AppText variant="body" color={colors.textSecondary} align="center">
          3D view is not available on this device. Use the grid view instead.
        </AppText>
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your 3D closet is empty"
        message="Add clothes to see them hanging in your 3D closet."
        actionLabel="Add clothing"
        actionIcon="camera-outline"
        onAction={onAdd}
      />
    );
  }

  const h = React.createElement;
  const wood = dark ? '#3a2f24' : '#8b6f4e';
  const woodDark = dark ? '#2a2118' : '#6f583d';
  const interior = dark ? '#1a1611' : '#f3ecdf';
  const rod = dark ? '#9a9a9a' : '#c9c9c9';

  const containerStyle: any = {
    width: '100%',
    minHeight: 360,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    background: dark ? '#0b0a0e' : '#f3f0f8',
    touchAction: 'none',
    userSelect: 'none',
    cursor: dragging ? 'grabbing' : 'grab',
  };

  const stageStyle: any = {
    width: '100%',
    height: 360,
    perspective: '1100px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  };

  const cabinetStyle: any = {
    position: 'relative',
    width: W,
    height: H,
    transformStyle: 'preserve-3d',
    transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${zoom})`,
    transition: dragging ? 'none' : 'transform 0.08s linear',
  };

  const panel = (style: any) => ({ position: 'absolute', transformStyle: 'preserve-3d', ...style });

  const panels = [
    h('div', { key: 'back', style: panel({ width: W, height: H, background: woodDark, transform: `translateZ(${-D / 2}px)`, borderRadius: 8, boxShadow: dark ? 'none' : 'inset 0 0 40px rgba(0,0,0,0.12)' }) }),
    h('div', { key: 'left', style: panel({ width: D, height: H, background: wood, transform: `translateX(${-W / 2}px) rotateY(-90deg)`, transformOrigin: 'center', borderRadius: 8 }) }),
    h('div', { key: 'right', style: panel({ width: D, height: H, background: wood, transform: `translateX(${W / 2}px) rotateY(90deg)`, transformOrigin: 'center', borderRadius: 8 }) }),
    h('div', { key: 'top', style: panel({ width: W, height: D, background: woodDark, transform: `translateY(${-H / 2}px) rotateX(90deg)`, transformOrigin: 'center', borderRadius: 8 }) }),
    h('div', { key: 'floor', style: panel({ width: W, height: D, background: interior, transform: `translateY(${H / 2}px) rotateX(90deg)`, transformOrigin: 'center', borderRadius: 8 }) }),
    h('div', { key: 'backInterior', style: panel({ width: W - 20, height: H - 20, background: interior, transform: `translateZ(${-D / 2 + 2}px)`, borderRadius: 6, opacity: 0.95 }) }),
  ];

  const rodEl = h('div', {
    key: 'rod',
    style: panel({ width: W - 40, height: 6, background: rod, transform: `translateY(${-H / 2 + 52}px) translateZ(0px)`, borderRadius: 3 }),
  });

  const shelfYs = Array.from(new Set(layout.placements.filter((p) => p.slot === 'shelf').map((p) => p.y)));
  const shelves = shelfYs.map((y, i) =>
    h('div', {
      key: `shelf-${i}`,
      style: panel({ width: W - 30, height: D - 30, background: dark ? '#2b241b' : '#e3d7c2', transform: `translateY(${y + 24}px) rotateX(90deg)`, transformOrigin: 'center', borderRadius: 4, opacity: 0.9 }),
    }),
  );

  const doors = [
    h('div', { key: 'doorLeft', style: panel({ width: W / 2 - 4, height: H - 8, background: wood, transform: `translateX(${-W / 4 - 2}px) translateZ(${D / 2}px) rotateY(72deg)`, transformOrigin: 'left center', borderRadius: 8, opacity: 0.92 }) }),
    h('div', { key: 'doorRight', style: panel({ width: W / 2 - 4, height: H - 8, background: wood, transform: `translateX(${W / 4 + 2}px) translateZ(${D / 2}px) rotateY(-72deg)`, transformOrigin: 'right center', borderRadius: 8, opacity: 0.92 }) }),
  ];

  const garmentNodes = layout.placements.map((placement: Closet3DPlacement) => {
    const isSelected = selectedId === placement.id;
    const hanging = placement.slot === 'hanging';
    const cardW = hanging ? 54 : 62;
    const cardH = hanging ? 74 : 52;
    const cardStyle: any = {
      position: 'absolute',
      width: cardW,
      height: cardH,
      marginLeft: -cardW / 2,
      marginTop: -cardH / 2,
      transformStyle: 'preserve-3d',
      transform: `translateX(${placement.x}px) translateY(${placement.y}px) translateZ(${placement.z}px)`,
      transition: dragging ? 'none' : 'transform 0.08s linear',
    };
    const innerStyle: any = {
      width: '100%',
      height: '100%',
      borderRadius: 8,
      border: `1px solid ${isSelected ? colors.accentDeep : colors.border}`,
      borderWidth: isSelected ? 2 : 1,
      background: colors.surface,
      overflow: 'hidden',
      boxShadow: dark ? 'none' : '0 4px 10px rgba(0,0,0,0.12)',
    };
    const imgEl =
      placement.item.imageUri && !placement.item.imageUri.startsWith('demo:')
        ? h('img', { src: placement.item.imageUri, alt: placement.item.name, style: { width: '100%', height: hanging ? 52 : 34, objectFit: 'cover', display: 'block' } })
        : h('div', { style: { width: '100%', height: hanging ? 52 : 34, background: placement.item.colorHex, display: 'flex', alignItems: 'center', justifyContent: 'center' } }, h('span', { style: { color: '#fff', fontSize: 18 } }, '👕'));
    return h(
      'div',
      { key: placement.id, 'data-closet-item': placement.id, style: cardStyle },
      h(
        'div',
        { style: innerStyle },
        imgEl,
        h('div', { style: { padding: 4 } }, h('div', { style: { fontSize: 9, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: dark ? '#f3f1f7' : '#222222' } }, placement.item.name)),
      ),
    );
  });

  return (
    <View style={{ flex: 1 }}>
      <div
        style={containerStyle}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
      >
        <div style={stageStyle}>
          <div style={cabinetStyle}>
            {panels}
            {shelves}
            {rodEl}
            {garmentNodes}
            {doors}
          </div>
        </div>
        {hintVisible ? (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 10, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
            <span style={{ fontSize: 11, color: dark ? '#aca7b7' : '#6d6876', background: dark ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.7)', padding: '4px 10px', borderRadius: 999 }}>
              Drag to look around · tap a piece for info
            </span>
          </div>
        ) : null}
      </div>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', paddingVertical: 8 }}>
        <Pressable onPress={() => setZoom((z) => Math.min(1.6, z + 0.15))} style={({ pressed }) => [styles.zoomBtn, { opacity: pressed ? 0.7 : 1 }]}>
          <Ionicons name="add" size={16} color={colors.text} />
        </Pressable>
        <Pressable onPress={() => setZoom((z) => Math.max(0.7, z - 0.15))} style={({ pressed }) => [styles.zoomBtn, { opacity: pressed ? 0.7 : 1 }]}>
          <Ionicons name="remove" size={16} color={colors.text} />
        </Pressable>
        <Ionicons name="hand-left-outline" size={14} color={colors.textMuted} />
        <AppText variant="caption" color={colors.textMuted}>
          Drag to look around · tap a piece for info
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  zoomBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(127,127,127,0.12)',
  },
});