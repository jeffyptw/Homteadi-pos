import { db } from '../config/firebase';
import {
  collection,
  doc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';

export const processCheckout = async (cart, totalPrice, operator = 'Owner') => {
  try {
    await runTransaction(db, async (transaction) => {
      // ==================================================
      // 1. รวมวัตถุดิบทั้งหมดที่ต้องใช้จากทุกเมนู
      // ==================================================

      const materialNeeds = {};

      for (const item of cart) {
        const recipeRef = doc(db, 'recipes', item.id);
        const recipeSnap = await transaction.get(recipeRef);

        // ==========================
        // WARN FIX #1
        // เมนูไม่มีสูตรชง
        // ==========================

        if (!recipeSnap.exists()) {
          throw new Error(`เมนู "${item.name}" ยังไม่ได้กำหนดสูตรชง (Recipe)`);
        }

        const ingredients = recipeSnap.data().ingredients || [];

        for (const ing of ingredients) {
          if (!materialNeeds[ing.sku]) {
            materialNeeds[ing.sku] = {
              inventoryId: ing.inventoryId,
              sku: ing.sku,
              name: ing.name,
              totalQtyNeeded: 0,
            };
          }

          materialNeeds[ing.sku].totalQtyNeeded += ing.quantity * item.qty;
        }
      }

      // ==================================================
      // 2. โหลดสต๊อกปัจจุบันทั้งหมด
      // ==================================================

      const inventoryDocs = {};

      for (const sku in materialNeeds) {
        const invRef = doc(db, 'inventory', materialNeeds[sku].inventoryId);

        const invSnap = await transaction.get(invRef);

        if (!invSnap.exists()) {
          throw new Error(`ไม่พบวัตถุดิบ SKU : ${materialNeeds[sku].sku}`);
        }

        inventoryDocs[sku] = {
          ref: invRef,
          currentStock: invSnap.data().currentStock || 0,
        };
      }

      // ==================================================
      // 3. ตรวจสอบสต๊อกก่อนขาย
      // ==================================================

      for (const sku in materialNeeds) {
        const need = materialNeeds[sku];
        const invData = inventoryDocs[sku];

        if (invData.currentStock < need.totalQtyNeeded) {
          throw new Error(
            `วัตถุดิบ "${need.name}" คงเหลือ ${invData.currentStock} แต่ต้องใช้ ${need.totalQtyNeeded}`
          );
        }
      }

      // ==================================================
      // 4. บันทึกบิลขาย
      // ==================================================

      const newSaleRef = doc(collection(db, 'sales'));

      transaction.set(newSaleRef, {
        items: cart,
        totalPrice,
        operator,
        timestamp: serverTimestamp(),
        status: 'completed',
      });

      // ==================================================
      // 5. ตัดสต๊อก
      // ==================================================

      for (const sku in materialNeeds) {
        const need = materialNeeds[sku];
        const invData = inventoryDocs[sku];

        const newStock = invData.currentStock - need.totalQtyNeeded;

        transaction.update(invData.ref, {
          currentStock: newStock,
        });

        const movementRef = doc(collection(db, 'stock_movements'));

        transaction.set(movementRef, {
          sku: need.sku,
          type: 'ขายสินค้า (Sales)',
          referenceId: newSaleRef.id,
          previousQuantity: invData.currentStock,
          changeQuantity: -need.totalQtyNeeded,
          newQuantity: newStock,
          operator,
          timestamp: serverTimestamp(),
          note: `ตัดสต๊อกจากการขาย (บิล: ${newSaleRef.id})`,
        });
      }
    });

    return {
      success: true,
    };
  } catch (error) {
    console.error('เกิดข้อผิดพลาดในการชำระเงิน:', error);

    throw new Error(error.message || 'ไม่สามารถชำระเงินและตัดสต๊อกได้');
  }
};
