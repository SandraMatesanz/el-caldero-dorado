import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';  // Importamos RouterModule
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [  // Importamos los módulos necesarios
    RouterModule,  // Necesario para el enrutamiento
    HeaderComponent,
    FooterComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'el-caldero-dorado';
}
