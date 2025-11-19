import {Component, OnDestroy, OnInit} from '@angular/core';
import {AuthService} from "../../core/auth/auth.service";
import {UserInfo} from "../../../types/user-info.type";
import {LogOutResponse} from "../../../types/LogOutResponse.type";
import {HttpErrorResponse} from "@angular/common/http";
import {MatSnackBar} from "@angular/material/snack-bar";
import {Router} from "@angular/router";

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit, OnDestroy {

  userInfo: UserInfo | null = null;

  constructor(private authService: AuthService, private _snackBar: MatSnackBar
    , private router: Router) {
    if (this.authService.getLogin()) {
      this.userInfo = this.authService.getUserInfo();
    }
  }

  ngOnInit(): void {
    this.authService.isLogin$.subscribe(isLogin => {
      this.userInfo = isLogin ? this.authService.getUserInfo() : null;
    })
  }

  ngOnDestroy(): void {

  }

  logOut(): void {
    this.authService.logOut$().subscribe({
        next: (value: LogOutResponse) => {
          if (value && !value.error) {
            this.authService.removeTokens();
            this.authService.removeUserInfo();
            this._snackBar.open('Вы успешно вышли из системы!');
            this.router.navigate(['/']);
          } else {
            this._snackBar.open('Ошибка при выходе из системы!');
          }

        },
        error: (error: HttpErrorResponse) => {
          this._snackBar.open('Ошибка при выходе из системы!');
          this.router.navigate(['/login']);
        }
      }
    );
  }
}
