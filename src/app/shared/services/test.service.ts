import {Injectable} from '@angular/core';
import {Observable} from "rxjs";
import {environment} from "../../../environments/environment";
import {HttpClient} from "@angular/common/http";
import {TestsListType} from "../../../types/TestList.type";
import {DefaultResponseType} from "../../../types/DefaultResponseType.type";
import {TestResultTypeType} from "../../../types/TestResultType.type";
import {TestResultType} from "../../../types/TestType.type";
import {UserResultType} from "../../../types/UserResultType.type";
import {PassTestResponseTypeType} from "../../../types/PassTestResponseType.type";
import {TestAnswersType} from "../../../types/TestAnswersType.type";

@Injectable({
  providedIn: 'root'
})
export class TestService {

  constructor(private http: HttpClient) {
  }


  getTests(): Observable<TestsListType[]> {
    return this.http.get<TestsListType[]>(environment.host + '/tests')
  }


  getUserResults(userId: number): Observable<DefaultResponseType | TestResultTypeType[]> {
    return this.http.get<DefaultResponseType | TestResultTypeType[]>(environment.host + `/tests/results?userId=${userId}`)
  }

  getUserTest(id: number | string): Observable<DefaultResponseType | TestResultType> {
    return this.http.get<DefaultResponseType | TestResultType>(environment.host + `/tests/` + id)
  }


  passTest(id: number | string, userId: string | number, userResult: UserResultType[]): Observable<DefaultResponseType | PassTestResponseTypeType> {
    return this.http.post<DefaultResponseType | PassTestResponseTypeType>(environment.host + `/tests/` + id + '/pass', {
      userId: userId,
      results: userResult
    })
  }

  getResult(id: number | string, userId: string | number): Observable<DefaultResponseType | PassTestResponseTypeType> {
    return this.http.get<DefaultResponseType | PassTestResponseTypeType>(environment.host + `/tests/` + id + `/result?userId=${userId}`)

  }
  getResultDetails(id: number | string, userId: string | number): Observable<DefaultResponseType | TestAnswersType> {
    return this.http.get<DefaultResponseType | TestAnswersType>(environment.host + `/tests/` + id + `/result/details?userId=${userId}`)

  }

}
