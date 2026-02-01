import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Home } from './home/home';
import { About } from './about/about';
import { AqiLanding } from './aqi-landing/aqi-landing';
//import { Login } from './admin/login/login';


const routes: Routes = [
  { path: '', component: Home },
  { path: 'about', component: About },
  { path: 'aqi-dashboard', component: AqiLanding },
  //{path:'admin/login', component: Login},
  { path: 'admin', loadChildren: () => import('./admin/admin-module').then(m=> m.AdminModule)}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
