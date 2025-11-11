import { db } from './init.js';
import {
  collection, addDoc, getDocs, query, where, orderBy, serverTimestamp,
  doc, updateDoc, deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const colReviews = () => collection(db, 'reviews');
const colBookmarks = () => collection(db, 'bookmarks');

export const ReviewsDB = {
  async listByBook(bookId) {
    const q = query(colReviews(), where('bookId','==',bookId), orderBy('createdAt','desc'));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },
  async add({ bookId, userId, rating, text }) {
    return await addDoc(colReviews(), {
      bookId, userId, rating, text,
      createdAt: serverTimestamp(), updatedAt: serverTimestamp()
    });
  },
  async update(id, patch) {
    await updateDoc(doc(db, 'reviews', id), { ...patch, updatedAt: serverTimestamp() });
  },
  async remove(id) { await deleteDoc(doc(db, 'reviews', id)); }
};

export const BookmarksDB = {
  async listByUser(userId) {
    const q = query(colBookmarks(), where('userId','==',userId), orderBy('createdAt','desc'));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },
  async add({ bookId, userId }) {
    return await addDoc(colBookmarks(), { bookId, userId, createdAt: serverTimestamp() });
  },
  async remove(id) { await deleteDoc(doc(db, 'bookmarks', id)); }
};
