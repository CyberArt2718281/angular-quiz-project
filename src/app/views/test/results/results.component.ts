import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {TestService} from "../../../shared/services/test.service";
import {AuthService} from "../../../core/auth/auth.service";
import {DefaultResponseType} from "../../../../types/DefaultResponseType.type";
import {PassTestResponseTypeType} from "../../../../types/PassTestResponseType.type";

@Component({
  selector: 'app-results',
  templateUrl: './results.component.html',
  styleUrls: ['./results.component.scss']
})
export class ResultsComponent implements OnInit {
  result: string = "";
  testId!: number;

  constructor(private router: Router, private testService: TestService, private activatedRoute: ActivatedRoute, private authService: AuthService) {
  }

  ngOnInit(): void {
    const userInfo = this.authService.getUserInfo();
    if (userInfo) {
      this.activatedRoute.queryParams.subscribe((params) => {
        if (params['id']) {
          this.testId = params['id'];

          this.testService.getResult(params['id'], userInfo.userId).subscribe((result) => {
            if (result) {
              if ((result as DefaultResponseType).error !== undefined) {
                throw new Error()
              }
              this.result = (result as PassTestResponseTypeType).score + '/' + (result as PassTestResponseTypeType).total;
            }
          })
        }
      })

    }

  }


}
