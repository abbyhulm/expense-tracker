import { Component, inject, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-profile',
  imports: [NgIf, ReactiveFormsModule, MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSnackBarModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  authService = inject(AuthService);
  fb = inject(FormBuilder);
  snackBar = inject(MatSnackBar);

  userId = '';

  form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    budgetGoal: [0]
  });

  ngOnInit() {
    this.authService.user$.subscribe(async user => {
      if (user) {
        this.userId = user.uid;
        const profile = await this.authService.getUserProfile(user.uid);
        if (profile) {
          this.form.setValue({
            name: profile['name'] || '',
            email: profile['email'] || '',
            budgetGoal: profile['budgetGoal'] || 0
          });
        }
      }
    });
  }

  async save() {
    if (this.form.invalid) return;
    await this.authService.updateUserProfile(this.userId, this.form.value);
    this.snackBar.open('Profile updated!', 'Close', { duration: 3000 });
  }
}