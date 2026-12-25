import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { I18n } from '../core/i18n';
import { WHATSAPP } from '../core/site.config';
import { DownloadButton } from '../ui/download-button';
import { Icon } from '../ui/icon';
import { LoadError } from '../ui/load-error';
import { Scene3d } from '../ui/scene-3d';
import { SoonNotice } from '../ui/soon-notice';
import { SwapIcon } from '../ui/swap-icon';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Icon, SwapIcon, Scene3d, DownloadButton, SoonNotice, LoadError],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly api = inject(Api);
  protected readonly whatsapp = WHATSAPP;
  protected readonly t = inject(I18n).t;
}
