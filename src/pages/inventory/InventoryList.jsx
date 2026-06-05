import { useState, useEffect } from 'react';
import { db } from '../../config/firebase';
import {
  collection,
  getDocs,
  addDoc,
  doc,
  deleteDoc,
  updateDoc,
} from 'firebase/firestore';

export default function InventoryList() {
  const [inventories, setInventories] = useState([]);
  const [newItem, setNewItem] = useState({
    sku: '',
    name: '',
    unit: '',
    minReorder: 0,
  });

  // อ้างอิง Collection 'inventory'
  const inventoryCollectionRef = collection(db, 'inventory');

  // Load Data
  const getInventory = async () => {
    const data = await getDocs(inventoryCollectionRef);
    setInventories(data.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
  };

  useEffect(() => {
    getInventory();
  }, []);

  // Add Data
  const addItem = async () => {
    if (!newItem.sku || !newItem.name)
      return alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    await addDoc(inventoryCollectionRef, { ...newItem, currentStock: 0 });
    getInventory();
    setNewItem({ sku: '', name: '', unit: '', minReorder: 0 });
  };

  // Delete Data
  const deleteItem = async (id) => {
    const itemDoc = doc(db, 'inventory', id);
    await deleteDoc(itemDoc);
    getInventory();
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-2xl font-bold mb-4">
        รายการคลังสินค้า (Inventory List)
      </h2>

      {/* ฟอร์มเพิ่มสินค้า */}
      <div className="flex gap-2 mb-6">
        <input
          placeholder="SKU (เช่น RM001)"
          className="border p-2 rounded"
          value={newItem.sku}
          onChange={(e) => setNewItem({ ...newItem, sku: e.target.value })}
        />
        <input
          placeholder="ชื่อวัตถุดิบ"
          className="border p-2 rounded"
          value={newItem.name}
          onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
        />
        <input
          placeholder="หน่วย (เช่น g, ml, ใบ)"
          className="border p-2 rounded"
          value={newItem.unit}
          onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
        />
        <button
          onClick={addItem}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          เพิ่มรายการ
        </button>
      </div>

      {/* ตารางแสดงข้อมูล */}
      <table className="min-w-full table-auto border-collapse border border-gray-200">
        <thead>
          <tr className="bg-gray-50">
            <th className="border p-2">SKU</th>
            <th className="border p-2">ชื่อวัตถุดิบ</th>
            <th className="border p-2">ยอดคงเหลือ</th>
            <th className="border p-2">หน่วย</th>
            <th className="border p-2">จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {inventories.map((item) => (
            <tr key={item.id} className="text-center">
              <td className="border p-2">{item.sku}</td>
              <td className="border p-2">{item.name}</td>
              <td className="border p-2 font-bold text-green-600">
                {item.currentStock || 0}
              </td>
              <td className="border p-2">{item.unit}</td>
              <td className="border p-2">
                <button
                  onClick={() => deleteItem(item.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  ลบ
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
