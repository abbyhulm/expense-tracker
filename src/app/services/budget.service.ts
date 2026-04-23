import { Injectable, inject } from '@angular/core';
import { Firestore, collection, addDoc, updateDoc, deleteDoc, doc, query, where, collectionData } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

export interface Budget {
  id?: string;
  category: string;
  amount: number;
  month: string;
  userId: string;
}

@Injectable({ providedIn: 'root' })
export class BudgetService {
  private firestore = inject(Firestore);

  getBudgets(userId: string): Observable<Budget[]> {
    const q = query(collection(this.firestore, 'budgets'), where('userId', '==', userId));
    return collectionData(q, { idField: 'id' }) as Observable<Budget[]>;
  }

  addBudget(budget: Budget) {
    return addDoc(collection(this.firestore, 'budgets'), budget);
  }

  updateBudget(id: string, data: Partial<Budget>) {
    return updateDoc(doc(this.firestore, 'budgets', id), data);
  }

  deleteBudget(id: string) {
    return deleteDoc(doc(this.firestore, 'budgets', id));
  }
}