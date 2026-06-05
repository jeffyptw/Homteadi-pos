import { useState, useEffect } from 'react';
import { db } from '../../config/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { saveRecipe, getRecipeByMenuId } from '../../services/recipeService';

export default function RecipeSetup() {
  const [menus, setMenus] = useState([]);
  const [inventories, setInventories] = useState([]);

  const [selectedMenu, setSelectedMenu] = useState('');
  const [ingredients, setIngredients] = useState([]); // รายการวัตถุดิบในสูตรปัจจุบัน

  // ฟอร์มสำหรับเพิ่มวัตถุดิบเข้าสูตร
  const [newIngredient, setNewIngredient] = useState({
    sku: '',
    quantity: '',
  });

  // โหลดข้อมูลเมนูและคลังสินค้าตอนเปิดหน้า
  useEffect(() => {
    const loadData = async () => {
      const menuSnap = await getDocs(collection(db, 'menus'));
      setMenus(menuSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));

      const invSnap = await getDocs(collection(db, 'inventory'));
      setInventories(
        invSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
      );
    };
    loadData();
  }, []);

  // เมื่อเลือกเมนู ให้ดึงสูตรเก่ามาแสดง (ถ้ามี)
  const handleMenuChange = async (e) => {
    const menuId = e.target.value;
    setSelectedMenu(menuId);
    if (menuId) {
      const existingRecipe = await getRecipeByMenuId(menuId);
      setIngredients(existingRecipe);
    } else {
      setIngredients([]);
    }
  };

  // เพิ่มวัตถุดิบลงในตาราง (Local State)
  const handleAddIngredient = () => {
    if (!selectedMenu) return alert('กรุณาเลือกเมนูก่อน');
    if (!newIngredient.sku || !newIngredient.quantity)
      return alert('กรุณาระบุวัตถุดิบและปริมาณที่ใช้');

    const invItem = inventories.find((item) => item.sku === newIngredient.sku);
    if (!invItem) return alert('ไม่พบวัตถุดิบนี้ในระบบ');

    const itemToAdd = {
      inventoryId: invItem.id,
      sku: invItem.sku,
      name: invItem.name,
      unit: invItem.unit,
      quantity: Number(newIngredient.quantity),
    };

    setIngredients([...ingredients, itemToAdd]);
    setNewIngredient({ sku: '', quantity: '' }); // เคลียร์ช่อง
  };

  // ลบวัตถุดิบออกจากตาราง
  const handleRemoveIngredient = (indexToRemove) => {
    setIngredients(ingredients.filter((_, index) => index !== indexToRemove));
  };

  // กดบันทึกสูตรลง Database
  const handleSaveRecipe = async () => {
    if (!selectedMenu) return alert('กรุณาเลือกเมนู');
    if (ingredients.length === 0)
      return alert('สูตรต้องมีวัตถุดิบอย่างน้อย 1 รายการ');

    try {
      await saveRecipe(selectedMenu, ingredients);
      alert('บันทึกสูตรเครื่องดื่มสำเร็จ! ระบบพร้อมตัดสต๊อกเมื่อมีการขายแล้ว');
    } catch (error) {
      alert('เกิดข้อผิดพลาดในการบันทึกสูตร');
    }
  };

  return (
    <div
      style={{
        padding: '20px',
        background: '#fff',
        border: '1px solid #ccc',
        margin: '20px',
      }}
    >
      <h2>🧪 ผูกสูตรเครื่องดื่ม (Recipe Setup)</h2>

      {/* ส่วนที่ 1: เลือกเมนู */}
      <div
        style={{ marginBottom: '20px', padding: '10px', background: '#f9f9f9' }}
      >
        <label style={{ fontWeight: 'bold', marginRight: '10px' }}>
          เลือกเมนูที่ต้องการตั้งสูตร:
        </label>
        <select
          value={selectedMenu}
          onChange={handleMenuChange}
          style={{ padding: '8px', width: '250px' }}
        >
          <option value="">-- เลือกเมนู --</option>
          {menus.map((menu) => (
            <option key={menu.id} value={menu.id}>
              {menu.name} ({menu.category})
            </option>
          ))}
        </select>
      </div>

      {/* แสดงส่วนตั้งสูตรเมื่อเลือกเมนูแล้ว */}
      {selectedMenu && (
        <>
          {/* ส่วนที่ 2: ฟอร์มเพิ่มวัตถุดิบ */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
            <select
              value={newIngredient.sku}
              onChange={(e) =>
                setNewIngredient({ ...newIngredient, sku: e.target.value })
              }
              style={{ padding: '8px', flex: 1 }}
            >
              <option value="">-- เลือกวัตถุดิบในคลัง --</option>
              {inventories.map((inv) => (
                <option key={inv.id} value={inv.sku}>
                  {inv.sku} - {inv.name} (หน่วย: {inv.unit})
                </option>
              ))}
            </select>
            <input
              type="number"
              step="any"
              placeholder="ปริมาณที่ใช้ต่อ 1 แก้ว"
              value={newIngredient.quantity}
              onChange={(e) =>
                setNewIngredient({ ...newIngredient, quantity: e.target.value })
              }
              style={{ padding: '8px', width: '180px' }}
            />
            <button
              onClick={handleAddIngredient}
              style={{
                padding: '8px 16px',
                background: '#28a745',
                color: 'white',
              }}
            >
              + เพิ่มลงสูตร
            </button>
          </div>

          {/* ส่วนที่ 3: ตารางสรุปสูตร และปุ่มบันทึก */}
          <table
            border="1"
            width="100%"
            cellPadding="8"
            style={{
              borderCollapse: 'collapse',
              textAlign: 'left',
              marginBottom: '15px',
            }}
          >
            <thead style={{ background: '#eee' }}>
              <tr>
                <th>SKU</th>
                <th>ชื่อวัตถุดิบ</th>
                <th>ปริมาณที่ตัดสต๊อก</th>
                <th>หน่วยนับ</th>
                <th width="80">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {ingredients.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center' }}>
                    ยังไม่มีวัตถุดิบในสูตรนี้
                  </td>
                </tr>
              ) : (
                ingredients.map((ing, idx) => (
                  <tr key={idx}>
                    <td>{ing.sku}</td>
                    <td>{ing.name}</td>
                    <td>{ing.quantity}</td>
                    <td>{ing.unit}</td>
                    <td>
                      <button
                        onClick={() => handleRemoveIngredient(idx)}
                        style={{ color: 'red' }}
                      >
                        ลบ
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <button
            onClick={handleSaveRecipe}
            style={{
              padding: '12px 24px',
              background: 'blue',
              color: 'white',
              width: '100%',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            💾 บันทึกสูตรทั้งหมดลงฐานข้อมูล
          </button>
        </>
      )}
    </div>
  );
}
