import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Link,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// นำเข้าหน้า (Pages) ฝั่งหน้าร้าน - POS
import POSScreen from './pages/pos/POSScreen';

// นำเข้าหน้า (Pages) ฝั่งคลังสินค้า - Inventory
import InventoryList from './pages/inventory/InventoryList';
import StockIn from './pages/inventory/StockIn';
import StockMovements from './pages/inventory/StockMovements';
import OpeningStock from './pages/inventory/OpeningStock';

// นำเข้าหน้า (Pages) ฝั่งจัดการสินค้าและสูตร - Menu & Recipe
import MenuSetup from './pages/menu/MenuSetup';
import RecipeSetup from './pages/menu/RecipeSetup';

// สร้าง Auth Guard (บายพาสชั่วคราวเพื่อให้เจ้าของร้านทดสอบระบบได้ทันที)
const ProtectedRoute = ({ children }) => {
  // สลับกลับมาใช้บรรทัดนี้เมื่อระบบ Authentication (Google Login) พร้อมใช้งานจริง:
  // return currentUser ? children : <Navigate to="/login" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex h-screen bg-gray-100 font-sans">
          {/* แถบเมนูด้านซ้าย (Sidebar Layout) */}
          <nav className="w-64 bg-white shadow-md p-6 hidden md:block overflow-y-auto">
            <h1 className="text-2xl font-bold mb-8 text-blue-700">
              POS ร้านขายน้ำ
            </h1>

            {/* หมวดหมู่ระบบหน้าร้าน */}
            <div className="mb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
              ระบบหน้าร้าน
            </div>
            <ul className="space-y-1 mb-6">
              <li>
                <Link
                  to="/pos"
                  className="text-blue-700 font-bold flex items-center gap-2 p-3 rounded-lg bg-blue-50 border border-blue-200 shadow-sm hover:bg-blue-100 transition-colors"
                >
                  🖥️ หน้าจอรับออเดอร์ (POS)
                </Link>
              </li>
            </ul>

            {/* หมวดหมู่ระบบคลังสินค้า */}
            <div className="mb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
              ระบบคลังสินค้า
            </div>
            <ul className="space-y-1 mb-6">
              <li>
                <Link
                  to="/inventory"
                  className="text-gray-700 hover:text-blue-600 font-medium flex items-center gap-2 p-2 rounded hover:bg-gray-50"
                >
                  📦 รายการวัตถุดิบ
                </Link>
              </li>
              <li>
                <Link
                  to="/opening-stock"
                  className="text-gray-700 hover:text-blue-600 font-medium flex items-center gap-2 p-2 rounded hover:bg-gray-50"
                >
                  📌 บันทึกยอดยกมา
                </Link>
              </li>
              <li>
                <Link
                  to="/stock-in"
                  className="text-gray-700 hover:text-blue-600 font-medium flex items-center gap-2 p-2 rounded hover:bg-gray-50"
                >
                  📥 รับสินค้าเข้า
                </Link>
              </li>
              <li>
                <Link
                  to="/stock-movements"
                  className="text-gray-700 hover:text-blue-600 font-medium flex items-center gap-2 p-2 rounded hover:bg-gray-50"
                >
                  📊 ประวัติสต๊อก
                </Link>
              </li>
            </ul>

            {/* หมวดหมู่ตั้งต้นข้อมูลการขาย */}
            <div className="mb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
              ตั้งค่าการขาย
            </div>
            <ul className="space-y-1">
              <li>
                <Link
                  to="/menus"
                  className="text-gray-700 hover:text-blue-600 font-medium flex items-center gap-2 p-2 rounded hover:bg-gray-50"
                >
                  🧋 จัดการเมนูเครื่องดื่ม
                </Link>
              </li>
              <li>
                <Link
                  to="/recipes"
                  className="text-gray-700 hover:text-blue-600 font-medium flex items-center gap-2 p-2 rounded hover:bg-gray-50"
                >
                  🧪 ผูกสูตรเครื่องดื่ม
                </Link>
              </li>
            </ul>
          </nav>

          {/* พื้นที่แสดงผลเนื้อหาหลักตามเส้นทาง (Main Content Area) */}
          <main className="flex-1 p-6 overflow-y-auto">
            <Routes>
              {/* เส้นทางระบบจำลองหน้าล็อกอิน */}
              <Route
                path="/login"
                element={
                  <div className="p-4 bg-white shadow rounded">
                    หน้า Login Component (บายพาสชั่วคราว)
                  </div>
                }
              />

              {/* หน้า POS หน้าร้าน */}
              <Route
                path="/pos"
                element={
                  <ProtectedRoute>
                    <POSScreen />
                  </ProtectedRoute>
                }
              />

              {/* กลุ่มเส้นทางฝั่งจัดการคลังสินค้า (Inventory Phase) */}
              <Route
                path="/inventory"
                element={
                  <ProtectedRoute>
                    <InventoryList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/opening-stock"
                element={
                  <ProtectedRoute>
                    <OpeningStock />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/stock-in"
                element={
                  <ProtectedRoute>
                    <StockIn />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/stock-movements"
                element={
                  <ProtectedRoute>
                    <StockMovements />
                  </ProtectedRoute>
                }
              />

              {/* กลุ่มเส้นทางฝั่งจัดการเมนูและสูตรชง (Menu & Recipe Phase) */}
              <Route
                path="/menus"
                element={
                  <ProtectedRoute>
                    <MenuSetup />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/recipes"
                element={
                  <ProtectedRoute>
                    <RecipeSetup />
                  </ProtectedRoute>
                }
              />

              {/* กรณีพิมพ์ URL ไม่ถูกต้อง หรือเข้ามาหน้าเว็บครั้งแรก ให้วิ่งไปที่หน้าจอ POS เลย */}
              <Route path="*" element={<Navigate to="/pos" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
