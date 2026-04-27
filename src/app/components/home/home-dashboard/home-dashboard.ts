import { Component } from '@angular/core';

@Component({
  selector: 'app-home-dashboard',
  standalone: true,
  template: `
    <div class="dashboard-container">
      <img src="assets/Original_Web_Home.PNG" alt="Home" class="dashboard-image" />
    </div>
  `,
  styles: [`
    .dashboard-container {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .dashboard-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  `]
})
export class HomeDashboard {}
