import { Component } from '@angular/core';
import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { NotificacionToastComponent } from '../notification-toast/notification-toast.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    NotificacionToastComponent
  ],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class Layout {

}