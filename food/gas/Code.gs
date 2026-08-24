/**
 * ==============================================================================
 * Sushi Ordering System - Google Apps Script Backend (API Gateway)
 * Database: Google Sheets (Menu, Orders, OrderDetails, Settings)
 * ==============================================================================
 */

// ชื่อแผ่นงานหลักใน Google Sheets
const SHEETS = {
  MENU: 'Menu',
  ORDERS: 'Orders',
  ORDER_DETAILS: 'OrderDetails',
  SETTINGS: 'Settings'
};

/**
 * ตรวจสอบและสร้างชีตอัตโนมัติหากยังไม่มี (Auto Database Setup)
 */
function ensureDatabaseReady() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. ตรวจสอบหรือสร้างชีต Menu
  let menuSheet = ss.getSheetByName(SHEETS.MENU);
  if (!menuSheet) {
    menuSheet = ss.insertSheet(SHEETS.MENU);
    menuSheet.appendRow(['menu_id', 'name', 'name_th', 'category', 'price', 'description', 'image_url', 'is_available', 'sort_order']);
    menuSheet.getRange('A1:I1').setBackground('#1e293b').setFontColor('#ffffff').setFontWeight('bold');
    
    // ข้อมูลเมนูเริ่มต้น 9 รายการ (พร้อมชื่อภาษาไทย)
    const defaultMenu = [
      ['MENU-001', 'Aburi Hotate Sushi', 'ข้าวปั้นหน้าหอยเชลล์ย่างไฟ', 'Nigiri', 120, 'หอยเชลล์โฮตาเตะญี่ปุ่นสด ย่างไฟหอมกรุ่น ท็อปซอสหวานสูตรพิเศษ ละมุนลิ้น', 'images/hotate.avif', true, 1],
      ['MENU-002', 'Maguro Nigiri', 'ข้าวปั้นหน้าปลาทูน่าสด', 'Nigiri', 95, 'เนื้อทูน่าอากามิสดใหม่สีแดงทับทิม คัดพิเศษ นุ่มหวานฉ่ำตามธรรมชาติ', 'images/maguro.avif', true, 2],
      ['MENU-003', 'Anago Sushi', 'ข้าวปั้นหน้าปลาไหลทะเล', 'Nigiri', 110, 'ปลาไหลทะเลเนื้อนุ่มละลาย ทาซอสทาเระเคี่ยวเข้มข้นสไตล์เอโดะมาเอะ', 'images/anago.avif', true, 3],
      ['MENU-004', 'Kuruma Ebi Sushi', 'ข้าวปั้นหน้ากุ้งลายเสือพรีเมียม', 'Nigiri', 130, 'กุ้งลายเสือลวกสุกกำลังดี เนื้อแน่นเด้งกรอบ หวานกลมกล่อมทุกคำ', 'images/kuruma-ebi.avif', true, 4],
      ['MENU-005', 'Uni Gunkan', 'กุนกันไข่หอยเม่นฮอกไกโด', 'Gunkan', 220, 'ไข่หอยเม่นคัดเกรดพิเศษ หวานมัน ครีมมี่ละลายในปาก ห่อสาหร่ายกรอบ', 'images/uni-gunkan.avif', true, 5],
      ['MENU-006', 'Ikura Gunkan', 'กุนกันไข่ปลาแซลมอน', 'Gunkan', 140, 'ไข่ปลาแซลมอนหมักโชยุ รสชาติเข้มข้น เม็ดเป่งเด้งแตกในปาก หอมกลิ่นทะเล', 'images/ikura-gunkan.avif', true, 6],
      ['MENU-007', 'Futomaki Roll', 'ฟุโตมากิโรลรวมมิตร', 'Maki', 150, 'ข้าวห่อสาหร่ายชิ้นโต อัดแน่นด้วยวัตถุดิบ 5 ชนิด ไข่หวาน แตงกวา และปลาสด', 'images/futomaki.avif', true, 7],
      ['MENU-008', 'Tekkamaki Roll', 'เทกกะมากิไส้ทูน่า', 'Maki', 85, 'ข้าวห่อสาหร่ายไส้เนื้อทูน่าสดสไตล์ดั้งเดิม เรียบง่าย กรอบ อร่อย ทานง่าย', 'images/tekkamaki.avif', true, 8],
      ['MENU-009', 'Premium Sushi Moriawase Set', 'เซ็ตซูชิรวมพรีเมียมคัดสรรพิเศษ', 'Special', 450, 'รวมสุดยอดซูชิ 8 คำยอดนิยม พร้อมซุปมิโซะร้อนและชาเขียวญี่ปุ่น', 'images/sushi-set.avif', true, 9]
    ];
    menuSheet.getRange(2, 1, defaultMenu.length, 9).setValues(defaultMenu);
  }

  // 2. ตรวจสอบหรือสร้างชีต Orders
  let ordersSheet = ss.getSheetByName(SHEETS.ORDERS);
  if (!ordersSheet) {
    ordersSheet = ss.insertSheet(SHEETS.ORDERS);
    ordersSheet.appendRow(['order_id', 'created_at', 'table_no', 'customer_name', 'total_amount', 'status', 'notes']);
    ordersSheet.getRange('A1:G1').setBackground('#1e293b').setFontColor('#ffffff').setFontWeight('bold');
  }

  // 3. ตรวจสอบหรือสร้างชีต OrderDetails
  let detailsSheet = ss.getSheetByName(SHEETS.ORDER_DETAILS);
  if (!detailsSheet) {
    detailsSheet = ss.insertSheet(SHEETS.ORDER_DETAILS);
    detailsSheet.appendRow(['item_id', 'order_id', 'menu_id', 'menu_name', 'unit_price', 'quantity', 'subtotal', 'special_note']);
    detailsSheet.getRange('A1:H1').setBackground('#1e293b').setFontColor('#ffffff').setFontWeight('bold');
  }

  // 4. ตรวจสอบหรือสร้างชีต Settings
  let settingsSheet = ss.getSheetByName(SHEETS.SETTINGS);
  if (!settingsSheet) {
    settingsSheet = ss.insertSheet(SHEETS.SETTINGS);
    settingsSheet.appendRow(['key', 'value', 'description']);
    settingsSheet.getRange('A1:C1').setBackground('#1e293b').setFontColor('#ffffff').setFontWeight('bold');
    const defaultSettings = [
      ['shop_name', 'Sushi Mori Bar', 'ชื่อร้านอาหาร'],
      ['shop_logo', 'images/susshi.avif', 'โลโก้ร้าน'],
      ['is_shop_open', 'TRUE', 'สถานะเปิด/ปิดร้าน'],
      ['currency', '฿', 'สกุลเงิน'],
      ['refresh_interval_sec', '10', 'ระยะเวลา Polling ของ Dashboard (วินาที)']
    ];
    settingsSheet.getRange(2, 1, defaultSettings.length, 3).setValues(defaultSettings);
  }

  return { ss, menuSheet, ordersSheet, detailsSheet, settingsSheet };
}

/**
 * ฟังก์ชันสร้างหรือรีเซ็ตฐานข้อมูลเริ่มต้น (รันใน Apps Script Editor)
 */
function setupDatabase() {
  ensureDatabaseReady();
  Logger.log('✅ Database setup completed successfully!');
}

/**
 * Handle HTTP GET Requests
 */
function doGet(e) {
  try {
    const params = e ? e.parameter : {};
    const action = params.action || 'getMenu';

    let result = {};

    switch (action) {
      case 'getMenu':
        result = getMenuData(params.all === 'true');
        break;

      case 'getOrders':
        result = getOrdersData(params.status || 'all');
        break;

      case 'getOrderStatus':
        result = getSingleOrderStatus(params.order_id);
        break;

      case 'getSettings':
        result = getSettingsData();
        break;

      case 'getStats':
        result = getDashboardStats();
        break;

      case 'ping':
        result = { success: true, message: 'Server is running', timestamp: new Date().toISOString() };
        break;

      case 'setup':
        ensureDatabaseReady();
        result = { success: true, message: 'Database initialized' };
        break;

      // GET Fallback for createOrder, updateOrderStatus, toggleStock
      case 'createOrder': {
        let orderData = {};
        if (params.orderData) {
          orderData = typeof params.orderData === 'string' ? JSON.parse(params.orderData) : params.orderData;
        } else if (params.data) {
          orderData = typeof params.data === 'string' ? JSON.parse(params.data) : params.data;
        }
        result = createNewOrder(orderData);
        break;
      }

      case 'updateOrderStatus':
        result = updateOrderStatus(params.order_id, params.status);
        break;

      case 'toggleStock':
        result = toggleMenuItemStock(params.menu_id, params.is_available);
        break;

      default:
        result = { success: false, error: 'Invalid action: ' + action };
    }

    return createJsonResponse(result);
  } catch (err) {
    return createJsonResponse({ success: false, error: err.toString() });
  }
}

/**
 * Handle HTTP POST Requests
 */
function doPost(e) {
  try {
    let data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (pErr) {
        data = e.parameter || {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    const action = data.action || (e && e.parameter ? e.parameter.action : '');
    let result = {};

    switch (action) {
      case 'createOrder':
        result = createNewOrder(data.orderData || data);
        break;

      case 'updateOrderStatus':
        result = updateOrderStatus(data.order_id, data.status);
        break;

      case 'toggleStock':
        result = toggleMenuItemStock(data.menu_id, data.is_available);
        break;

      case 'updateSettings':
        result = updateShopSettings(data.settings);
        break;

      case 'getMenu':
        result = getMenuData(data.all === true || data.all === 'true');
        break;

      case 'getOrders':
        result = getOrdersData(data.status || 'all');
        break;

      case 'getOrderStatus':
        result = getSingleOrderStatus(data.order_id);
        break;

      case 'ping':
        result = { success: true, message: 'Server is running (POST)', timestamp: new Date().toISOString() };
        break;

      default:
        result = { success: false, error: 'Invalid POST action: ' + action };
    }

    return createJsonResponse(result);
  } catch (err) {
    return createJsonResponse({ success: false, error: err.toString() });
  }
}

/**
 * Utility สร้าง JSON Response พร้อม CORS Header
 */
function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// -----------------------------------------------------------------------------
// Database Logic Functions
// -----------------------------------------------------------------------------

/**
 * ดึงรายการเมนูอาหาร (รองรับทั้งแบบ 8 คอลัมน์เดิม และ 9 คอลัมน์ใหม่ที่มี name_th)
 */
function getMenuData(includeUnavailable) {
  ensureDatabaseReady();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEETS.MENU);
  if (!sheet) return { success: false, error: 'Menu sheet not found' };

  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return { success: true, count: 0, data: [] };

  const header = values[0];
  const hasNameTh = (header.length >= 9) || (String(header[2]).toLowerCase() === 'name_th');

  const items = [];

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (!row[0] && !row[1]) continue; // ข้ามแถวว่าง

    let menuId, name, nameTh, category, price, desc, imageUrl, isAvailable, sortOrder;

    if (hasNameTh) {
      // 9 Columns: menu_id(0), name(1), name_th(2), category(3), price(4), desc(5), img(6), is_avail(7), sort(8)
      menuId = String(row[0] || '');
      name = String(row[1] || '');
      nameTh = String(row[2] || row[1] || '');
      category = String(row[3] || 'Nigiri');
      price = Number(row[4]) || 0;
      desc = String(row[5] || '');
      imageUrl = String(row[6] || '');
      isAvailable = row[7] === true || String(row[7]).toLowerCase() === 'true' || row[7] === 1;
      sortOrder = Number(row[8]) || i;
    } else {
      // 8 Columns: menu_id(0), name(1), category(2), price(3), desc(4), img(5), is_avail(6), sort(7)
      menuId = String(row[0] || '');
      name = String(row[1] || '');
      nameTh = String(row[1] || '');
      category = String(row[2] || 'Nigiri');
      price = Number(row[3]) || 0;
      desc = String(row[4] || '');
      imageUrl = String(row[5] || '');
      isAvailable = row[6] === true || String(row[6]).toLowerCase() === 'true' || row[6] === 1;
      sortOrder = Number(row[7]) || i;
    }

    if (includeUnavailable || isAvailable) {
      items.push({
        menu_id: menuId,
        name: name,
        name_th: nameTh,
        category: category,
        price: price,
        description: desc,
        image_url: imageUrl,
        is_available: isAvailable,
        sort_order: sortOrder
      });
    }
  }

  // เรียงลำดับตาม sort_order
  items.sort(function(a, b) { return a.sort_order - b.sort_order; });

  return { success: true, count: items.length, data: items };
}

/**
 * บันทึกคำสั่งซื้อใหม่ (Orders + OrderDetails)
 */
function createNewOrder(orderData) {
  ensureDatabaseReady();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ordersSheet = ss.getSheetByName(SHEETS.ORDERS);
  const detailsSheet = ss.getSheetByName(SHEETS.ORDER_DETAILS);

  if (!ordersSheet || !detailsSheet) {
    return { success: false, error: 'Orders sheet or OrderDetails sheet not found' };
  }

  if (!orderData || !orderData.items || orderData.items.length === 0) {
    return { success: false, error: 'No items in order' };
  }

  // สร้าง Order ID แบบ ORD-YYYYMMDD-XXXX
  const now = new Date();
  const dateStr = Utilities.formatDate(now, Session.getScriptTimeZone() || 'Asia/Bangkok', 'yyyyMMdd');
  const timeStr = Utilities.formatDate(now, Session.getScriptTimeZone() || 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const orderId = 'ORD-' + dateStr + '-' + randomSuffix;

  const tableNo = String(orderData.table_no || 'Takeaway');
  const customerName = String(orderData.customer_name || 'ลูกค้า ' + tableNo);
  const notes = String(orderData.notes || '');
  let totalAmount = 0;

  // บันทึก OrderDetails
  const detailRows = [];
  for (let i = 0; i < orderData.items.length; i++) {
    const item = orderData.items[i];
    const itemId = 'ITM-' + orderId + '-' + (i + 1);
    const unitPrice = Number(item.price) || 0;
    const qty = Number(item.quantity) || 1;
    const subtotal = unitPrice * qty;
    totalAmount += subtotal;

    detailRows.push([
      itemId,
      orderId,
      String(item.menu_id || ''),
      String(item.name_th || item.name || ''),
      unitPrice,
      qty,
      subtotal,
      String(item.special_note || '')
    ]);
  }

  // คำนวณราคาสุทธิ
  if (orderData.total_amount) {
    totalAmount = Number(orderData.total_amount);
  }

  // 1. Append to Orders Sheet
  ordersSheet.appendRow([
    orderId,
    timeStr,
    tableNo,
    customerName,
    totalAmount,
    'Pending', // สถานะเริ่มต้น: Pending
    notes
  ]);

  // 2. Append to OrderDetails Sheet
  if (detailRows.length > 0) {
    const lastRow = detailsSheet.getLastRow();
    detailsSheet.getRange(lastRow + 1, 1, detailRows.length, 8).setValues(detailRows);
  }

  return {
    success: true,
    message: 'Order created successfully',
    order_id: orderId,
    created_at: timeStr,
    total_amount: totalAmount,
    status: 'Pending'
  };
}

/**
 * ดึงรายการคำสั่งซื้อสำหรับ Dashboard (พร้อม Items ย่อย)
 */
function getOrdersData(statusFilter) {
  ensureDatabaseReady();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ordersSheet = ss.getSheetByName(SHEETS.ORDERS);
  const detailsSheet = ss.getSheetByName(SHEETS.ORDER_DETAILS);

  if (!ordersSheet) return { success: false, error: 'Orders sheet not found' };

  const orderValues = ordersSheet.getDataRange().getValues();
  if (orderValues.length <= 1) return { success: true, count: 0, data: [] };

  // อ่าน OrderDetails ทั้งหมดมาเก็บไว้ใน Map
  const detailsMap = {};
  if (detailsSheet) {
    const detailValues = detailsSheet.getDataRange().getValues();
    for (let j = 1; j < detailValues.length; j++) {
      const dRow = detailValues[j];
      if (!dRow[0] && !dRow[1]) continue;
      const ordId = String(dRow[1]);
      if (!detailsMap[ordId]) {
        detailsMap[ordId] = [];
      }
      detailsMap[ordId].push({
        item_id: String(dRow[0]),
        order_id: ordId,
        menu_id: String(dRow[2]),
        name: String(dRow[3]),
        price: Number(dRow[4]) || 0,
        quantity: Number(dRow[5]) || 0,
        subtotal: Number(dRow[6]) || 0,
        special_note: String(dRow[7] || '')
      });
    }
  }

  const orders = [];
  for (let i = 1; i < orderValues.length; i++) {
    const row = orderValues[i];
    if (!row[0]) continue; // ข้ามแถวว่าง
    const ordId = String(row[0]);
    const status = String(row[5] || 'Pending');

    if (statusFilter === 'all' || statusFilter === status || (statusFilter === 'active' && status !== 'Completed' && status !== 'Cancelled')) {
      orders.push({
        order_id: ordId,
        created_at: String(row[1]),
        table_no: String(row[2]),
        customer_name: String(row[3]),
        total_amount: Number(row[4]) || 0,
        status: status,
        notes: String(row[6] || ''),
        items: detailsMap[ordId] || []
      });
    }
  }

  // เรียงลำดับจากล่าสุดขึ้นก่อน
  orders.reverse();

  return { success: true, count: orders.length, data: orders };
}

/**
 * ตรวจสอบสถานะคำสั่งซื้อเดี่ยว (สำหรับฝั่งลูกค้า Tracking)
 */
function getSingleOrderStatus(orderId) {
  if (!orderId) return { success: false, error: 'order_id is required' };

  ensureDatabaseReady();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ordersSheet = ss.getSheetByName(SHEETS.ORDERS);
  if (!ordersSheet) return { success: false, error: 'Orders sheet not found' };

  const values = ordersSheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]).trim() === String(orderId).trim()) {
      return {
        success: true,
        order: {
          order_id: String(values[i][0]),
          created_at: String(values[i][1]),
          table_no: String(values[i][2]),
          customer_name: String(values[i][3]),
          total_amount: Number(values[i][4]),
          status: String(values[i][5]),
          notes: String(values[i][6])
        }
      };
    }
  }

  return { success: false, error: 'Order not found' };
}

/**
 * อัพเดทสถานะออเดอร์ (Pending -> Cooking -> Ready -> Completed / Cancelled)
 */
function updateOrderStatus(orderId, newStatus) {
  if (!orderId || !newStatus) return { success: false, error: 'Missing order_id or status' };

  ensureDatabaseReady();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ordersSheet = ss.getSheetByName(SHEETS.ORDERS);
  if (!ordersSheet) return { success: false, error: 'Orders sheet not found' };

  const values = ordersSheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]).trim() === String(orderId).trim()) {
      ordersSheet.getRange(i + 1, 6).setValue(newStatus);
      return { success: true, message: 'Status updated to ' + newStatus, order_id: orderId, new_status: newStatus };
    }
  }

  return { success: false, error: 'Order ID not found: ' + orderId };
}

/**
 * เปิด/ปิดสต็อกสินค้าในหน้าเมนู
 */
function toggleMenuItemStock(menuId, isAvailable) {
  if (!menuId) return { success: false, error: 'Missing menu_id' };

  ensureDatabaseReady();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const menuSheet = ss.getSheetByName(SHEETS.MENU);
  if (!menuSheet) return { success: false, error: 'Menu sheet not found' };

  const values = menuSheet.getDataRange().getValues();
  if (values.length <= 1) return { success: false, error: 'Menu sheet is empty' };

  const header = values[0];
  const hasNameTh = (header.length >= 9) || (String(header[2]).toLowerCase() === 'name_th');
  const stockColIndex = hasNameTh ? 8 : 7; // Column H (8) in 9-col, Column G (7) in 8-col

  const isAvailBool = (isAvailable === true || isAvailable === 'true' || isAvailable === 1 || isAvailable === '1');

  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]).trim() === String(menuId).trim()) {
      menuSheet.getRange(i + 1, stockColIndex).setValue(isAvailBool);
      return { success: true, message: 'Stock updated', menu_id: menuId, is_available: isAvailBool };
    }
  }

  return { success: false, error: 'Menu ID not found: ' + menuId };
}

/**
 * ดึงการตั้งค่าร้าน
 */
function getSettingsData() {
  ensureDatabaseReady();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEETS.SETTINGS);
  if (!sheet) return { success: false, error: 'Settings sheet not found' };

  const values = sheet.getDataRange().getValues();
  const settings = {};
  for (let i = 1; i < values.length; i++) {
    const key = String(values[i][0]);
    const val = String(values[i][1]);
    if (key) settings[key] = val;
  }

  return { success: true, settings: settings };
}

/**
 * อัพเดทการตั้งค่าร้าน
 */
function updateShopSettings(newSettings) {
  if (!newSettings || typeof newSettings !== 'object') return { success: false, error: 'Invalid settings object' };

  ensureDatabaseReady();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEETS.SETTINGS);
  if (!sheet) return { success: false, error: 'Settings sheet not found' };

  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    const key = String(values[i][0]);
    if (key && newSettings[key] !== undefined) {
      sheet.getRange(i + 1, 2).setValue(String(newSettings[key]));
    }
  }

  return { success: true, message: 'Settings updated successfully' };
}

/**
 * สถิติ Dashboard ย่อ
 */
function getDashboardStats() {
  ensureDatabaseReady();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ordersSheet = ss.getSheetByName(SHEETS.ORDERS);
  if (!ordersSheet) return { success: false, error: 'Orders sheet not found' };

  const values = ordersSheet.getDataRange().getValues();
  let totalOrders = 0;
  let totalRevenue = 0;
  let pendingCount = 0;
  let cookingCount = 0;
  let readyCount = 0;
  let completedCount = 0;

  for (let i = 1; i < values.length; i++) {
    if (!values[i][0]) continue;
    totalOrders++;
    const amount = Number(values[i][4]) || 0;
    const status = String(values[i][5]);

    if (status !== 'Cancelled') {
      totalRevenue += amount;
    }

    if (status === 'Pending') pendingCount++;
    else if (status === 'Cooking') cookingCount++;
    else if (status === 'Ready') readyCount++;
    else if (status === 'Completed' || status === 'Served') completedCount++;
  }

  return {
    success: true,
    stats: {
      totalOrders: totalOrders,
      totalRevenue: totalRevenue,
      pendingCount: pendingCount,
      cookingCount: cookingCount,
      readyCount: readyCount,
      completedCount: completedCount
    }
  };
}
