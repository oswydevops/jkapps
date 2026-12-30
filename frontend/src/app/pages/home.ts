import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { I18n } from '../core/i18n';
import { WHATSAPP } from '../core/site.config';
import { DownloadButton } from '../ui/download-button';
import { Halo } from '../ui/halo';
import { Icon, IconName } from '../ui/icon';
import { LoadError } from '../ui/load-error';
import { appImage, serviceImage } from '../ui/product-image';
import { Scene3d } from '../ui/scene-3d';
import { SoonNotice } from '../ui/soon-notice';
import { SwapIcon } from '../ui/swap-icon';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Halo, Icon, SwapIcon, Scene3d, DownloadButton, SoonNotice, LoadError],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly api = inject(Api);
  protected readonly whatsapp = WHATSAPP;
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly lang = this.i18n.lang;
  protected readonly appImage = appImage;
  protected readonly serviceImage = serviceImage;
  /** En el orden de t().home.perks. */
  protected readonly perkIcons: IconName[] = ['phone', 'globe', 'whatsapp'];
  protected readonly appNames = computed(() =>
    this.api
      .apps()
      .map((app) => app.name)
      .join(', '),
  );
}
