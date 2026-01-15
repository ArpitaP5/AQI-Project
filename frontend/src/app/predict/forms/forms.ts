import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AqiService } from '../../services/aqi-service';
import { PredictionSignalService } from '../../services/prediction-signal.service';
import aqiDefaults from '../../../assets/aqi-defaults.json';

// Add a type for the defaults
interface AqiDefaults {
  [key: string]: {
    aqi_lag_24h: number;
    aqi_lag_168h: number;
    aqi_lag_8760h: number;
    aqi_lag_17520h: number;
    aqi_roll_mean_24h: number;
    aqi_roll_std_24h: number;
    aqi_roll_mean_168h: number;
    aqi_roll_std_168h: number;
    aqi_roll_mean_720h: number;
  };
}

@Component({
  selector: 'app-forms',
  standalone: false,
  templateUrl: './forms.html',
  styleUrl: './forms.scss',
})
export class Forms {
  aqiForm: FormGroup = new FormGroup({});
  locations_code: any = null;
  locations: string[] = [];

  meridian = true;

  constructor(private fb: FormBuilder, private aqiService: AqiService, private predictionSignal: PredictionSignalService) {

  }

  getForm(defaults: any = null) {
    this.aqiForm = this.fb.group({
      date: [null, [Validators.required]],
      time: [null, [Validators.required]],
      location_code: [null, [Validators.required]],
      aqi_lag_24h: [defaults?.aqi_lag_24h ?? 185, [Validators.required]],
      aqi_lag_168h: [defaults?.aqi_lag_168h ?? 179.5, [Validators.required]],
      aqi_lag_8760h: [defaults?.aqi_lag_8760h ?? 172.95, [Validators.required]],
      aqi_lag_17520h: [defaults?.aqi_lag_17520h ?? 169.5, [Validators.required]],
      aqi_roll_mean_24h: [defaults?.aqi_roll_mean_24h ?? 180.5, [Validators.required]],
      aqi_roll_std_24h: [defaults?.aqi_roll_std_24h ?? 5.25, [Validators.required]],
      aqi_roll_mean_168h: [defaults?.aqi_roll_mean_168h ?? 175.85, [Validators.required]],
      aqi_roll_std_168h: [defaults?.aqi_roll_std_168h ?? 3.75, [Validators.required]],
      aqi_roll_mean_720h: [defaults?.aqi_roll_mean_720h ?? 190.5, [Validators.required]],
    });
  }

  ngOnInit() {
    // let's call the service to get all locations
    this.aqiService.getAllCities().subscribe((data: string[]) => {
      console.log(JSON.stringify(data));

      this.locations_code = data;
      this.locations = Object.keys(data);
    });
    this.getForm();
    this.setupLocationChangeHandler();
  }

  setupLocationChangeHandler() {
    this.aqiForm.get('location_code')?.valueChanges.subscribe((loc: string) => {
      const defaults = (aqiDefaults as unknown as AqiDefaults)[loc];
      if (loc && defaults) {
        const prevDate = this.aqiForm.get('date')?.value;
        const prevTime = this.aqiForm.get('time')?.value;
        this.getForm(defaults);
        this.aqiForm.get('location_code')?.setValue(loc, { emitEvent: false });
        // Restore date and time fields
        this.aqiForm.get('date')?.setValue(prevDate, { emitEvent: false });
        this.aqiForm.get('time')?.setValue(prevTime, { emitEvent: false });
        // Re-attach the handler for future changes
        this.setupLocationChangeHandler();
      }
    });
  }


  onSubmit() {
    if (!this.aqiForm.valid) return;

    const payload = { ...this.aqiForm.value };
    const dateVal = payload.date;
    const timeVal = payload.time;
    let d: Date;

    // Convert ngbDatepicker object to JS Date
    if (dateVal && typeof dateVal === 'object' && 'year' in dateVal && 'month' in dateVal && 'day' in dateVal) {
      d = new Date(dateVal.year, dateVal.month - 1, dateVal.day);
    } else {
      d = new Date(dateVal);
    }

    // Merge time (ngbTimepicker or string)
    if (timeVal) {
      if (typeof timeVal === 'object' && 'hour' in timeVal) {
        const h = Number(timeVal.hour || 0);
        const m = Number(timeVal.minute || 0);
        const s = Number(timeVal.second || 0);
        d.setHours(isNaN(h) ? 0 : h, isNaN(m) ? 0 : m, isNaN(s) ? 0 : s, 0);
      } else if (typeof timeVal === 'string') {
        const parts = timeVal.split(':').map(p => parseInt(p, 10));
        d.setHours(parts[0] || 0, parts[1] || 0, parts[2] || 0, 0);
      } else if (timeVal instanceof Date) {
        d.setHours(timeVal.getHours(), timeVal.getMinutes(), timeVal.getSeconds(), 0);
      }
    }

    // Derive date/time features
    payload.year = d.getFullYear();
    payload.month = d.getMonth() + 1;
    payload.dayofmonth = d.getDate();
    payload.hour = d.getHours();
    // Python weekday: 0 (Monday) .. 6 (Sunday)
    payload.dayofweek = (d.getDay() + 6) % 7;
    payload.dayofyear = Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    payload.weekofyear = (() => {
      const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      const dayNum = (tmp.getUTCDay() + 6) % 7 || 7; // ISO weekday: 1 (Mon) .. 7 (Sun)
      tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
      return Math.ceil((((tmp.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    })();
    payload.quarter = Math.floor((payload.month - 1) / 3) + 1;

    // Map city name to code
    payload.location_code = this.locations_code[payload.location_code];
    delete payload.date;
    delete payload.time;
    console.log(`Payload is: ${JSON.stringify(payload)}`);

    this.aqiService.getPrediction(payload).subscribe((response) => {
      console.log('Prediction response:', response);
      this.predictionSignal.setPrediction(response);
    });
  }
}