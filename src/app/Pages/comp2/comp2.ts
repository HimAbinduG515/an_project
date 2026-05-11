import { Component} from '@angular/core'; 

@Component({
  selector: 'app-comp2',
  standalone: true, 
  imports: [],
  templateUrl: './comp2.html',
  styleUrl: './comp2.css',
})
export class Comp2 {
  isOpen = false;

  open() {
    this.isOpen = true;
  }
  close(){
    this.isOpen = false;
  }
}
