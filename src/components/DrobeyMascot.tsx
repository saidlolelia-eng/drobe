import { useRef } from 'react';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect } from 'react-native-svg';

let mascotCounter = 0;

interface DrobeyMascotProps {
  size?: number;
  /** Adds a soft rounded tile behind Drobey. */
  tile?: boolean;
  tileColor?: string;
}

export function DrobeyMascot({ size = 96, tile = false, tileColor = '#EFEAF9' }: DrobeyMascotProps) {
  const idRef = useRef(`drobey${++mascotCounter}`);
  const gradientId = idRef.current;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" accessibilityLabel="Drobey, your Drobe assistant">
      <Defs>
        <RadialGradient id={gradientId} cx="35%" cy="22%" r="92%">
          <stop offset="0" stopColor="#EFE8FD" />
          <stop offset="0.5" stopColor="#C7B6F0" />
          <stop offset="1" stopColor="#9D86D8" />
        </RadialGradient>
      </Defs>
      {tile ? (
        <>
          <Rect x="0" y="0" width="200" height="200" rx="62" fill={tileColor} />
          <Circle cx="162" cy="44" r="7" fill="#FFFFFF" opacity="0.7" />
          <Circle cx="36" cy="150" r="5" fill="#FFFFFF" opacity="0.55" />
          <Path d="M172 128 L175 136 L183 139 L175 142 L172 150 L169 142 L161 139 L169 136 Z" fill="#FFFFFF" opacity="0.8" />
        </>
      ) : null}
      <Ellipse cx="100" cy="180" rx="56" ry="7" fill="#1A1428" opacity="0.12" />
      <Path d="M45 113 Q24 107 28 90" stroke="#B9A7E8" strokeWidth="11" strokeLinecap="round" fill="none" />
      <Path d="M155 113 Q176 107 172 90" stroke="#B9A7E8" strokeWidth="11" strokeLinecap="round" fill="none" />
      <Circle cx="68" cy="129" r="29" fill={`url(#${gradientId})`} />
      <Circle cx="132" cy="129" r="29" fill={`url(#${gradientId})`} />
      <Circle cx="100" cy="108" r="54" fill={`url(#${gradientId})`} />
      <Rect x="59" y="123" width="82" height="33" rx="16.5" fill={`url(#${gradientId})`} />
      {/* beret */}
      <Ellipse cx="112" cy="51" rx="32" ry="12.5" transform="rotate(-10 112 51)" fill="#2B2638" />
      <Path d="M104 41 Q102 29 110 25" stroke="#2B2638" strokeWidth="5" strokeLinecap="round" fill="none" />
      <Path d="M88 48 Q112 40 136 47" stroke="#4A435B" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.8" />
      {/* face */}
      <Circle cx="83" cy="106" r="5.2" fill="#221D30" />
      <Circle cx="117" cy="106" r="5.2" fill="#221D30" />
      <Circle cx="81.4" cy="104.2" r="1.5" fill="#FFFFFF" />
      <Circle cx="115.4" cy="104.2" r="1.5" fill="#FFFFFF" />
      <Path d="M91 119 Q100 128 109 119" stroke="#221D30" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <Ellipse cx="71" cy="121" rx="6" ry="3.4" fill="#E7A8CF" opacity="0.65" />
      <Ellipse cx="129" cy="121" rx="6" ry="3.4" fill="#E7A8CF" opacity="0.65" />
      <Path d="M64 123 Q63 130 66 134" stroke="#A48BDD" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.55" />
      <Path d="M136 123 Q137 130 134 134" stroke="#A48BDD" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.55" />
      <G opacity="0.9">
        <Path d="M43 63 L45 58 L47 63 L52 65 L47 67 L45 72 L43 67 L38 65 Z" fill="#B9A7E8" />
        <Circle cx="160" cy="72" r="3" fill="#D8CCF4" />
      </G>
    </Svg>
  );
}
