import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';

import { IonicModule, IonicRouteStrategy } from '@ionic/angular/lazy';
import { Drivers } from '@ionic/storage';
import { IonicStorageModule } from '@ionic/storage-angular';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';

@NgModule({
  declarations: [AppComponent],
  // LocalStorage se inicia con más fiabilidad dentro del WebView de Android;
  // Ionic Storage sigue gestionando la persistencia y mantiene IndexedDB como respaldo.
  imports: [BrowserModule, IonicModule.forRoot(), IonicStorageModule.forRoot({
    driverOrder: [Drivers.LocalStorage, Drivers.IndexedDB],
  }), AppRoutingModule],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
