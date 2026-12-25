import { Component, input } from '@angular/core';
import { Icon, IconName } from './icon';

/** Icono que se releva por una copia de sí mismo al pasar el cursor (ver .swap en styles.css). */
@Component({
  selector: 'app-swap-icon',
  imports: [Icon],
  host: { class: 'swap', 'aria-hidden': 'true' },
  template: `<app-icon [name]="name()" /><app-icon [name]="name()" />`,
})
export class SwapIcon {
  readonly name = input<IconName>('arrow');
}
