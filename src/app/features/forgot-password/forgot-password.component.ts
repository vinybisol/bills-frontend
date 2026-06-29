import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { messageForAuthError } from '../../core/auth/auth-errors';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  readonly error = signal<string | null>(null);
  readonly sent = signal(false);
  readonly submitting = signal(false);

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.error.set(null);
    this.submitting.set(true);
    const { email } = this.form.getRawValue();

    try {
      await this.auth.sendPasswordReset(email);
      this.sent.set(true);
    } catch (err) {
      // Don't reveal whether an account exists — treat "not found" as success.
      if ((err as { code?: string }).code === 'auth/user-not-found') {
        this.sent.set(true);
      } else {
        this.error.set(messageForAuthError(err));
      }
    } finally {
      this.submitting.set(false);
    }
  }
}
