import {LoginResponseType} from '../../../../types/LoginResponse.type';
import {AuthService} from '../../../core/auth/auth.service';
import {Component, OnInit} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {MatSnackBar} from "@angular/material/snack-bar";

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnInit {
  loginForm = new FormGroup({
    email: new FormControl('', [Validators.email, Validators.required]),
    password: new FormControl('', [
      Validators.pattern(/[a-zA-Z0-9]*/),
      Validators.required,
    ]),
  });

  constructor(private auth: AuthService, private router: Router, private _snackBar: MatSnackBar) {
  }

  ngOnInit(): void {
  }

  login(): void {
    if (
      this.loginForm.valid &&
      this.loginForm.value.email &&
      this.loginForm.value.password
    ) {
      this.auth
        .login(this.loginForm.value.email, this.loginForm.value.password)
        .subscribe({
          next: (loginResponse: LoginResponseType) => {
            if (
              loginResponse.error ||
              !loginResponse.accessToken ||
              !loginResponse.refreshToken ||
              !loginResponse.userId ||
              !loginResponse.fullName
            ) {
              this._snackBar.open('Ошибка авторизации!');
              throw new Error(
                loginResponse.message
                  ? loginResponse.message
                  : 'error with on login'
              );
            }

            this._snackBar.open('Вы успешно вошли с систему!');
            this.router.navigate(['/choice'])
          },
          error: (error) => {
            this._snackBar.open('Ошибка авторизации, неверный email или пароль');
            throw new Error(error.error.message);
          },
        });
    }
  }
}
