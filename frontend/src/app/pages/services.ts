import { Component, inject } from '@angular/core';
import { Api } from '../core/api';
import { I18n } from '../core/i18n';
import { BrandName } from '../ui/brand-paths';
import { Icon } from '../ui/icon';
import { LoadError } from '../ui/load-error';
import { serviceImage } from '../ui/product-image';

@Component({
  selector: 'app-services',
  imports: [Icon, LoadError],
  template: `
    <header class="wrap page-head">
      <h1>
        {{ t().services.title[0] }} <span class="script">{{ t().services.title[1] }}</span>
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
      <ul class="list">
        @for (service of api.services().services; track service.id) {
          <li class="card rise" [id]="service.id">
            <div class="shot">
              @if (serviceImage(service.id, lang()); as image) {
                <img [src]="image" alt="" width="520" height="460" loading="lazy" />
              } @else {
                <span class="ring"><app-icon [name]="service.icon" /></span>
              }
            </div>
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
      border-color: rgb(198 242 78 / 0.65);
      background:
        radial-gradient(26rem 20rem at 100% 0, rgb(150 196 92 / 0.42), transparent),
        linear-gradient(165deg, rgb(40 88 60 / 0.6), rgb(6 30 22 / 0.8));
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
      color: var(--lime);
    }
    .list {
      display: grid;
      gap: 18px;
    }
    .list > li {
      display: grid;
      grid-template-columns: 300px 1.1fr 1fr;
      align-items: center;
      gap: 20px 40px;
      padding: 14px 40px 14px 14px;
      scroll-margin-top: 8px;
    }
    .shot {
      display: grid;
      place-items: center;
      height: 230px;
    }
    .shot img {
      height: 200px;
      object-fit: contain;
      filter: drop-shadow(0 18px 16px rgb(1 12 7 / 0.55));
      transition: transform 0.6s var(--ease);
    }
    .list > li:hover img {
      transform: translateY(-6px) scale(1.04);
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
      border-radius: 999px;
      background: rgb(14 52 38 / 0.6);
      font-weight: 500;
    }
    .tech app-icon {
      color: var(--lime);
    }
    @media (max-width: 1080px) {
      .offers {
        grid-template-columns: 1fr;
      }
    }
    @media (min-width: 701px) and (max-width: 1000px) {
      .list > li {
        grid-template-columns: 220px 1fr;
      }
      .shot {
        grid-row: span 2;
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
      .list > li {
        padding: 8px 22px 28px;
      }
    }
  `,
})
export class Services {
  protected readonly api = inject(Api);
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly lang = this.i18n.lang;
  protected readonly serviceImage = serviceImage;
  protected readonly tech: { icon: BrandName; name: string }[] = [
    { icon: 'flutter', name: 'Flutter' },
    { icon: 'angular', name: 'Angular' },
    { icon: 'react', name: 'React' },
    { icon: 'nodedotjs', name: 'Node.js' },
    { icon: 'nestjs', name: 'NestJS' },
    { icon: 'python', name: 'Python' },
    { icon: 'postgresql', name: 'PostgreSQL' },
    { icon: 'apachekafka', name: 'Kafka' },
    { icon: 'linux', name: 'Linux' },
    { icon: 'nginx', name: 'Nginx' },
    { icon: 'docker', name: 'Docker' },
    { icon: 'git', name: 'Git' },
    { icon: 'googlecloud', name: 'Google Cloud' },
    { icon: 'amazonaws', name: 'AWS' },
    { icon: 'microsoftazure', name: 'Azure' },
    { icon: 'n8n', name: 'n8n' },
    { icon: 'microsoftexcel', name: 'Excel' },
  ];
}
