import { Component, inject, OnInit } from '@angular/core';
import { NgFor, NgIf, CurrencyPipe } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { TransactionService, Transaction } from '../../services/transaction.service';
import { CategoryService, Category, DEFAULT_CATEGORIES } from '../../services/category.service';
import { FormBuilder, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';

@Component({
  selector: 'app-transactions',
  imports: [NgFor, NgIf, CurrencyPipe, ReactiveFormsModule, FormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatTableModule],
  templateUrl: './transactions.component.html',
  styleUrl: './transactions.component.css'
})
export class TransactionsComponent implements OnInit {
  authService = inject(AuthService);
  transactionService = inject(TransactionService);
  categoryService = inject(CategoryService);
  fb = inject(FormBuilder);

  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  categories: Category[] = [...DEFAULT_CATEGORIES];
  userId = '';
  showForm = false;
  editingId: string | null = null;
  displayedColumns = ['date', 'category', 'notes', 'type', 'amount', 'actions'];

  filterCategory = '';
  filterType = '';
  filterDateFrom = '';
  filterDateTo = '';
  filterAmountMin: number | null = null;
  filterAmountMax: number | null = null;

  form = this.fb.group({
    amount: [0, [Validators.required, Validators.min(0.01)]],
    category: ['', Validators.required],
    date: ['', Validators.required],
    notes: [''],
    type: ['expense', Validators.required]
  });

  ngOnInit() {
    this.authService.user$.subscribe(user => {
      if (user) {
        this.userId = user.uid;
        this.transactionService.getTransactions(user.uid).subscribe(t => {
          this.transactions = t;
          this.applyFilters();
        });
        this.categoryService.getCategories(user.uid).subscribe(c => {
          this.categories = [...DEFAULT_CATEGORIES, ...c];
        });
      }
    });
  }

  applyFilters() {
    this.filteredTransactions = this.transactions.filter(t => {
      if (this.filterCategory && t.category !== this.filterCategory) return false;
      if (this.filterType && t.type !== this.filterType) return false;
      if (this.filterDateFrom && t.date < this.filterDateFrom) return false;
      if (this.filterDateTo && t.date > this.filterDateTo) return false;
      if (this.filterAmountMin !== null && t.amount < this.filterAmountMin) return false;
      if (this.filterAmountMax !== null && t.amount > this.filterAmountMax) return false;
      return true;
    });
  }

  clearFilters() {
    this.filterCategory = '';
    this.filterType = '';
    this.filterDateFrom = '';
    this.filterDateTo = '';
    this.filterAmountMin = null;
    this.filterAmountMax = null;
    this.applyFilters();
  }

  async submit() {
    if (this.form.invalid) return;
    const data: Transaction = {
      amount: this.form.value.amount!,
      category: this.form.value.category!,
      date: this.form.value.date!,
      notes: this.form.value.notes || '',
      type: this.form.value.type === 'income' ? 'income' : 'expense',
      userId: this.userId
    };
    if (this.editingId) {
      await this.transactionService.updateTransaction(this.editingId, data);
      this.editingId = null;
    } else {
      await this.transactionService.addTransaction(data);
    }
    this.form.reset({ type: 'expense' });
    this.showForm = false;
  }

  edit(t: Transaction) {
    this.editingId = t.id!;
    this.form.setValue({
      amount: t.amount,
      category: t.category,
      date: t.date,
      notes: t.notes,
      type: t.type
    });
    this.showForm = true;
  }

  async delete(id: string) {
    await this.transactionService.deleteTransaction(id);
  }

  cancel() {
    this.showForm = false;
    this.editingId = null;
    this.form.reset({ type: 'expense' });
  }
}