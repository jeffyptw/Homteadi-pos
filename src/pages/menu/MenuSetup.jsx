import { useState, useEffect } from 'react';
import { createMenu, getMenus, deleteMenu } from '../../services/menuService';

export default function MenuSetup() {
  const [menus, setMenus] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
  });

  const categories = ['ชานม', 'ชาใส', 'กาแฟ', 'มัทฉะ', 'โกโก้', 'นมสด', 'โซดา'];

  const loadMenus = async () => {
    const data = await getMenus();
    setMenus(data);
  };

  useEffect(() => {
    loadMenus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.category || !formData.price) {
      return alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    }

    try {
      await createMenu(formData);
      alert('เพิ่มเมนูสำเร็จ!');
      setFormData({ name: '', category: '', price: '' });
      loadMenus(); // โหลดข้อมูลใหม่
    } catch (error) {
      alert('เกิดข้อผิดพลาดในการบันทึก');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('ต้องการลบเมนูนี้หรือไม่?')) {
      await deleteMenu(id);
      loadMenus();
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
      <h2>📝 จัดการเมนูเครื่องดื่ม (Menu Setup)</h2>

      {/* ฟอร์มเพิ่มเมนู */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '20px',
          flexWrap: 'wrap',
        }}
      >
        <input
          placeholder="ชื่อเมนู (เช่น ชานมไต้หวัน)"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          style={{ padding: '8px', flex: 1 }}
        />
        <select
          value={formData.category}
          onChange={(e) =>
            setFormData({ ...formData, category: e.target.value })
          }
          style={{ padding: '8px' }}
        >
          <option value="">-- เลือกหมวดหมู่ --</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <input
          type="number"
          placeholder="ราคาขาย (บาท)"
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
          style={{ padding: '8px', width: '150px' }}
        />
        <button
          type="submit"
          style={{
            padding: '8px 16px',
            background: 'blue',
            color: 'white',
            cursor: 'pointer',
          }}
        >
          บันทึกเมนู
        </button>
      </form>

      {/* ตารางแสดงเมนู */}
      <table
        border="1"
        width="100%"
        cellPadding="8"
        style={{ borderCollapse: 'collapse', textAlign: 'left' }}
      >
        <thead style={{ background: '#f5f5f5' }}>
          <tr>
            <th>ชื่อเมนู</th>
            <th>หมวดหมู่</th>
            <th>ราคาขาย (บาท)</th>
            <th width="100">จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {menus.length === 0 ? (
            <tr>
              <td colSpan="4" style={{ textAlign: 'center' }}>
                ยังไม่มีข้อมูลเมนู
              </td>
            </tr>
          ) : (
            menus.map((menu) => (
              <tr key={menu.id}>
                <td>{menu.name}</td>
                <td>{menu.category}</td>
                <td>{menu.price}</td>
                <td>
                  <button
                    onClick={() => handleDelete(menu.id)}
                    style={{ color: 'red', cursor: 'pointer' }}
                  >
                    ลบ
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
