import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';

@Component({
  imports: [ReactiveFormsModule, NzFormModule, NzInputModule, NzButtonModule, NzCheckboxModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class LoginComponent implements OnInit {
  status: 'CREATE' | 'PUT' = 'CREATE';
  private fb = inject(FormBuilder);
  private router = inject(Router);

  showPassword = false;
  isLoading = false;
  formLogin: FormGroup;
  constructor() {
    this.formLogin = this.fb.group({
      email: [null, [Validators.required]],
      password: [null, [Validators.required, Validators.minLength(5)]],
      rememberMe: [false],
    });
  }
  ngOnInit(): void {}

  login() {
    if (this.formLogin.invalid) {
      return;
    }
    const payload = {
      email: this.formLogin.value.email,
      password: this.formLogin.value.password,
    };
    this.isLoading = true;
  }
  register() {
    this.router.navigate(['/register']);
  }
  onSubmit() {
    if (this.formLogin.invalid) {
      Object.values(this.formLogin.controls).forEach((control) => {
        if (control.invalid) {
          control.markAllAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
          this.formLogin.markAllAsTouched();
        }
        return;
      });
    }
    this.login();
  }
}
