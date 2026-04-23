import { Component, inject, OnInit } from '@angular/core';
import { NgFor, NgIf, CurrencyPipe } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { BudgetService, Budget } from '../../services/budget.service';
import { TransactionService, Transaction } from '../../services/transaction.service';
import { CategoryService, Category, DEFAULT_CATEGORIES } from '../../services/category.service';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
  selector: 'app-budget',
  imports: [NgFor, NgIf, CurrencyPipe, ReactiveFormsModule, MatCardModule, MatButtonModule,
    MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatProgressBarModule],
  templateUrl: './budget.component.html',
  styleUrl: './budget.component.css'
})
export class BudgetComponent implements OnInit {
  authService = inject(AuthService);
  budgetService = inject(BudgetService);
  transactionService = inject(TransactionService);
  categoryService = inject(CategoryService);
  fb = inject(FormBuilder);

  budgets: Budget[] = [];
  transactions: Transaction[] = [];
  categories: Category[] = [...DEFAULT_CATEGORIES];
  userId = '';
  showForm = false;
  currentMonth = new Date().toISOString().slice(0, 7);

  form = this.fb.group({
    category: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(1)]],
    month: [this.currentMonth, Validators.required]
  });

  ngOnInit() {
    this.authService.user$.subscribe(user => {
      if (user) {
        this.userId = user.uid;
        this.budgetService.getBudgets(user.uid).subscribe(b => this.budgets = b);
        this.transactionService.getTransactions(user.uid).subscribe(t => this.transactions = t);
        this.categoryService.getCategories(user.uid).subscribe(c => {
          this.categories = [...DEFAULT_CATEGORIES, ...c];
        });
      }
    });
  }

  getSpent(category: string, month: string): number {
    return this.transactions
      .filter(t => t.type === 'expense' && t.category === category && t.date.startsWith(month))
      .reduce((sum, t) => sum + t.amount, 0);
  }

  getProgress(budget: Budget): number {
    const spent = this.getSpent(budget.category, budget.month);
    return Math.min((spent / budget.amount) * 100, 100);
  }

  getProgressColor(budget: Budget): string {
    const progress = this.getProgress(budget);
    if (progress >= 100) return 'warn';
    if (progress >= 80) return 'accent';
    return 'primary';
  }

  async submit() {
    if (this.form.invalid) return;
    await this.budgetService.addBudget({
      category: this.form.value.category!,
      amount: this.form.value.amount!,
      month: this.form.value.month!,
      userId: this.userId
    });
    this.form.reset({ month: this.currentMonth });
    this.showForm = false;
  }

  async delete(id: string) {
    await this.budgetService.deleteBudget(id);
  }
}