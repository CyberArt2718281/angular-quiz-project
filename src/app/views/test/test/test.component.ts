import {Component, OnDestroy, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {TestService} from "../../../shared/services/test.service";
import {DefaultResponseType} from "../../../../types/DefaultResponseType.type";
import {TestResultType} from "../../../../types/TestType.type";
import {MatSnackBar} from "@angular/material/snack-bar";
import {ActionTestType} from "../../../../types/ActionTestType.enum";
import {UserResultType} from "../../../../types/UserResultType.type";
import {AuthService} from "../../../core/auth/auth.service";

@Component({
  selector: 'app-test',
  templateUrl: './test.component.html',
  styleUrls: ['./styles/test.component.scss']
})
export class TestComponent implements OnInit, OnDestroy {
  timeOut: | any = null;
  test!: TestResultType;
  timerSeconds = 59;
  private interval: any;
  currentQuestionIndex: number = 1;
  readonly userResult: UserResultType[] = [];
  chosenAnswerId: number | null = null;
  actionTestType = ActionTestType;

  constructor(private activeRoute: ActivatedRoute, private router: Router, private testService: TestService, private _snackBar: MatSnackBar, private authService: AuthService,) {
  }

  ngOnInit(): void {
    this.activeRoute.queryParams.subscribe((params) => {
      if (params['id']) {
        this.testService.getUserTest(params['id']).subscribe((res: DefaultResponseType | TestResultType) => {
          if (res) {
            if ((res as DefaultResponseType).error !== undefined) {
              this._snackBar.open('Ошибка получения теста, через три секунды вы будете переменщены на странцу выбора теста');
              this.timeOut = setTimeout(() => {
                this.router.navigate(['/choice']);
              }, 3000);
              throw new Error((res as DefaultResponseType).message)
            }

            this.test = res as TestResultType;
            console.log(this.test);
            this.startTest()
          }
        });
      }
    })
  }

  ngOnDestroy(): void {
    clearTimeout(this.timeOut);
  }

  startTest(): void {

    this.interval = setInterval(
      () => {
        this.timerSeconds--;
        if (this.timerSeconds === 0) {
          clearInterval(this.interval)
          this.complete();
        }
      },
      1000
    )
  }

  get activeQuestion() {
    return this.test.questions[this.currentQuestionIndex - 1]
  }

  complete(): void {
    const userInfo = this.authService.getUserInfo();
    if (userInfo) {
      this.testService.passTest(this.test.id, userInfo.userId, this.userResult).subscribe(res => {
        if (res) {
          if ((res as DefaultResponseType).error !== undefined) {
            throw new Error((res as DefaultResponseType).message)
          }
          this.router.navigate(['/result'], {queryParams: {id: this.test.id}});
        }
      });
    }

  }

  move(action: ActionTestType) {


    const existingResult: UserResultType | undefined = this.userResult.find(item => {
      return item.questionId === this.activeQuestion.id
    });

    if (this.chosenAnswerId) {
      if (existingResult) {
        existingResult.chosenAnswerId = this.chosenAnswerId
      } else {
        this.userResult.push({
          questionId: this.activeQuestion.id,
          chosenAnswerId: this.chosenAnswerId,
        })
      }
    }

    if (action === ActionTestType.next || action === ActionTestType.pass) {
      if (this.currentQuestionIndex === this.test.questions.length) {
        clearInterval(this.interval);
        this.complete()
        return;
      } else {
        this.chosenAnswerId = null;
        this.currentQuestionIndex++
      }

    } else {
      this.currentQuestionIndex--
    }


    const currentResult: UserResultType | undefined = this.userResult.find(item => {
      return item.questionId === this.activeQuestion.id
    });
    if (currentResult) {
      this.chosenAnswerId = currentResult.chosenAnswerId;
    }

  }
}
