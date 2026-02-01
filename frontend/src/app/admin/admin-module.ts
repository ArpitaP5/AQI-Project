import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AdminRoutingModule } from './admin-routing-module';

import { Login } from './login/login';
import { AddCity } from './add-city/add-city';

@NgModule({
  declarations: [
    Login,
    AddCity
  ],
  imports: [
    CommonModule,
    FormsModule,
    AdminRoutingModule
  ]
})
export class AdminModule {}
