import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
  standalone:false
})
export class Login {

  username = '';
  password = '';
  errorMessage: string='';

  constructor(private router: Router) { }

  onSubmit() {
    if (this.username === 'admin' && this.password === 'admin123') {
      this.router.navigate(['/admin/add-city']);
    } else {
      this.errorMessage='Invalid username or password';
      alert('Invalid credentials');
    }
  }
}
