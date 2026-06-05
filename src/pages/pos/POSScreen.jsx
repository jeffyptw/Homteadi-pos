import { useState, useEffect } from 'react';
import { db } from '../../config/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { processCheckout } from '../../services/salesService';

export default function POSScreen() {
  const [menus, setMenus] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');
  const [cart, setCart] = useState([]);

  const [isProcessing, setIsProcessing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMenus = async () => {
    try {
      setLoading(true);
      setError('');

      const querySnapshot = await getDocs(collection(db, 'menus'));

      const menuData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setMenus(menuData);

      const uniqueCategories = [
        'ทั้งหมด',
        ...new Set(menuData.map((m) => m.category).filter(Boolean)),
      ];

      setCategories(uniqueCategories);
    } catch (err) {
      console.error('โหลดเมนูไม่สำเร็จ:', err);

      setError(
        'ไม่สามารถโหลดเมนูได้ กรุณาตรวจสอบอินเทอร์เน็ตและลองใหม่อีกครั้ง'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        setLoading(true);
        setError('');

        const querySnapshot = await getDocs(collection(db, 'menus'));

        if (!mounted) return;

        const menuData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setMenus(menuData);

        const uniqueCategories = [
          'ทั้งหมด',
          ...new Set(menuData.map((m) => m.category).filter(Boolean)),
        ];

        setCategories(uniqueCategories);
      } catch (err) {
        console.error('โหลดเมนูไม่สำเร็จ:', err);

        if (mounted) {
          setError(
            'ไม่สามารถโหลดเมนูได้ กรุณาตรวจสอบอินเทอร์เน็ตและลองใหม่อีกครั้ง'
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, []);

  const addToCart = (menu) => {
    const existingItem = cart.find((item) => item.id === menu.id);

    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.id === menu.id
            ? {
                ...item,
                qty: item.qty + 1,
              }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          ...menu,
          qty: 1,
        },
      ]);
    }
  };

  const removeFromCart = (menuId) => {
    const existingItem = cart.find((item) => item.id === menuId);

    if (!existingItem) {
      console.warn(`ไม่พบสินค้าในตะกร้า ID: ${menuId}`);
      return;
    }

    if (existingItem.qty > 1) {
      setCart(
        cart.map((item) =>
          item.id === menuId
            ? {
                ...item,
                qty: item.qty - 1,
              }
            : item
        )
      );
    } else {
      setCart(cart.filter((item) => item.id !== menuId));
    }
  };

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.qty,
    0
  );

  const filteredMenus =
    selectedCategory === 'ทั้งหมด'
      ? menus
      : menus.filter((menu) => menu.category === selectedCategory);

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    setIsProcessing(true);

    try {
      await processCheckout(cart, totalPrice);

      alert('ชำระเงินและตัดสต๊อกสำเร็จ!');

      setCart([]);
    } catch (error) {
      alert('เกิดข้อผิดพลาด: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg font-semibold text-gray-600">
          กำลังโหลดเมนู...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <div className="text-red-600 font-bold">{error}</div>

        <button
          onClick={fetchMenus}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg"
        >
          โหลดใหม่
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full gap-6">
      <div className="flex-1 flex flex-col">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">
          เมนูเครื่องดื่ม (POS)
        </h2>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full font-bold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 overflow-y-auto pr-2 pb-20">
          {filteredMenus.map((menu) => (
            <button
              key={menu.id}
              onClick={() => addToCart(menu)}
              disabled={isProcessing}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition-all text-left flex flex-col h-32 active:scale-95"
            >
              <span className="text-xs font-bold text-gray-400 mb-1">
                {menu.category}
              </span>

              <span className="font-bold text-gray-800 text-lg leading-tight flex-1">
                {menu.name}
              </span>

              <span className="text-blue-600 font-bold">฿{menu.price}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="w-80 bg-white rounded-xl shadow-md flex flex-col border border-gray-200">
        <div className="p-4 bg-gray-50 border-b border-gray-200 rounded-t-xl">
          <h3 className="text-lg font-bold text-gray-800">รายการสั่งซื้อ</h3>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center text-gray-400 mt-10">
              ยังไม่มีรายการสินค้า
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-center border-b pb-2"
              >
                <div className="flex-1">
                  <div className="font-bold text-gray-800">{item.name}</div>

                  <div className="text-sm text-gray-500">
                    ฿{item.price} x {item.qty}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-bold text-gray-800">
                    ฿{item.price * item.qty}
                  </span>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    disabled={isProcessing}
                    className="w-8 h-8 rounded bg-red-100 text-red-600 font-bold hover:bg-red-200 flex items-center justify-center"
                  >
                    -
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 bg-gray-50 rounded-b-xl border-t border-gray-200">
          <div className="flex justify-between items-center mb-4 text-xl font-bold text-gray-800">
            <span>ยอดรวมสุทธิ</span>

            <span className="text-blue-600">
              ฿{totalPrice.toLocaleString()}
            </span>
          </div>

          <button
            disabled={cart.length === 0 || isProcessing}
            onClick={handleCheckout}
            className={`w-full py-4 rounded-lg font-bold text-lg text-white transition-colors ${
              cart.length === 0 || isProcessing
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-green-500 hover:bg-green-600 shadow-md'
            }`}
          >
            {isProcessing ? 'กำลังประมวลผล...' : 'ชำระเงิน (Checkout)'}
          </button>
        </div>
      </div>
    </div>
  );
}
