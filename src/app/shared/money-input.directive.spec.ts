import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MoneyInputDirective } from './money-input.directive';

@Component({
  imports: [FormsModule, ReactiveFormsModule, MoneyInputDirective],
  template: `
    <input appMoney [formControl]="control" />
    <input appMoney [(ngModel)]="amount" />
  `,
})
class TestHost {
  readonly control = new FormControl<number | null>(null);
  readonly amount = signal<number | null>(1234.56);
}

describe('MoneyInputDirective', () => {
  beforeAll(() => registerLocaleData(localePt));

  async function createHost(locale = 'pt-BR') {
    TestBed.configureTestingModule({
      imports: [TestHost],
      providers: [{ provide: LOCALE_ID, useValue: locale }],
    });
    const fixture = TestBed.createComponent(TestHost);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const [control, model] = fixture.nativeElement.querySelectorAll('input') as HTMLInputElement[];
    return { host: fixture.componentInstance, control, model };
  }

  function type(el: HTMLInputElement, key: string): void {
    el.value += key;
    el.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }));
  }

  function backspace(el: HTMLInputElement): void {
    el.value = el.value.slice(0, -1);
    el.dispatchEvent(new InputEvent('input', { inputType: 'deleteContentBackward' }));
  }

  it('fills from the cents as digits are typed', async () => {
    const { host, control } = await createHost();
    const displayed = [...'123456'].map((digit) => {
      type(control, digit);
      return control.value;
    });
    expect(displayed).toEqual(['0,01', '0,12', '1,23', '12,34', '123,45', '1.234,56']);
    expect(host.control.value).toBe(1234.56);
  });

  it('removes digits from the right and empties the field at zero', async () => {
    const { host, control } = await createHost();
    host.control.setValue(0.12);
    backspace(control);
    expect(control.value).toBe('0,01');
    backspace(control);
    expect(control.value).toBe('');
    expect(host.control.value).toBeNull();
  });

  it('accepts a typed zero', async () => {
    const { host, control } = await createHost();
    type(control, '0');
    expect(control.value).toBe('0,00');
    expect(host.control.value).toBe(0);
  });

  it('ignores letters and digits beyond the limit', async () => {
    const { host, control } = await createHost();
    type(control, 'a');
    expect(host.control.value).toBeNull();
    host.control.setValue(12345678901.23);
    type(control, '4');
    expect(host.control.value).toBe(12345678901.23);
  });

  it('works with ngModel and takes the separators from the injected locale', async () => {
    const { host, model } = await createHost('en-US');
    expect(model.value).toBe('1,234.56');
    type(model, '7');
    expect(model.value).toBe('12,345.67');
    expect(host.amount()).toBe(12345.67);
  });

  it('keeps the caret at the end when the field is clicked', async () => {
    const { host, control } = await createHost();
    host.control.setValue(12.34);
    control.focus();
    control.setSelectionRange(0, 0);
    control.click();
    await new Promise((resolve) => setTimeout(resolve));
    expect(control.selectionStart).toBe(control.value.length);
  });
});
