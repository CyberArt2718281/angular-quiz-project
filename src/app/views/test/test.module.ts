import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';

import {TestRoutingModule} from './test-routing.module';
import {ChoiceComponent} from './choice/choice.component';
import {TestComponent} from './test/test.component';
import {ResultsComponent} from './results/results.component';
import {FormsModule} from "@angular/forms";
import { AnswersComponent } from './answers/answers.component';


@NgModule({
  declarations: [
    ChoiceComponent,
    TestComponent,
    ResultsComponent,
    AnswersComponent,

  ],
  imports: [
    CommonModule,
    TestRoutingModule,
    FormsModule
  ]
})
export class TestModule { }
