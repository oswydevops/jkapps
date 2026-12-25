import { Component } from '@angular/core';

@Component({
  selector: 'app-logo',
  template: `<img src="favicon.svg" alt="" width="40" height="40" /><span>J.K Apps</span>`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      font-size: 1.4rem;
      font-weight: 600;
    }
  `,
})
export class Logo {}
