import {Component, input} from '@angular/core';

@Component({
  selector: 'app-error',
  imports: [],
  template: `
    <div class="alert alert-danger d-flex align-items-center" role="alert">
      <i class="bi bi-exclamation-triangle-fill me-2"></i>
      <div class="flex-grow-1">{{ error() }}</div>
      <ng-content></ng-content>
    </div>
  `,
  styles: [``]
})
export class Error {

  error = input.required<string | null>();

}
