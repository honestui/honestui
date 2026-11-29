import type React from 'react';

export interface LogoEntry {
  Component: React.ForwardRefExoticComponent<any>;
  metadata: {
    readonly id: string;
    readonly baseId: string;
    readonly variant: string;
    readonly name: string;
    readonly category: string;
    readonly tags: readonly string[] | undefined;
    readonly viewBox: string;
  };
}
