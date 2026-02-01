import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-city',
  templateUrl: './add-city.html',
  styleUrls: ['./add-city.scss'],
  standalone: false
})
export class AddCity {

  cityName: string = '';
  aqiMean: number = 0;
  aqiStd: number = 0;

  constructor(private router: Router) {}

  addCity() {
    console.log('City:', this.cityName);
    console.log('AQI Mean:', this.aqiMean);
    console.log('AQI Std:', this.aqiStd);

    alert('City AQI Data Added Successfully!');

    // clear form
    this.cityName = '';
    this.aqiMean = 0;
    this.aqiStd = 0;
  }

  logout() {
    this.router.navigate(['/admin/login']);
  }
}
