import { Injectable, inject } from '@angular/core';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, user } from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private router = inject(Router);

  user$ = user(this.auth);

  async register(email: string, password: string, name: string) {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    await setDoc(doc(this.firestore, 'users', cred.user.uid), {
      name,
      email,
      budgetGoal: 0,
      createdAt: new Date()
    });
    this.router.navigate(['/dashboard']);
  }

  async login(email: string, password: string) {
    await signInWithEmailAndPassword(this.auth, email, password);
    this.router.navigate(['/dashboard']);
  }

  async logout() {
    await signOut(this.auth);
    this.router.navigate(['/login']);
  }

  async getUserProfile(uid: string) {
    const snap = await getDoc(doc(this.firestore, 'users', uid));
    return snap.data();
  }

  async updateUserProfile(uid: string, data: any) {
    await setDoc(doc(this.firestore, 'users', uid), data, { merge: true });
  }
}