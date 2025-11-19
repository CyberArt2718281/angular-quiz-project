import {Component, OnInit} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {AuthService} from "../../../core/auth/auth.service";
import {MatSnackBar} from "@angular/material/snack-bar";
import {Router} from "@angular/router";
import {SignUpResponse} from "../../../../types/SignUpResponseType.type";
import {LoginResponseType} from "../../../../types/LoginResponse.type";

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
})
export class SignupComponent implements OnInit {
  signUpForm = new FormGroup({
    name: new FormControl('', [
      Validators.pattern(/^[A-ZА-ЯЁ][а-яёa-z]+\s*$/),
      Validators.required,
    ]),
    lastName: new FormControl('', [
      Validators.pattern(/^[A-ZА-ЯЁ][а-яёa-z]+\s*$/),
      Validators.required,
    ]),
    email: new FormControl('', [Validators.email, Validators.required]),
    password: new FormControl('', [
      Validators.pattern(/.*(?=.{8,})(?=.*[a-zA-Z])(?=.*\d)(?=.*[!#$%&? "]).*/),
      Validators.required,
    ]),
    agree: new FormControl(false, [Validators.required])
  });

  constructor(private auth: AuthService, private _snackBar: MatSnackBar, private router: Router) {
  }

  ngOnInit(): void {
  }

  signUp(): void {
    if (
      this.signUpForm.valid &&
      this.signUpForm.value.name &&
      this.signUpForm.value.lastName &&
      this.signUpForm.value.email &&
      this.signUpForm.value.password &&
      this.signUpForm.value.agree
    ) {
      this.auth
        .signUp(this.signUpForm.value.name, this.signUpForm.value.lastName, this.signUpForm.value.email, this.signUpForm.value.password)
        .subscribe({
          next: (signUpResponse: SignUpResponse) => {

            if (signUpResponse.error || !signUpResponse.user) {
              this._snackBar.open('Ошибка при регистрации!');
              throw new Error(
                signUpResponse.message
                  ? signUpResponse.message
                  : 'error with on signup'
              );
            }
            if (this.signUpForm.value.email && this.signUpForm.value.password) {
              this.auth
                .login(this.signUpForm.value.email, this.signUpForm.value.password)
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

                    this.router.navigate(['/choice'])
                  },
                  error: (error) => {
                    this._snackBar.open('Ошибка авторизации, неверный email или пароль');
                    throw new Error(error.error.message);
                  },
                });
            }
          },
          error: (error) => {
            this._snackBar.open('Ошибка при регистрации');
            throw new Error(error.error.message);
          },
        });
    }
  }
}
