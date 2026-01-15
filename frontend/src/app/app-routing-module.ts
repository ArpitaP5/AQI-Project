import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Home } from './home/home';
import { About } from './about/about';
import { AqiLanding } from './aqi-landing/aqi-landing';

const routes: Routes = [
  { path: '', component: Home },
  { path: 'about', component: About },
  { path: 'aqi-dashboard', component: AqiLanding },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
