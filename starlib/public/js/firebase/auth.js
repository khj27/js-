import { auth } from './init.js';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export const AuthAPI = {
  register: (email, password) => createUserWithEmailAndPassword(auth, email, password),
  login: (email, password) => signInWithEmailAndPassword(auth, email, password),
  logout: () => signOut(auth),
  onChange: (cb) => onAuthStateChanged(auth, cb),
  current: () => auth.currentUser
};

// 헤더 네비 표시 토글(공통 UI)
export function initFirebaseAuthUI() {
  const loginLink = document.querySelector('#nav-login');
  const myLink = document.querySelector('#nav-my');
  onAuthStateChanged(auth, (user) => {
    const loggedIn = !!user;
    if (loginLink) loginLink.hidden = loggedIn;
    if (myLink) myLink.hidden = !loggedIn;
  });
}
