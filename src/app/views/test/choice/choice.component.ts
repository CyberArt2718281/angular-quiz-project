import {Component, OnInit} from '@angular/core';
import {TestService} from "../../../shared/services/test.service";
import {TestsListType} from "../../../../types/TestList.type";
import {AuthService} from "../../../core/auth/auth.service";
import {DefaultResponseType} from "../../../../types/DefaultResponseType.type";
import {TestResultTypeType} from "../../../../types/TestResultType.type";
import {Router} from "@angular/router";

@Component({
  selector: 'app-choice',
  templateUrl: './choice.component.html',
  styleUrls: ['./choice.component.scss']
})
export class ChoiceComponent implements OnInit {

  tests: TestsListType[] = []

  constructor(private testService: TestService, private authService: AuthService, private router: Router) {
  }

  ngOnInit(): void {
    this.testService.getTests()
      .subscribe((res: TestsListType[]) => {
        this.tests = res;
        const userInfo = this.authService.getUserInfo();
        if (userInfo) {
          this.testService.getUserResults(userInfo.userId).subscribe((result: TestResultTypeType[] | DefaultResponseType) => {
            if (result) {
              if ((result as DefaultResponseType).error !== undefined) {
                throw new Error()
              }
              const testResult = result as TestResultTypeType[];

              if (testResult) {
                this.tests = this.tests.map(test => {
                  const resultItem: TestResultTypeType |
                    undefined = testResult.find(item => item.testId === test.id);
                  if (resultItem) {
                    test.result = resultItem.score + '/' + resultItem.total
                  }
                  return test;
                });
              }
            }

          });
        }
      });


  }

  trackByFn(id: number): number {
    return id;
  }

  chooseTest(id: number) {
    this.router.navigate(['/test', id], {queryParams: {id : id}} );
  }

}
