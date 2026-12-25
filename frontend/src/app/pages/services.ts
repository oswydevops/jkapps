import { Component, inject } from '@angular/core';
import { Api } from '../core/api';
import { I18n } from '../core/i18n';
import { BrandName } from '../ui/brand-paths';
import { Icon } from '../ui/icon';
import { LoadError } from '../ui/load-error';

@Component({
  selector: 'app-services',
  imports: [Icon, LoadError],
  template: `
    <header class="wrap page-head">
      <h1>
        {{ t().services.title[0] }} <span class="hot">{{ t().services.title[1] }}</span>
      </h1>
      <p class="lead">
        {{ t().services.lead }}
      </p>
    </header>

    @if (api.servicesResource.error()) {
      <div class="wrap">
        <app-load-error what="services" [resource]="api.servicesResource" />
      </div>
    }

    <section class="wrap offers" [attr.aria-label]="t().services.offers">
      @for (offer of api.services().offers; track offer.id) {
        <article class="card" [class.featured]="offer.featured">
          <div>
            <h2>{{ offer.title }}</h2>
            <p class="muted">{{ offer.audience }}</p>
            <p class="price">{{ offer.price ?? t().services.custom }}</p>
            <p class="muted">{{ offer.priceNote }}</p>
          </div>
          <ul>
            @for (item of offer.includes; track item) {
              <li><app-icon name="check" />{{ item }}</li>
            }
          </ul>
        </article>
      }
    </section>

    <section class="wrap" [attr.aria-label]="t().services.detail">
      <ul class="card list">
        @for (service of api.services().services; track service.id) {
          <li>
            <span class="ring"><app-icon [name]="service.icon" /></span>
            <div>
              <h2>{{ service.title }}</h2>
              <p class="muted">{{ service.summary }}</p>
            </div>
            <ul>
              @for (item of service.includes; track item) {
                <li><app-icon name="check" />{{ item }}</li>
              }
            </ul>
          </li>
        }
      </ul>
    </section>

    <section class="wrap tech">
      <h2>{{ t().services.tech }}</h2>
      <ul>
        @for (item of tech; track item.name) {
          <li><app-icon [name]="item.icon" />{{ item.name }}</li>
        }
      </ul>
    </section>
  `,
  styles: `
    .offers {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      min-height: 230px;
      padding-bottom: 28px;
    }
    article {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 28px;
      padding: 34px;
    }
    .featured {
      border-color: rgb(242 112 58 / 0.7);
      background: linear-gradient(150deg, rgb(203 74 20 / 0.34), rgb(9 56 76 / 0.7) 55%);
    }
    .featured .muted {
      color: var(--soft);
    }
    h2 {
      font-size: 1.75rem;
      margin-bottom: 6px;
    }
    .price {
      margin-top: 26px;
      font-size: 1.6rem;
      font-weight: 600;
      line-height: 1.2;
    }
    article ul,
    .list ul {
      display: grid;
      align-content: start;
      gap: 12px;
    }
    article li,
    .list ul li {
      display: flex;
      gap: 12px;
      line-height: 1.35;
    }
    article li app-icon,
    .list ul app-icon {
      color: var(--ember);
    }
    .list {
      padding-inline: 34px;
    }
    .list > li {
      display: grid;
      grid-template-columns: 62px 1.1fr 1fr;
      gap: 12px 30px;
      padding-block: 38px;
    }
    .list > li + li {
      border-top: 1px solid var(--line);
    }
    .list p {
      max-width: 38ch;
    }
    .tech {
      padding-block: 60px 72px;
    }
    .tech ul {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 18px;
    }
    .tech li {
      --icon: 24px;
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 52px;
      padding: 0 20px 0 16px;
      border: 1px solid var(--line);
      border-radius: 12px;
      background: rgb(20 80 106 / 0.28);
      font-weight: 500;
    }
    .tech app-icon {
      color: var(--sky);
    }
    @media (max-width: 1080px) {
      .offers {
        grid-template-columns: 1fr;
      }
    }
    @media (max-width: 700px) {
      article,
      .list > li {
        grid-template-columns: 1fr;
      }
      article {
        padding: 26px 22px;
      }
      .list {
        padding-inline: 22px;
      }
    }
  `,
})
export class Services {
  protected readonly api = inject(Api);
  protected readonly t = inject(I18n).t;
  protected readonly tech: { icon: BrandName; name: string }[] = [
    { icon: 'flutter', name: 'Flutter' },
    { icon: 'angular', name: 'Angular' },
    { icon: 'react', name: 'React' },
    { icon: 'nestjs', name: 'NestJS' },
    { icon: 'nodedotjs', name: 'Node.js' },
    { icon: 'docker', name: 'Docker' },
    { icon: 'apachekafka', name: 'Kafka' },
  ];
}
