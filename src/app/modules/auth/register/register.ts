import { Component, inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../cors/services/auth.service';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    NzButtonModule,
    NzCheckboxModule,
    NzFormModule,
    NzInputModule,
  ],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class RegisterComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  formRegister: FormGroup;
  submitting = false;
  errorMessage = '';
  successMessage = '';
  showPassword = false;
  showConfirmPassword = false;

  ngOnInit(): void {}
  constructor() {
    this.formRegister = this.fb.group(
      {
        name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', [Validators.required]],
        acceptTerms: [false, [Validators.requiredTrue]],
      },
      { validators: this.passwordsMatch },
    );
  }

  private passwordsMatch(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    return !confirmPassword || password === confirmPassword ? null : { passwordsMismatch: true };
  }

  submit(): void {
    this.errorMessage = '';
    this.successMessage = '';
    if (this.formRegister.invalid) {
      Object.values(this.formRegister.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsDirty();
          control.markAsTouched();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
      return;
    }

    this.submitting = true;
    const { name, email, password } = this.formRegister.getRawValue();
    this.auth.register({ name, email, password }).subscribe({
      next: (response: any) => {
        this.submitting = false;
        this.successMessage =
          response?.message || 'Tạo tài khoản thành công. Bạn có thể đăng nhập ngay.';
        this.formRegister.reset({ acceptTerms: false });
      },
      error: (error) => {
        this.submitting = false;
        this.errorMessage = error?.error?.message || 'Không thể tạo tài khoản. Vui lòng thử lại.';
      },
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
