import { useState, useEffect } from 'react';
import { db } from '../../config/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { processStockIn } from '../../services/inventoryService';

export default function StockIn() {
  const [inventories, setInventories] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    sku: '',
    quantity: '',
    pricePerUnit: '',
    expiryDate: '',
    supplier: '',
  });

  // ดึงรายการ SKU มาแสดงใน Dropdown
  useEffect(() => {
    const fetchInventories = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'inventory'));
        const items = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setInventories(items);
      } catch (error) {
        console.error('Error fetching inventories:', error);
        alert('ไม่สามารถโหลดรายการวัตถุดิบได้');
      }
    };
    fetchInventories();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleStockIn = async (e) => {
    e.preventDefault();

    // ตรวจสอบข้อมูลเบื้องต้น
    if (!formData.sku || !formData.quantity || !formData.pricePerUnit) {
      return alert(
        'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน (SKU, จำนวน, ราคาต่อหน่วย)'
      );
    }

    setIsSubmitting(true);

    // หา ID และข้อมูลของ Inventory ที่ถูกเลือกจาก Dropdown
    const selectedItem = inventories.find((item) => item.sku === formData.sku);

    if (!selectedItem) {
      setIsSubmitting(false);
      return alert('ไม่พบข้อมูล SKU ที่เลือก');
    }

    try {
      // เรียกใช้ Service เพื่อบันทึกลง Firestore แบบ Transaction
      const result = await processStockIn({
        inventoryId: selectedItem.id,
        sku: formData.sku,
        name: selectedItem.name,
        quantity: formData.quantity,
        pricePerUnit: formData.pricePerUnit,
        expiryDate: formData.expiryDate,
        supplier: formData.supplier,
        operator: 'Owner', // หรือดึงจาก Auth Context หากมีการผูกระบบ User
      });

      if (result.success) {
        alert(`บันทึกรับสินค้าสำเร็จ! (เลขที่ล็อต: ${result.lotNumber})`);

        // เคลียร์ฟอร์มเมื่อบันทึกสำเร็จ
        setFormData({
          sku: '',
          quantity: '',
          pricePerUnit: '',
          expiryDate: '',
          supplier: '',
        });
      }
    } catch (error) {
      console.error(error);
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm max-w-2xl mx-auto mt-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        รับสินค้าเข้า (Stock In)
      </h2>

      <form onSubmit={handleStockIn} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            เลือกวัตถุดิบ (SKU)
          </label>
          <select
            name="sku"
            value={formData.sku}
            onChange={handleChange}
            className="w-full border border-gray-300 p-2 rounded focus:ring-blue-500 focus:border-blue-500"
            disabled={isSubmitting}
          >
            <option value="">-- เลือกวัตถุดิบ --</option>
            {inventories.map((item) => (
              <option key={item.id} value={item.sku}>
                {item.sku} - {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              จำนวนที่รับเข้า
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              placeholder="จำนวน"
              min="0.01"
              step="any"
              className="w-full border border-gray-300 p-2 rounded"
              disabled={isSubmitting}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ราคาซื้อต่อหน่วย (บาท)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              name="pricePerUnit"
              value={formData.pricePerUnit}
              onChange={handleChange}
              placeholder="เช่น 42.50"
              className="w-full border border-gray-300 p-2 rounded"
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              วันหมดอายุ
            </label>
            <input
              type="date"
              name="expiryDate"
              value={formData.expiryDate}
              onChange={handleChange}
              className="w-full border border-gray-300 p-2 rounded"
              disabled={isSubmitting}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ซื้อจากไหน (Supplier)
            </label>
            <input
              type="text"
              name="supplier"
              value={formData.supplier}
              onChange={handleChange}
              placeholder="เช่น แม็คโคร, Shopee"
              className="w-full border border-gray-300 p-2 rounded"
              disabled={isSubmitting}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full font-bold py-3 px-4 rounded transition duration-200 mt-4 text-white
            ${
              isSubmitting
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700'
            }`}
        >
          {isSubmitting ? 'กำลังบันทึกข้อมูล...' : 'บันทึกรับสินค้าเข้า'}
        </button>
      </form>
    </div>
  );
}
