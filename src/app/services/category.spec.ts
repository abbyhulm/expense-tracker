import { Injectable, inject } from '@angular/core';
import { Firestore, collection, addDoc, deleteDoc, doc, query, where, collectionData } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

export interface Category {
  id?: string;
  name: string;
  icon: string;
  color: string;
  userId: string;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { name: 'Food', icon: '🍔', color: '#FF6384', userId: 'default' },
  { name: 'Rent', icon: '🏠', color: '#36A2EB', userId: 'default' },
  { name: 'Travel', icon: '✈️', color: '#FFCE56', userId: 'default' },
  { name: 'Shopping', icon: '🛍️', color: '#4BC0C0', userId: 'default' },
  { name: 'Health', icon: '💊', color: '#9966FF', userId: 'default' },
  { name: 'Entertainment', icon: '🎬', color: '#FF9F40', userId: 'default' },
  { name: 'Salary', icon: '💰', color: '#2ECC71', userId: 'default' },
  { name: 'Other', icon: '📦', color: '#95A5A6', userId: 'default' },
];

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private firestore = inject(Firestore);

  getCategories(userId: string): Observable<Category[]> {
    const q = query(collection(this.firestore, 'categories'), where('userId', '==', userId));
    return collectionData(q, { idField: 'id' }) as Observable<Category[]>;
  }

  addCategory(category: Category) {
    return addDoc(collection(this.firestore, 'categories'), category);
  }

  deleteCategory(id: string) {
    return deleteDoc(doc(this.firestore, 'categories', id));
  }
}