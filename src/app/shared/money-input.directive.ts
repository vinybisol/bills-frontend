import { formatNumber } from '@angular/common';
import { Directive, ElementRef, LOCALE_ID, forwardRef, inject, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Bank-app style amount input: digits enter from the right (1 → 0,01, 12 → 0,12).
 * Works with `formControlName`, `formControl` and `ngModel`; the model is a number or null.
 */
@Directive({
  selector: 'input[appMoney]',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MoneyInputDirective),
      multi: true,
    },
  ],
  host: {
    type: 'text',
    inputmode: 'numeric',
    autocomplete: 'off',
    '(input)': 'onInput($event)',
    '(blur)': 'onTouched()',
    '(focus)': 'moveCaretToEnd()',
    '(click)': 'moveCaretToEnd()',
  },
})
export class MoneyInputDirective implements ControlValueAccessor {
  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly locale = inject(LOCALE_ID);

  readonly decimals = input(2);
  /** Keeps the amount within the range a number represents exactly to the cent. */
  readonly maxDigits = input(13);

  private onChange: (value: number | null) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(value: number | null): void {
    this.el.value = value == null ? '' : this.format(value);
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.el.disabled = disabled;
  }

  protected onInput(event: Event): void {
    const value = this.parse(this.el.value);
    // Deleting down to zero empties the field; typing 0 is a valid amount.
    const isDeleting = (event as InputEvent).inputType?.startsWith('delete') ?? false;
    const next = value === 0 && isDeleting ? null : value;

    this.writeValue(next);
    this.moveCaretToEnd();
    this.onChange(next);
  }

  protected moveCaretToEnd(): void {
    // The browser places the caret after focus/click handlers run, so wait for it.
    setTimeout(() => {
      if (document.activeElement !== this.el) return;
      const end = this.el.value.length;
      this.el.setSelectionRange(end, end);
    });
  }

  private parse(text: string): number | null {
    const digits = text.replace(/\D/g, '');
    if (!digits) return null;
    const significant = digits.replace(/^0+/, '').slice(0, this.maxDigits());
    return Number(significant) / 10 ** this.decimals();
  }

  private format(value: number): string {
    const decimals = this.decimals();
    return formatNumber(value, this.locale, `1.${decimals}-${decimals}`);
  }
}
