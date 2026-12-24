import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../cors/services/auth.service';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NZ_ICONS } from 'ng-zorro-antd/icon';
import { EyeOutline, EyeInvisibleOutline } from '@ant-design/icons-angular/icons';
@Component({
  imports: [
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzCheckboxModule,
    RouterLink,
    NzIconModule,
  ],
  providers: [
    {
      provide: NZ_ICONS,
      useValue: [EyeOutline, EyeInvisibleOutline],
    },
  ],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class LoginComponent implements OnInit {
  status: 'CREATE' | 'PUT' = 'CREATE';
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);

  showPassword = false;
  isLoading = false;
  loginError = '';
  formLogin: FormGroup;
  constructor() {
    this.formLogin = this.fb.group({
      email: [null, [Validators.required, Validators.email]],
      password: [null, [Validators.required]],
      rememberMe: [false],
    });
  }
  ngOnInit(): void {}

  login() {
    if (this.formLogin.invalid || this.isLoading) {
      this.formLogin.markAllAsTouched();
      return;
    }
    const payload = {
      email: String(this.formLogin.value.email ?? '').trim(),
      password: this.formLogin.value.password,
    };
    this.isLoading = true;
    this.loginError = '';
    this.authService.login(payload).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigateByUrl(this.authService.getDashboardUrl());
      },
      error: (error) => {
        this.isLoading = false;
        this.loginError =
          error?.error?.message || 'Email hoặc mật khẩu không chính xác. Vui lòng thử lại.';
      },
    });
  }
  register() {
    this.router.navigate(['/register']);
  }
  onSubmit() {
    if (this.formLogin.invalid) {
      this.formLogin.markAllAsTouched();
      return;
    }
    this.login();
  }
}
