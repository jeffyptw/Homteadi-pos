import { useState, useEffect } from 'react';
import { db } from '../../config/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';

export default function StockMovements() {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovements = async () => {
      try {
        // ดึงข้อมูลและเรียงลำดับจากรายการใหม่ล่าสุดไปเก่าสุด
        const q = query(
          collection(db, 'stock_movements'),
          orderBy('timestamp', 'desc')
        );
        const querySnapshot = await getDocs(q);

        const data = querySnapshot.docs.map((doc) => {
          const docData = doc.data();
          return {
            id: doc.id,
            ...docData,
            // ตรวจสอบและแปลง Firestore Timestamp เป็น Date string สำหรับแสดงผล
            displayDate:
              docData.timestamp?.toDate().toLocaleString('th-TH') || 'N/A',
          };
        });

        setMovements(data);
      } catch (error) {
        console.error('Error fetching stock movements: ', error);
        alert('ไม่สามารถโหลดประวัติการเคลื่อนไหวสต๊อกได้');
      } finally {
        setLoading(false);
      }
    };

    fetchMovements();
  }, []);

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-500">กำลังโหลดข้อมูล...</div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        ประวัติการเคลื่อนไหวสต๊อก (Stock Movements)
      </h2>

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto border-collapse border border-gray-200 text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-700">
              <th className="border border-gray-200 p-3 text-left">วัน-เวลา</th>
              <th className="border border-gray-200 p-3 text-left">ประเภท</th>
              <th className="border border-gray-200 p-3 text-left">SKU</th>
              <th className="border border-gray-200 p-3 text-left">
                เลขที่ล็อต
              </th>
              <th className="border border-gray-200 p-3 text-right">
                จำนวนที่เปลี่ยน
              </th>
              <th className="border border-gray-200 p-3 text-right">
                ยอดคงเหลือใหม่
              </th>
              <th className="border border-gray-200 p-3 text-left">หมายเหตุ</th>
              <th className="border border-gray-200 p-3 text-left">
                ผู้ทำรายการ
              </th>
            </tr>
          </thead>
          <tbody>
            {movements.length === 0 ? (
              <tr>
                <td
                  colSpan="8"
                  className="border border-gray-200 p-4 text-center text-gray-500"
                >
                  ยังไม่มีประวัติการทำรายการ
                </td>
              </tr>
            ) : (
              movements.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                  <td className="border border-gray-200 p-3">
                    {log.displayDate}
                  </td>
                  <td className="border border-gray-200 p-3 font-medium text-blue-600">
                    {log.type}
                  </td>
                  <td className="border border-gray-200 p-3">{log.sku}</td>
                  <td className="border border-gray-200 p-3 text-gray-500">
                    {log.lotNumber || '-'}
                  </td>
                  <td
                    className={`border border-gray-200 p-3 text-right font-bold ${
                      log.changeQuantity > 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {log.changeQuantity > 0
                      ? `+${log.changeQuantity}`
                      : log.changeQuantity}
                  </td>
                  <td className="border border-gray-200 p-3 text-right font-bold">
                    {log.newQuantity}
                  </td>
                  <td className="border border-gray-200 p-3 text-gray-600">
                    {log.note}
                  </td>
                  <td className="border border-gray-200 p-3">{log.operator}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
