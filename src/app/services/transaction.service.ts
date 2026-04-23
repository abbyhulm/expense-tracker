import { Injectable, inject } from '@angular/core';
import { Firestore, collection, addDoc, updateDoc, deleteDoc, doc, query, where, collectionData } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

export interface Transaction {
  id?: string;
  amount: number;
  category: string;
  date: string;
  notes: string;
  type: 'income' | 'expense';
  userId: string;
}

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private firestore = inject(Firestore);

  getTransactions(userId: string): Observable<Transaction[]> {
    const q = query(collection(this.firestore, 'transactions'), where('userId', '==', userId));
    return collectionData(q, { idField: 'id' }) as Observable<Transaction[]>;
  }

  addTransaction(transaction: Transaction) {
    return addDoc(collection(this.firestore, 'transactions'), transaction);
  }

  updateTransaction(id: string, data: Partial<Transaction>) {
    return updateDoc(doc(this.firestore, 'transactions', id), data);
  }

  deleteTransaction(id: string) {
    return deleteDoc(doc(this.firestore, 'transactions', id));
  }
}