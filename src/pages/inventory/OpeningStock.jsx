import { useState, useEffect } from 'react';
import { db } from '../../config/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { processOpeningStock } from '../../services/inventoryService';

export default function OpeningStock() {
  const [inventories, setInventories] = useState([]);

  const [loading, setLoading] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    sku: '',
    quantity: '',
    costPerUnit: '',
  });

  useEffect(() => {
    let mounted = true;

    const fetchInventories = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'inventory'));

        if (!mounted) return;

        setInventories(
          querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
        );
      } catch (error) {
        console.error('โหลดข้อมูลคลังสินค้าไม่สำเร็จ', error);

        alert('ไม่สามารถโหลดรายการวัตถุดิบได้');
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchInventories();

    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    if (!formData.sku || !formData.quantity || !formData.costPerUnit) {
      return alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    }

    const qtyNum = Number(formData.quantity);

    const costNum = Number(formData.costPerUnit);

    if (qtyNum < 0) {
      return alert('จำนวนคงเหลือต้องไม่น้อยกว่า 0');
    }

    if (costNum < 0) {
      return alert('ราคาทุนต้องไม่น้อยกว่า 0');
    }

    const selectedItem = inventories.find((item) => item.sku === formData.sku);

    // =====================
    // FIX BUG
    // =====================
    if (!selectedItem) {
      return alert('ไม่พบวัตถุดิบที่เลือก');
    }

    try {
      setIsSubmitting(true);

      const result = await processOpeningStock({
        inventoryId: selectedItem.id,

        sku: formData.sku,

        quantity: formData.quantity,

        costPerUnit: formData.costPerUnit,

        operator: 'Owner',
      });

      if (result.success) {
        alert(`บันทึกสต๊อกตั้งต้นสำเร็จ\nLot: ${result.lotNumber}`);

        setFormData({
          sku: '',
          quantity: '',
          costPerUnit: '',
        });
      }
    } catch (error) {
      console.error(error);

      alert('เกิดข้อผิดพลาดในการบันทึก: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          padding: '20px',
        }}
      >
        กำลังโหลดข้อมูล...
      </div>
    );
  }

  return (
    <div
      style={{
        padding: '20px',
        background: '#fff',
        maxWidth: '500px',
        margin: '20px auto',
        border: '1px solid #ccc',
      }}
    >
      <h2>บันทึกสต๊อกตั้งต้น (Opening Stock)</h2>

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <label>เลือกวัตถุดิบ (SKU)</label>

        <select
          value={formData.sku}
          onChange={(e) =>
            setFormData({
              ...formData,
              sku: e.target.value,
            })
          }
          disabled={isSubmitting}
          style={{
            padding: '8px',
          }}
        >
          <option value="">-- เลือกวัตถุดิบ --</option>

          {inventories.map((item) => (
            <option key={item.id} value={item.sku}>
              {item.sku} - {item.name}
            </option>
          ))}
        </select>

        <label>จำนวนคงเหลือจริง</label>

        <input
          type="number"
          step="any"
          min="0"
          value={formData.quantity}
          onChange={(e) =>
            setFormData({
              ...formData,
              quantity: e.target.value,
            })
          }
          disabled={isSubmitting}
          style={{
            padding: '8px',
          }}
        />

        <label>ราคาทุนล่าสุด (ต่อหน่วย)</label>

        <input
          type="number"
          step="0.01"
          min="0"
          value={formData.costPerUnit}
          onChange={(e) =>
            setFormData({
              ...formData,
              costPerUnit: e.target.value,
            })
          }
          disabled={isSubmitting}
          style={{
            padding: '8px',
          }}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            padding: '10px',
            background: isSubmitting ? '#999' : 'black',
            color: 'white',
            marginTop: '10px',
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
          }}
        >
          {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกเข้า Database'}
        </button>
      </form>
    </div>
  );
}
