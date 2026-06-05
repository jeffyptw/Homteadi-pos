import { db } from '../config/firebase';
import {
  doc,
  collection,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';

/**
 * ฟังก์ชันสำหรับรับสินค้าเข้า (Stock In)
 * ทำงานแบบ Transaction เพื่อความปลอดภัยของข้อมูล
 */
export const processStockIn = async (data) => {
  // รับค่ามาจาก Form ในหน้า StockIn.jsx
  const {
    inventoryId,
    sku,
    name,
    quantity,
    pricePerUnit,
    expiryDate,
    supplier,
    operator,
  } = data;

  // แปลงค่าตัวเลขเพื่อป้องกันข้อผิดพลาดจากการคำนวณ
  const qtyNum = Number(quantity);
  const priceNum = Number(pricePerUnit);

  // 1. เตรียม References ไปยัง Collections ต่างๆ ใน Firestore
  const inventoryRef = doc(db, 'inventory', inventoryId);
  const newLotRef = doc(collection(db, 'inventory_lots'));
  const newMovementRef = doc(collection(db, 'stock_movements'));

  // 2. สร้าง Lot Number อัตโนมัติ (รูปแบบ: LOT-YYMMDD-XXXX)
  const dateStr = new Date()
  .toISOString()
  .slice(2, 10)
  .replace(/-/g, '');

const generatedLotNumber = `LOT${dateStr}-${newLotRef.id
  .slice(0, 6)
  .toUpperCase()}`;

  try {
    // 3. เริ่มต้น Firestore Transaction
    await runTransaction(db, async (transaction) => {
      // 3.1 อ่านข้อมูลยอดคงเหลือล่าสุดของวัตถุดิบนั้น
      const inventoryDoc = await transaction.get(inventoryRef);
      if (!inventoryDoc.exists()) {
        throw new Error('ไม่พบข้อมูล SKU นี้ในระบบคลังสินค้า');
      }

      const currentStock = inventoryDoc.data().currentStock || 0;
      const newStock = currentStock + qtyNum;

      // 3.2 เตรียมข้อมูลสร้าง Lot ใหม่ใน inventory_lots
      const lotData = {
        sku: sku,
        lotNumber: generatedLotNumber,
        originalQuantity: qtyNum,
        currentQuantity: qtyNum,
        pricePerUnit: priceNum,
        totalValue: qtyNum * priceNum,
        expiryDate: expiryDate || null, // วันหมดอายุ
        supplier: supplier || '-', // ซื้อจากไหน เช่น แม็คโคร, Shopee
        receiveDate: serverTimestamp(),
        status: 'active',
      };

      // 3.3 เตรียมข้อมูลบันทึกประวัติใน stock_movements
      const movementData = {
        sku: sku,
        lotNumber: generatedLotNumber,
        type: 'รับสินค้าเข้า (Stock In)', // ประเภทการเคลื่อนไหว
        previousQuantity: currentStock,
        changeQuantity: qtyNum,
        newQuantity: newStock,
        unitCost: priceNum,
        totalValueChange: qtyNum * priceNum,
        operator: operator || 'Owner',
        timestamp: serverTimestamp(),
        note: `รับเข้าจาก ${supplier || 'ไม่ระบุ'}`,
      };

      // 3.4 สั่งเขียนข้อมูลลง Firestore พร้อมกัน
      transaction.set(newLotRef, lotData);
      transaction.set(newMovementRef, movementData);
      transaction.update(inventoryRef, { currentStock: newStock });
    });

    // หากสำเร็จ ส่งค่ากลับไปให้ UI ทราบ
    return { success: true, lotNumber: generatedLotNumber };
  } catch (error) {
    console.error('เกิดข้อผิดพลาดในการบันทึก Stock In: ', error);
    throw error;
  }
};

/**
 * ฟังก์ชันสำหรับบันทึกยอดยกมา (Opening Stock)
 * Sprint 9: Opening Stock Import Logic
 */
export const processOpeningStock = async (data) => {
  const { inventoryId, sku, quantity, costPerUnit, operator } = data;

  const qtyNum = Number(quantity);
  const costNum = Number(costPerUnit);

  const inventoryRef = doc(db, 'inventory', inventoryId);

  // สร้าง Document ID ล่วงหน้า
  const newLotRef = doc(collection(db, 'inventory_lots'));
  const newMovementRef = doc(collection(db, 'stock_movements'));

  // ใช้ Firestore Auto ID ป้องกัน Lot ซ้ำ
  const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');

  const generatedLotNumber = `OPEN-${dateStr}-${newLotRef.id
    .slice(0, 6)
    .toUpperCase()}`;

  try {
    await runTransaction(db, async (transaction) => {
      const inventoryDoc = await transaction.get(inventoryRef);

      if (!inventoryDoc.exists()) {
        throw new Error('ไม่พบข้อมูล SKU นี้');
      }

      const currentStock = inventoryDoc.data().currentStock || 0;

      // ==========================
      // FIX #1
      // Opening Stock = Set ค่าใหม่
      // ==========================
      const newStock = qtyNum;

      const stockDiff = newStock - currentStock;

      const lotData = {
        sku: sku,
        lotNumber: generatedLotNumber,
        originalQuantity: qtyNum,
        currentQuantity: qtyNum,
        pricePerUnit: costNum,
        totalValue: qtyNum * costNum,
        expiryDate: null,
        supplier: 'ยอดยกมา (Opening Stock)',
        receiveDate: serverTimestamp(),
        status: 'active',
      };

      const movementData = {
        sku: sku,
        lotNumber: generatedLotNumber,
        type: 'Opening Stock',

        previousQuantity: currentStock,

        changeQuantity: stockDiff,

        newQuantity: newStock,

        unitCost: costNum,

        totalValueChange: qtyNum * costNum,

        operator: operator || 'Owner',

        timestamp: serverTimestamp(),

        note: 'ตั้งค่าสต๊อกเริ่มต้นระบบ',
      };

      transaction.set(newLotRef, lotData);
      transaction.set(newMovementRef, movementData);

      transaction.update(inventoryRef, {
        currentStock: newStock,
      });
    });

    return {
      success: true,
      lotNumber: generatedLotNumber,
    };
  } catch (error) {
    console.error('Error opening stock: ', error);
    throw error;
  }
};
