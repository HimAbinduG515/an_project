import { Component } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router'; 

@Component({
  selector: 'app-global',
  standalone: true,
  imports: [RouterOutlet], 
  templateUrl: './global.html',
  styleUrl: './global.css',
})
export class Global {
  steps = ['comp1', 'comp2', 'comp3', 'comp4', 'comp5','comp6'];
  currentIndex = 1;

  constructor(private router: Router) {}

  move(dir: number) {
    const next = this.currentIndex + dir;
    if (next >= 0 && next < this.steps.length) {
      this.goToStep(next);
    }
  }

  goToStep(index: number) {
    this.currentIndex = index;
    this.router.navigate(['global', this.steps[this.currentIndex]]);
  }
}
