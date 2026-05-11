import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, MinLengthValidator } from '@angular/forms';

@Component({
  selector: 'app-comp5',
  standalone: true,
  imports: [CommonModule, FormsModule,],
  templateUrl: './comp5.html',
  styleUrl: './comp5.css'
})
export class Comp5 {

  isDone = false;
  snackbarMessage = '';
  showSnackbar = false;
  snackbarTimeout: ReturnType<typeof setTimeout> | undefined;

  formData = {
    fname: '',
    lname: '',
    pwd: '',
    cpwd: '',
    email: '',
    add: '',
    twit: '',
    angel: '',
    link: '',
  };

  steps = [
    { id: 1, title: 'Details', description: 'Name & Email' },
    { id: 2, title: 'Password', description: 'Secure your account' },
    { id: 3, title: 'Invite your team', description: 'Start collaborating with your team' },
    { id: 4, title: 'Add your socials', description: 'Share posts to your social accounts' },
    { id: 5, title: 'Confirm Details', description: 'Recheck your details' }
  ];

  currentStep = signal(1);
  nextStep() {
    if (this.currentStep() === 1) {
      if (!this.formData.fname || !this.formData.lname || !this.formData.email) {
        this.gets("Please fill out all the details.");
        return;
      }
    }
    if (this.currentStep() === 2) {
      if (!this.formData.pwd || !this.formData.cpwd) {
        this.gets("Pease etner valid Password");
        return;
      }
    }
    if (this.currentStep() === 2) {
      if (this.formData.pwd !== this.formData.cpwd) {
        this.gets("Both your passwords should match");
        return;
      }
    }
    if (this.currentStep() === 2) {
      if (this.formData.pwd.length < 8) {
        this.gets("Your Password should be at least 8 characters");
        return;
      }
    }
    if (this.currentStep() === 3) {
      if (!this.formData.add) {
        this.gets("Enter Your Additional email");
        return;
      }
    }

    if (this.currentStep() < this.steps.length) {
      this.currentStep.update(i => i + 1);
    }
  }

  finish() {
    this.currentStep.set(5);
  }

  Done() {
    this.isDone = true;

  }
  close() {
    this.isDone = false;
    this.clear();
    this.currentStep.set(1);
  }
  showPwd = false;
  showCpwd = false;

  view(field: string) {
    if (field === 'pwd') {
      this.showPwd = !this.showPwd;
    } else {
      this.showCpwd = !this.showCpwd;
    }
  }

  clear() {
    this.formData = {
      fname: '',
      lname: '',
      email: '',
      pwd: '',
      cpwd: '',
      add: '',
      twit: '',
      angel: '',
      link: ''
    };
  }
  goto(id: number) {
    if (id < this.currentStep()) {
      this.currentStep.set(id);
    } else {
      this.nextStep();
    }
  }

    gets(message: string) {
    this.snackbarMessage = message;
    this.showSnackbar = true;
    
  }

  closes() {
    this.showSnackbar = false;
  }

}