import { Component, inject, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { CategoryService, Category, DEFAULT_CATEGORIES } from '../../services/category.service';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-categories',
  imports: [NgFor, NgIf, ReactiveFormsModule, MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css'
})
export class CategoriesComponent implements OnInit {
  authService = inject(AuthService);
  categoryService = inject(CategoryService);
  fb = inject(FormBuilder);

  defaultCategories = DEFAULT_CATEGORIES;
  userCategories: Category[] = [];
  userId = '';
  showForm = false;

  form = this.fb.group({
    name: ['', Validators.required],
    icon: ['📦'],
    color: ['#95A5A6']
  });

  ngOnInit() {
    this.authService.user$.subscribe(user => {
      if (user) {
        this.userId = user.uid;
        this.categoryService.getCategories(user.uid).subscribe(c => {
          this.userCategories = c;
        });
      }
    });
  }

  async submit() {
    if (this.form.invalid) return;
    await this.categoryService.addCategory({
      name: this.form.value.name!,
      icon: this.form.value.icon!,
      color: this.form.value.color!,
      userId: this.userId
    });
    this.form.reset({ icon: '📦', color: '#95A5A6' });
    this.showForm = false;
  }

  async delete(id: string) {
    await this.categoryService.deleteCategory(id);
  }
}