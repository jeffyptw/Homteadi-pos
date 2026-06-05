import { db } from '../config/firebase';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

// บันทึกสูตรชงของเมนู (ใช้ menuId เป็น Document ID)
export const saveRecipe = async (menuId, ingredients) => {
  try {
    const recipeRef = doc(db, 'recipes', menuId);
    await setDoc(recipeRef, {
      menuId: menuId,
      ingredients: ingredients, // เป็น Array ของ { inventoryId, sku, name, quantity, unit }
      updatedAt: serverTimestamp(),
      status: 'active',
    });
    return { success: true };
  } catch (error) {
    console.error('Error saving recipe: ', error);
    throw error;
  }
};

// ดึงสูตรชงของเมนู
export const getRecipeByMenuId = async (menuId) => {
  try {
    const recipeRef = doc(db, 'recipes', menuId);
    const docSnap = await getDoc(recipeRef);
    if (docSnap.exists()) {
      return docSnap.data().ingredients;
    }
    return []; // ถ้ายังไม่มีสูตร ส่ง array ว่างกลับไป
  } catch (error) {
    console.error('Error fetching recipe: ', error);
    throw error;
  }
};
