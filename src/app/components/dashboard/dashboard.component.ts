import { Component, inject, OnInit } from '@angular/core';
import { AsyncPipe, NgIf, NgFor, CurrencyPipe } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { TransactionService, Transaction } from '../../services/transaction.service';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { BaseChartDirective } from 'ng2-charts';
import { Chart, ChartData, ChartOptions, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  imports: [AsyncPipe, NgIf, NgFor, CurrencyPipe, MatCardModule, MatIconModule, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  authService = inject(AuthService);
  transactionService = inject(TransactionService);

  transactions: Transaction[] = [];
  totalIncome = 0;
  totalExpenses = 0;
  balance = 0;

  pieChartData: ChartData<'pie'> = { labels: [], datasets: [{ data: [] }] };
  barChartData: ChartData<'bar'> = {
    labels: ['Income', 'Expenses'],
    datasets: [{ data: [0, 0], backgroundColor: ['#2ECC71', '#E74C3C'], label: 'Overview' }]
  };
  pieChartOptions: ChartOptions = { responsive: true };
  barChartOptions: ChartOptions = { responsive: true };

  ngOnInit() {
    this.authService.user$.subscribe(user => {
      if (user) {
        this.transactionService.getTransactions(user.uid).subscribe(transactions => {
          this.transactions = transactions;
          this.calculateSummary();
        });
      }
    });
  }

  calculateSummary() {
    this.totalIncome = this.transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    this.totalExpenses = this.transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    this.balance = this.totalIncome - this.totalExpenses;

    // Pie chart - category breakdown
    const categoryMap: { [key: string]: number } = {};
    this.transactions.filter(t => t.type === 'expense').forEach(t => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    });
    this.pieChartData = {
      labels: Object.keys(categoryMap),
      datasets: [{ data: Object.values(categoryMap) }]
    };

    // Bar chart
    this.barChartData = {
      labels: ['Income', 'Expenses'],
      datasets: [{ data: [this.totalIncome, this.totalExpenses], backgroundColor: ['#2ECC71', '#E74C3C'], label: 'Overview' }]
    };
  }
}