import React, { forwardRef } from 'react';
import {
  SoapBubbleButton,
  SoapBubbleIconButton,
  type SoapBubbleButtonProps,
  type SoapBubbleIconButtonProps,
} from '@/components/soap-bubble';

export type BubbleTone = 'wine' | 'sand' | 'sage' | 'glass' | 'wine-glass';
export type BubbleSize = 'xs' | 'sm' | 'md' | 'lg';

const TONE_MATERIAL: Record<
  BubbleTone,
  {
    tint: string;
    opacity: number;
    soapHighlightColor: string;
    soapShadeColor: string;
    oilOpacity: number;
    iridescence: number;
    textClass: string;
  }
> = {
  wine: {
    tint: '#7F011F',
    opacity: 0.92,
    soapHighlightColor: '#F5EBD0',
    soapShadeColor: '#5A0318',
    oilOpacity: 0.2,
    iridescence: 0.45,
    textClass: 'text-[#F5EBD0]',
  },
  sage: {
    tint: '#2D5F4E',
    opacity: 0.92,
    soapHighlightColor: '#F5EBD0',
    soapShadeColor: '#204538',
    oilOpacity: 0.2,
    iridescence: 0.45,
    textClass: 'text-[#F5EBD0]',
  },
  sand: {
    tint: '#F5EBD0',
    opacity: 0.88,
    soapHighlightColor: '#FFFFFF',
    soapShadeColor: '#D6C6A5',
    oilOpacity: 0.18,
    iridescence: 0.48,
    textClass: 'text-[#7F011F]',
  },
  glass: {
    tint: '#FBF6E8',
    opacity: 0.62,
    soapHighlightColor: '#FFFFFF',
    soapShadeColor: '#DED0B4',
    oilOpacity: 0.22,
    iridescence: 0.52,
    textClass: 'text-[#1F1215]',
  },
  'wine-glass': {
    tint: '#F5EBD0',
    opacity: 0.13,
    soapHighlightColor: '#F5EBD0',
    soapShadeColor: '#610A1E',
    oilOpacity: 0.2,
    iridescence: 0.48,
    textClass: 'text-[#F5EBD0]',
  },
};

const SIZE_STYLES: Record<BubbleSize, React.CSSProperties> = {
  xs: { minHeight: '2.2em', padding: '0 0.85em' },
  sm: { minHeight: '2.5em', padding: '0 1.05em' },
  md: { minHeight: '2.75em', padding: '0 1.25em' },
  lg: { minHeight: '3.05em', padding: '0 1.5em' },
};

const ICON_SIZE_STYLES: Record<BubbleSize, React.CSSProperties> = {
  xs: { width: '2.15em', height: '2.15em', minHeight: '2.15em', padding: 0 },
  sm: { width: '2.45em', height: '2.45em', minHeight: '2.45em', padding: 0 },
  md: { width: '2.75em', height: '2.75em', minHeight: '2.75em', padding: 0 },
  lg: { width: '3.05em', height: '3.05em', minHeight: '3.05em', padding: 0 },
};

export interface BubbleButtonProps extends SoapBubbleButtonProps {
  tone?: BubbleTone;
  size?: BubbleSize;
}

export const BubbleButton = forwardRef<HTMLButtonElement, BubbleButtonProps>(
  function BubbleButton(
    { tone = 'glass', size = 'sm', className = '', style, radius = 9999, ...props },
    ref,
  ) {
    const m = TONE_MATERIAL[tone];
    return (
      <SoapBubbleButton
        ref={ref}
        tint={m.tint}
        opacity={m.opacity}
        soapHighlightColor={m.soapHighlightColor}
        soapShadeColor={m.soapShadeColor}
        oilOpacity={m.oilOpacity}
        iridescence={m.iridescence}
        radius={radius}
        style={{ ...SIZE_STYLES[size], ...style }}
        className={`${m.textClass} whitespace-nowrap shrink-0 select-none ${className}`.trim()}
        {...props}
      />
    );
  },
);

export interface BubbleIconButtonProps extends SoapBubbleIconButtonProps {
  tone?: BubbleTone;
  size?: BubbleSize;
}

export const BubbleIconButton = forwardRef<HTMLButtonElement, BubbleIconButtonProps>(
  function BubbleIconButton(
    { tone = 'glass', size = 'sm', className = '', style, ...props },
    ref,
  ) {
    const m = TONE_MATERIAL[tone];
    return (
      <SoapBubbleIconButton
        ref={ref}
        tint={m.tint}
        opacity={m.opacity}
        soapHighlightColor={m.soapHighlightColor}
        soapShadeColor={m.soapShadeColor}
        oilOpacity={m.oilOpacity}
        iridescence={m.iridescence}
        style={{ ...ICON_SIZE_STYLES[size], ...style }}
        className={`${m.textClass} shrink-0 select-none ${className}`.trim()}
        {...props}
      />
    );
  },
);
