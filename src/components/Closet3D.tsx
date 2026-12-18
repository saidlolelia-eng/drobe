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
import { mapClosetItemsToNodes, nodePosition, hasCloset3DSupport } from '../lib/closetData';
import { isTap, type PointerPoint } from '../lib/dragTap';
import { playTick, playSelect } from '../lib/sounds';

interface Closet3DProps {
  items: ClothingItem[];
  onSelectItem: (item: ClothingItem) => void;
  onAdd: () => void;
}

const CARD_W = 96;
const CARD_H = 128;
const RADIUS = 150;

export function Closet3D({ items, onSelectItem, onAdd }: Closet3DProps) {
  const { colors, dark } = useTheme();
  const nodes = useMemo(() => mapClosetItemsToNodes(items), [items]);
  const [rotY, setRotY] = useState(0);
  const [rotX, setRotX] = useState(-8);
  const [dragging, setDragging] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const dragStart = useRef<PointerPoint | null>(null);
  const lastMove = useRef<PointerPoint | null>(null);
  const velocity = useRef({ x: 0, y: 0 });
  const momentumRef = useRef<number | null>(null);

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
      vy *= 0.92;
      vx *= 0.92;
      if (Math.abs(vy) < 0.05 && Math.abs(vx) < 0.05) {
        momentumRef.current = null;
        return;
      }
      setRotY((r) => r + vy);
      setRotX((r) => Math.max(-35, Math.min(35, r + vx)));
      momentumRef.current = requestAnimationFrame(step);
    };
    momentumRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    if (dragging) return;
    let raf = 0;
    const loop = () => {
      setRotY((r) => r + 0.18);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [dragging]);

  useEffect(() => {
    return () => stopMomentum();
  }, []);

  const handlePointerDown = (e: any) => {
    stopMomentum();
    setDragging(true);
    const pt: PointerPoint = { x: e.clientX ?? e.touches?.[0]?.clientX ?? 0, y: e.clientY ?? e.touches?.[0]?.clientY ?? 0, t: Date.now() };
    dragStart.current = pt;
    lastMove.current = pt;
    velocity.current = { x: 0, y: 0 };
  };

  const handlePointerMove = (e: any) => {
    if (!dragging) return;
    const pt: PointerPoint = { x: e.clientX ?? e.touches?.[0]?.clientX ?? 0, y: e.clientY ?? e.touches?.[0]?.clientY ?? 0, t: Date.now() };
    const prev = lastMove.current;
    if (prev) {
      const dx = pt.x - prev.x;
      const dy = pt.y - prev.y;
      setRotY((r) => r + dx * 0.6);
      setRotX((r) => Math.max(-35, Math.min(35, r + dy * 0.4)));
      velocity.current = { x: dx * 0.6, y: dy * 0.4 };
    }
    lastMove.current = pt;
  };

  const handlePointerUp = (e: any) => {
    const start = dragStart.current;
    const pt: PointerPoint = { x: e.clientX ?? (e.changedTouches?.[0]?.clientX ?? lastMove.current?.x ?? 0), y: e.clientY ?? (e.changedTouches?.[0]?.clientY ?? lastMove.current?.y ?? 0), t: Date.now() };
    const wasTap = start ? isTap(start, pt) : false;
    setDragging(false);
    if (wasTap) {
      // tap on empty area: nothing
    }
    startMomentum();
  };

  if (Platform.OS !== 'web') {
    return (
      <View style={{ padding: 24 }}>
        <AppText variant="body" color={colors.textSecondary} align="center">
          3D closet is available in the web version.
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
        message="Add clothes to see them arranged in 3D."
        actionLabel="Add clothing"
        actionIcon="camera-outline"
        onAction={onAdd}
      />
    );
  }

  const handleCardTap = (item: ClothingItem) => {
    playTick();
    setSelectedId(item.id);
    playSelect();
    onSelectItem(item);
  };

  // Render as HTML for full 3D transform support.
  const h = React.createElement;

  const containerStyle: any = {
    width: '100%',
    minHeight: 340,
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
    height: 320,
    perspective: '900px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  };

  const ringStyle: any = {
    position: 'relative',
    width: 1,
    height: 1,
    transformStyle: 'preserve-3d',
    transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
  };

  const cardNodes = nodes.map((node) => {
    const pos = nodePosition(node.angle, RADIUS);
    const counter = -rotY;
    const isSelected = selectedId === node.id;
    const cardStyle: any = {
      position: 'absolute',
      width: CARD_W,
      height: CARD_H,
      marginLeft: -CARD_W / 2,
      marginTop: -CARD_H / 2,
      transformStyle: 'preserve-3d',
      transform: `translateX(${pos.x}px) translateZ(${pos.z}px) rotateY(${counter}deg)`,
      transition: dragging ? 'none' : 'transform 0.05s linear',
    };
    const innerStyle: any = {
      width: '100%',
      height: '100%',
      borderRadius: 12,
      border: `1px solid ${isSelected ? colors.accentDeep : colors.border}`,
      borderWidth: isSelected ? 2 : 1,
      background: colors.surface,
      overflow: 'hidden',
      boxShadow: dark ? 'none' : '0 4px 12px rgba(0,0,0,0.08)',
    };
    return h(
      'div',
      { key: node.id, style: cardStyle, onClick: () => handleCardTap(node.item) },
      h(
        'div',
        { style: innerStyle },
        node.item.imageUri && !node.item.imageUri.startsWith('demo:')
          ? h('img', { src: node.item.imageUri, alt: node.item.name, style: { width: '100%', height: 92, objectFit: 'cover', display: 'block' } })
          : h('div', { style: { width: '100%', height: 92, background: node.item.colorHex, display: 'flex', alignItems: 'center', justifyContent: 'center' } }, h('span', { style: { color: '#fff', fontSize: 24 } }, '👕')),
        h('div', { style: { padding: 6 } }, h('div', { style: { fontSize: 10, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, node.item.name)),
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
          <div style={ringStyle}>{cardNodes}</div>
        </div>
      </div>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center', paddingVertical: 8 }}>
        <Ionicons name="hand-left-outline" size={14} color={colors.textMuted} />
        <AppText variant="caption" color={colors.textMuted}>
          Drag to rotate · tap a piece for info
        </AppText>
      </View>
    </View>
  );
}