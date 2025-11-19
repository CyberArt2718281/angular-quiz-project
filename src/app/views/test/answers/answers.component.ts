import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {TestService} from "../../../shared/services/test.service";
import {AuthService} from "../../../core/auth/auth.service";
import {DefaultResponseType} from "../../../../types/DefaultResponseType.type";
import {TestAnswersType} from "../../../../types/TestAnswersType.type";
import {TestResultType} from "../../../../types/TestType.type";

@Component({
  selector: 'app-answers',
  templateUrl: './answers.component.html',
  styleUrls: ['./answers.component.scss']
})
export class AnswersComponent implements OnInit {
  test!: TestResultType;
  userInfo: { userId: number; fullName: string; } | null = null;

  constructor(private testService: TestService, private router: Router, private activeRoute: ActivatedRoute, private auth: AuthService) {
  }

  ngOnInit(): void {
    const userInfo = this.auth.getUserInfo();
    if (userInfo) {
      this.userInfo = userInfo;
      this.activeRoute.queryParams.subscribe((params) => {
        if (params['id']) {
          this.testService.getResultDetails(params['id'], userInfo.userId).subscribe((res: DefaultResponseType | TestAnswersType) => {
            if (res) {
              if ((res as DefaultResponseType).error !== undefined) {
                throw new Error((res as DefaultResponseType).message)
              }

              this.test = ((res as TestAnswersType).test as TestResultType);

            }
          });
        }
      })
    }
  }

  getFieldCorrect(answer: { id: number, answer: string, correct?: boolean }): boolean | undefined {
    return answer['correct'];

  }

}
