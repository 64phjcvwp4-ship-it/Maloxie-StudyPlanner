import type { HTMLAttributes } from 'react';

export interface PlasmaProps extends HTMLAttributes<HTMLDivElement> {
  color?: string;
  speed?: number;
  direction?: 'forward' | 'reverse' | 'pingpong';
  scale?: number;
  twist?: number;
  wave?: number;
  softness?: number;
  shine?: number;
  brightness?: number;
  grain?: number;
  quality?: number;
  mouseInteractive?: boolean;
  intro?: boolean;
  fade?: number;
  opacity?: number;
  lightMode?: boolean;
  paused?: boolean;
  dpr?: number;
  className?: string;
}

export declare const Plasma: React.ComponentType<PlasmaProps>;
export default Plasma;
