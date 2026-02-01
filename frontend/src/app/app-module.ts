import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Navbar } from './navbar/navbar';
import { Home } from './home/home';
import { About } from './about/about';
import { AqiLanding } from './aqi-landing/aqi-landing';
import { Forms } from './predict/forms/forms';
import { Results } from './predict/results/results';
import { NgBtspCompModule } from './ng-btsp-comp/ng-btsp-comp-module';
import { ReactiveFormsModule } from '@angular/forms';
//import { Login } from './admin/login/login';
import { HttpClientModule } from '@angular/common/http';



@NgModule({
  declarations: [
    App,
    Navbar,
    Home,
    About,
    AqiLanding,
    Forms,
    Results,
    //Login,

  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    NgBtspCompModule,
    ReactiveFormsModule,
    HttpClientModule,

  ],
  providers: [
    provideBrowserGlobalErrorListeners()
  ],
  bootstrap: [App]
})
export class AppModule { }
