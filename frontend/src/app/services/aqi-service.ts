import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AqiService {

  constructor(private http: HttpClient) {}

  getAqiData(params: any) {
    return this.http.get('/api/aqi', { params });

  }

  getAllCities() {
    return this.http.get<string[]>(environment.apiUrl + environment.CITIES_PATH);
  }

  getPrediction(data: any) {
    return this.http.post<any>(environment.apiUrl + environment.PREDICT_PATH, data);
  }


}
