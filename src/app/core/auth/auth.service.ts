import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {environment} from '../../../environments/environment';
import {Observable, Subject, tap} from 'rxjs'
import {LoginResponseType} from '../../../types/LoginResponse.type'
import {UserInfo} from "../../../types/user-info.type";
import {LogOutResponse} from "../../../types/LogOutResponse.type";
import {SignUpResponse} from "../../../types/SignUpResponseType.type";
import {RefreshResponseType} from "../../../types/RefreshResponse.type";


@Injectable({
  providedIn: 'root',
})

export class AuthService {
  private accessTokenKey = 'accessToken'
  private refreshTokenKey = 'refreshToken'
  private userInfoKey = 'userInfo'

  public isLogin$: Subject<boolean> = new Subject<boolean>();
  private isLogin: boolean = false;

  constructor(private http: HttpClient) {
    this.isLogin = !!localStorage.getItem(this.accessTokenKey);
  }

  login(email: string, password: string): Observable<LoginResponseType> {
    return this.http.post<LoginResponseType>(environment.host + '/login', {
      email, password
    }).pipe(
      tap((loginResponse: LoginResponseType) => {
          if (loginResponse.fullName && loginResponse.userId && loginResponse.refreshToken && loginResponse.accessToken) {
            this.setUserInfo(
              {
                fullName: loginResponse.fullName,
                userId: loginResponse.userId,
              }
            )
            this.setTokens(loginResponse.accessToken, loginResponse.refreshToken);
          }
        }
      )
    );

  }

  logOut$(): Observable<LogOutResponse> {
    const refreshToken: string | null = localStorage.getItem(this.refreshTokenKey)
    return this.http.post<LogOutResponse>(environment.host + '/logout', {
      refreshToken
    });
  }

  refresh():Observable<RefreshResponseType>{
    const refreshToken : string | null = localStorage.getItem(this.refreshTokenKey);
    return this.http.post<RefreshResponseType>(environment.host + '/refresh', {refreshToken})
  }
  signUp(
    name: string,
    lastName: string,
    email: string,
    password: string
  ): Observable<SignUpResponse> {
    return this.http.post<SignUpResponse>(environment.host + '/signup', {
      name, lastName, email, password
    });
  }

  public getLogin() {
    return this.isLogin;
  }

  getTokens(): { accessToken: string | null, refreshToken: string | null } {
    return {
      accessToken: localStorage.getItem(this.accessTokenKey),
      refreshToken: localStorage.getItem(this.refreshTokenKey)
    }
  }

  setTokens(accessToken: string, refreshToken: string) {
    localStorage.setItem(this.accessTokenKey, accessToken)
    localStorage.setItem(this.refreshTokenKey, refreshToken)
    this.isLogin = true;
    this.isLogin$.next(true);
  }

  removeTokens() {
    localStorage.removeItem(this.accessTokenKey)
    localStorage.removeItem(this.refreshTokenKey);
    this.isLogin = false;
    this.isLogin$.next(false);
  }

  setUserInfo(info: UserInfo) {
    localStorage.setItem(this.userInfoKey, JSON.stringify(info))
  }

  removeUserInfo(): void {
    localStorage.removeItem(this.userInfoKey);
  }

  getUserInfo() {
    const userInfo = localStorage.getItem(this.userInfoKey)
    if (userInfo) {
      return JSON.parse(userInfo)
    }
    return null
  }

}
