import { Component, computed, input } from '@angular/core';
import { BRAND_PATHS, BrandName } from './brand-paths';

const LINE_PATHS = {
  home: 'M4 11 12 4l8 7v9h-5.500v-5.500h-5V20H4z',
  arrow: 'M4 12h16M13 5l7 7-7 7',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  phone: 'M8 2.8h8a2 2 0 0 1 2 2v14.4a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4.8a2 2 0 0 1 2-2ZM11 18h2',
  globe:
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.400 5.600 12 3Z',
  layers: 'm12 3 9 5-9 5-9-5 9-5ZM3 12.5l9 5 9-5M3 17l9 5 9-5',
  server: 'M4 4h16v7H4zM4 13h16v7H4zM8 7.500h.01M8 16.500h.01M12 7.500h4M12 16.500h4',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15L6 16ZM10 21h4',
  chevron: 'm6 9 6 6 6-6',
  menu: 'M4 8h16M4 16h16',
  close: 'M6 6l12 12M18 6 6 18',
} as const;

export type IconName = keyof typeof LINE_PATHS | BrandName;

@Component({
  selector: 'app-icon',
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true" [class.solid]="brand()">
      <path [attr.d]="path()" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-block;
      flex: none;
      width: var(--icon, 22px);
      height: var(--icon, 22px);
    }
    svg {
      width: 100%;
      height: 100%;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .solid {
      fill: currentColor;
      stroke: none;
    }
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  protected readonly brand = computed(() => this.name() in BRAND_PATHS);
  protected readonly path = computed(
    () => ({ ...LINE_PATHS, ...BRAND_PATHS })[this.name()] as string,
  );
}
