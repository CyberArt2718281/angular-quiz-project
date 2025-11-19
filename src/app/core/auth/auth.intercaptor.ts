import {HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from "@angular/common/http";
import {catchError, Observable, switchMap, throwError} from "rxjs";
import {AuthService} from "./auth.service";
import {Injectable} from "@angular/core";
import {RefreshResponseType} from "../../../types/RefreshResponse.type";
import {Router} from "@angular/router";
import {MatSnackBar} from "@angular/material/snack-bar";

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService, private router: Router, private _snackBar: MatSnackBar) {
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    const tokens = this.authService.getTokens()
    if (tokens.accessToken) {


      const authReq = req.clone({
        headers: req.headers.set('x-access-token', tokens.accessToken)
      });
      return next.handle(authReq)
        .pipe(
          catchError((error: HttpErrorResponse) => {
            if (error.status === 401 && !authReq.url.includes('/login') && !authReq.url.includes('/refresh')) {
              return this.handle401Error(authReq, next)
            }
            return throwError(error);
          })
        );
    }
    return next.handle(req);
  }


  handle401Error(req: HttpRequest<any>, next: HttpHandler) {
    return this.authService.refresh()
      .pipe(
        switchMap((res: RefreshResponseType) => {
          if (res && !res.error && res.accessToken && res.refreshToken) {
            this.authService.setTokens(res.accessToken, res.refreshToken);
            const authReq = req.clone({
              headers: req.headers.set('x-access-token', res.accessToken)
            });
            return next.handle(authReq)
          } else {
            return throwError(() => new Error('Repeat request failed.'));
          }
        }),
        catchError((error) => {
          this.authService.removeTokens();
          this.authService.removeUserInfo();
          this.router.navigate(['/']);
          return throwError(() => new Error(error));
        })
      )
  }


}
