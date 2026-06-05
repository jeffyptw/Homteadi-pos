import { db } from '../config/firebase';
import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';

const menuCollection = collection(db, 'menus');

// เพิ่มเมนูใหม่
export const createMenu = async (data) => {
  try {
    const newMenu = {
      ...data,
      price: Number(data.price),
      createdAt: serverTimestamp(),
      status: 'active',
    };
    const docRef = await addDoc(menuCollection, newMenu);
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error adding menu: ', error);
    throw error;
  }
};

// ดึงรายการเมนูทั้งหมด
export const getMenus = async () => {
  try {
    const querySnapshot = await getDocs(menuCollection);
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error getting menus: ', error);
    throw error;
  }
};

// ลบเมนู
export const deleteMenu = async (id) => {
  try {
    await deleteDoc(doc(db, 'menus', id));
    return { success: true };
  } catch (error) {
    console.error('Error deleting menu: ', error);
    throw error;
  }
};
