/**
 * ==============================================================================
 * ApiService - AngularJS Service for API Communication & Mock Fallback
 * ==============================================================================
 */
angular.module('SushiOrderApp').factory('ApiService', ['$http', '$q', function($http, $q) {
  
  // Storage Keys
  const STORAGE_KEY_GAS_URL = 'sushi_gas_api_url';
  const STORAGE_KEY_ORDERS = 'sushi_mock_orders';
  const STORAGE_KEY_MENU = 'sushi_mock_menu';

  // รายการเมนูเริ่มต้น 9 รายการ (ตรงกับไฟล์ในโฟลเดอร์ images/)
  const DEFAULT_MENU = [
    {
      menu_id: 'MENU-001',
      name: 'Aburi Hotate Sushi',
      name_th: 'ข้าวปั้นหน้าหอยเชลล์ย่างไฟ',
      category: 'Nigiri',
      price: 120,
      description: 'หอยเชลล์โฮตาเตะญี่ปุ่นสด ย่างไฟหอมกรุ่น ท็อปซอสหวานสูตรพิเศษ ละมุนลิ้น',
      image_url: 'images/hotate.avif',
      is_available: true,
      sort_order: 1
    },
    {
      menu_id: 'MENU-002',
      name: 'Maguro Nigiri',
      name_th: 'ข้าวปั้นหน้าปลาทูน่าสด',
      category: 'Nigiri',
      price: 95,
      description: 'เนื้อทูน่าอากามิสดใหม่สีแดงทับทิม คัดพิเศษ นุ่มหวานฉ่ำตามธรรมชาติ',
      image_url: 'images/maguro.avif',
      is_available: true,
      sort_order: 2
    },
    {
      menu_id: 'MENU-003',
      name: 'Anago Sushi',
      name_th: 'ข้าวปั้นหน้าปลาไหลทะเล',
      category: 'Nigiri',
      price: 110,
      description: 'ปลาไหลทะเลเนื้อนุ่มละลาย ทาซอสทาเระเคี่ยวเข้มข้นสไตล์เอโดะมาเอะ',
      image_url: 'images/anago.avif',
      is_available: true,
      sort_order: 3
    },
    {
      menu_id: 'MENU-004',
      name: 'Kuruma Ebi Sushi',
      name_th: 'ข้าวปั้นหน้ากุ้งลายเสือพรีเมียม',
      category: 'Nigiri',
      price: 130,
      description: 'กุ้งลายเสือลวกสุกกำลังดี เนื้อแน่นเด้งกรอบ หวานกลมกล่อมทุกคำ',
      image_url: 'images/kuruma-ebi.avif',
      is_available: true,
      sort_order: 4
    },
    {
      menu_id: 'MENU-005',
      name: 'Uni Gunkan',
      name_th: 'กุนกันไข่หอยเม่นฮอกไกโด',
      category: 'Gunkan',
      price: 220,
      description: 'ไข่หอยเม่นคัดเกรดพิเศษ หวานมัน ครีมมี่ละลายในปาก ห่อสาหร่ายกรอบ',
      image_url: 'images/uni-gunkan.avif',
      is_available: true,
      sort_order: 5
    },
    {
      menu_id: 'MENU-006',
      name: 'Ikura Gunkan',
      name_th: 'กุนกันไข่ปลาแซลมอน',
      category: 'Gunkan',
      price: 140,
      description: 'ไข่ปลาแซลมอนหมักโชยุ รสชาติเข้มข้น เม็ดเป่งเด้งแตกในปาก หอมกลิ่นทะเล',
      image_url: 'images/ikura-gunkan.avif',
      is_available: true,
      sort_order: 6
    },
    {
      menu_id: 'MENU-007',
      name: 'Futomaki Roll',
      name_th: 'ฟุโตมากิโรลรวมมิตร',
      category: 'Maki',
      price: 150,
      description: 'ข้าวห่อสาหร่ายชิ้นโต อัดแน่นด้วยวัตถุดิบ 5 ชนิด ไข่หวาน แตงกวา และปลาสด',
      image_url: 'images/futomaki.avif',
      is_available: true,
      sort_order: 7
    },
    {
      menu_id: 'MENU-008',
      name: 'Tekkamaki Roll',
      name_th: 'เทกกะมากิไส้ทูน่า',
      category: 'Maki',
      price: 85,
      description: 'ข้าวห่อสาหร่ายไส้เนื้อทูน่าสดสไตล์ดั้งเดิม เรียบง่าย กรอบ อร่อย ทานง่าย',
      image_url: 'images/tekkamaki.avif',
      is_available: true,
      sort_order: 8
    },
    {
      menu_id: 'MENU-009',
      name: 'Premium Sushi Moriawase Set',
      name_th: 'เซ็ตซูชิรวมพรีเมียมคัดสรรพิเศษ',
      category: 'Special',
      price: 450,
      description: 'รวมสุดยอดซูชิ 8 คำยอดนิยม พร้อมซุปมิโซะร้อนและชาเขียวญี่ปุ่น',
      image_url: 'images/sushi-set.avif',
      is_available: true,
      sort_order: 9
    }
  ];

  // Helper ดึง/บันทึก Mock Data ใน LocalStorage
  function getLocalMenu() {
    const raw = localStorage.getItem(STORAGE_KEY_MENU);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_MENU, JSON.stringify(DEFAULT_MENU));
      return angular.copy(DEFAULT_MENU);
    }
    try {
      const parsed = JSON.parse(raw);
      return (Array.isArray(parsed) && parsed.length > 0) ? parsed : angular.copy(DEFAULT_MENU);
    } catch(e) {
      return angular.copy(DEFAULT_MENU);
    }
  }

  function saveLocalMenu(menu) {
    localStorage.setItem(STORAGE_KEY_MENU, JSON.stringify(menu));
  }

  function getLocalOrders() {
    const raw = localStorage.getItem(STORAGE_KEY_ORDERS);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch(e) {
      return [];
    }
  }

  function saveLocalOrders(orders) {
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(orders));
  }

  /**
   * Helper แปลง Response Data จาก Google Apps Script (จัดการกรณีเป็น string หรือ redirect)
   */
  function parseResponseData(raw) {
    if (!raw) return null;
    if (typeof raw === 'object') return raw;
    if (typeof raw === 'string') {
      try {
        return JSON.parse(raw);
      } catch(e) {
        // อาจเป็น HTML Error จาก Google
        return { success: false, error: raw };
      }
    }
    return { success: false, error: 'Unknown response type' };
  }

  const service = {
    
    getApiUrl: function() {
      return localStorage.getItem(STORAGE_KEY_GAS_URL) || '';
    },

    setApiUrl: function(url) {
      let cleanUrl = (url || '').trim();
      // หากผู้ใช้เผลอก๊อปปี้ URL หน้า edit มา ให้แปลงเป็น /exec ให้อัตโนมัติ
      if (cleanUrl.includes('/edit')) {
        cleanUrl = cleanUrl.replace(/\/edit.*$/, '/exec');
      }
      localStorage.setItem(STORAGE_KEY_GAS_URL, cleanUrl);
    },

    isConfigured: function() {
      const url = this.getApiUrl();
      return !!(url && url.startsWith('https://script.google.com') && url.endsWith('/exec'));
    },

    // 1. ดึงเมนูอาหาร
    getMenu: function(includeAll) {
      const self = this;
      const deferred = $q.defer();

      if (!self.isConfigured()) {
        // Mock fallback
        let items = getLocalMenu();
        if (!includeAll) {
          items = items.filter(function(x) { return x.is_available; });
        }
        deferred.resolve({ success: true, count: items.length, data: items, isMock: true });
        return deferred.promise;
      }

      const url = self.getApiUrl() + '?action=getMenu' + (includeAll ? '&all=true' : '');
      $http.get(url, { timeout: 10000 }).then(function(response) {
        const data = parseResponseData(response.data);
        if (data && data.success) {
          deferred.resolve(data);
        } else {
          // Fallback to local if GAS returned error
          let items = getLocalMenu();
          if (!includeAll) {
            items = items.filter(function(x) { return x.is_available; });
          }
          deferred.resolve({ success: true, count: items.length, data: items, isMock: true, gasError: data });
        }
      }, function(error) {
        let items = getLocalMenu();
        if (!includeAll) {
          items = items.filter(function(x) { return x.is_available; });
        }
        deferred.resolve({ success: true, count: items.length, data: items, isMock: true, networkError: error });
      });

      return deferred.promise;
    },

    // 2. สร้างออเดอร์ใหม่
    createOrder: function(orderData) {
      const self = this;
      const deferred = $q.defer();

      if (!self.isConfigured()) {
        // Mock fallback
        const now = new Date();
        const timeStr = now.toLocaleDateString('th-TH') + ' ' + now.toLocaleTimeString('th-TH');
        const randId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
        
        const newOrder = {
          order_id: randId,
          created_at: timeStr,
          table_no: orderData.table_no || 'Takeaway',
          customer_name: orderData.customer_name || 'ลูกค้า ' + (orderData.table_no || ''),
          total_amount: orderData.total_amount || 0,
          status: 'Pending',
          notes: orderData.notes || '',
          items: orderData.items || []
        };

        const orders = getLocalOrders();
        orders.unshift(newOrder);
        saveLocalOrders(orders);

        deferred.resolve({
          success: true,
          order_id: randId,
          created_at: timeStr,
          total_amount: newOrder.total_amount,
          status: 'Pending',
          isMock: true
        });
        return deferred.promise;
      }

      // POST to Google Apps Script
      const postPayload = {
        action: 'createOrder',
        orderData: orderData
      };

      $http.post(self.getApiUrl(), JSON.stringify(postPayload), {
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        timeout: 15000
      }).then(function(response) {
        const data = parseResponseData(response.data);
        if (data && data.success) {
          deferred.resolve(data);
        } else {
          // หาก POST ล้มเหลว ให้ลอง GET Fallback
          const getUrl = self.getApiUrl() + '?action=createOrder&data=' + encodeURIComponent(JSON.stringify(orderData));
          $http.get(getUrl, { timeout: 15000 }).then(function(gRes) {
            const gData = parseResponseData(gRes.data);
            if (gData && gData.success) {
              deferred.resolve(gData);
            } else {
              deferred.reject(data || gData || 'Failed to place order');
            }
          }, function() {
            deferred.reject(data || 'Failed to place order');
          });
        }
      }, function(err) {
        // Fallback GET
        const getUrl = self.getApiUrl() + '?action=createOrder&data=' + encodeURIComponent(JSON.stringify(orderData));
        $http.get(getUrl, { timeout: 15000 }).then(function(gRes) {
          const gData = parseResponseData(gRes.data);
          if (gData && gData.success) {
            deferred.resolve(gData);
          } else {
            deferred.reject(err);
          }
        }, function() {
          deferred.reject(err);
        });
      });

      return deferred.promise;
    },

    // 3. ดึงรายการออเดอร์ (สำหรับ Dashboard)
    getOrders: function(statusFilter) {
      const self = this;
      const deferred = $q.defer();

      if (!self.isConfigured()) {
        let orders = getLocalOrders();
        if (statusFilter && statusFilter !== 'all') {
          if (statusFilter === 'active') {
            orders = orders.filter(function(o) { return o.status !== 'Completed' && o.status !== 'Cancelled'; });
          } else {
            orders = orders.filter(function(o) { return o.status === statusFilter; });
          }
        }
        deferred.resolve({ success: true, count: orders.length, data: orders, isMock: true });
        return deferred.promise;
      }

      const url = self.getApiUrl() + '?action=getOrders&status=' + (statusFilter || 'all');
      $http.get(url, { timeout: 10000 }).then(function(response) {
        const data = parseResponseData(response.data);
        if (data && data.success) {
          deferred.resolve(data);
        } else {
          let orders = getLocalOrders();
          deferred.resolve({ success: true, count: orders.length, data: orders, isMock: true, gasError: data });
        }
      }, function(err) {
        let orders = getLocalOrders();
        deferred.resolve({ success: true, count: orders.length, data: orders, isMock: true, networkError: err });
      });

      return deferred.promise;
    },

    // 4. ตรวจสอบสถานะออเดอร์เดียว (สำหรับลูกค้า)
    getOrderStatus: function(orderId) {
      const self = this;
      const deferred = $q.defer();

      if (!self.isConfigured()) {
        const orders = getLocalOrders();
        const found = orders.find(function(o) { return o.order_id === orderId; });
        if (found) {
          deferred.resolve({ success: true, order: found, isMock: true });
        } else {
          deferred.reject({ success: false, error: 'Order not found' });
        }
        return deferred.promise;
      }

      const url = self.getApiUrl() + '?action=getOrderStatus&order_id=' + encodeURIComponent(orderId);
      $http.get(url, { timeout: 8000 }).then(function(response) {
        const data = parseResponseData(response.data);
        if (data) {
          deferred.resolve(data);
        } else {
          deferred.reject({ success: false, error: 'Empty response' });
        }
      }, function(err) {
        deferred.reject(err);
      });

      return deferred.promise;
    },

    // 5. อัพเดทสถานะออเดอร์
    updateOrderStatus: function(orderId, newStatus) {
      const self = this;
      const deferred = $q.defer();

      if (!self.isConfigured()) {
        const orders = getLocalOrders();
        for (let i = 0; i < orders.length; i++) {
          if (orders[i].order_id === orderId) {
            orders[i].status = newStatus;
            break;
          }
        }
        saveLocalOrders(orders);
        deferred.resolve({ success: true, order_id: orderId, new_status: newStatus, isMock: true });
        return deferred.promise;
      }

      const postPayload = {
        action: 'updateOrderStatus',
        order_id: orderId,
        status: newStatus
      };

      $http.post(self.getApiUrl(), JSON.stringify(postPayload), {
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        timeout: 10000
      }).then(function(response) {
        const data = parseResponseData(response.data);
        if (data && data.success) {
          deferred.resolve(data);
        } else {
          // Fallback GET
          const getUrl = self.getApiUrl() + '?action=updateOrderStatus&order_id=' + encodeURIComponent(orderId) + '&status=' + encodeURIComponent(newStatus);
          $http.get(getUrl, { timeout: 10000 }).then(function(gRes) {
            deferred.resolve(parseResponseData(gRes.data));
          }, function() {
            deferred.reject(data);
          });
        }
      }, function(err) {
        const getUrl = self.getApiUrl() + '?action=updateOrderStatus&order_id=' + encodeURIComponent(orderId) + '&status=' + encodeURIComponent(newStatus);
        $http.get(getUrl, { timeout: 10000 }).then(function(gRes) {
          deferred.resolve(parseResponseData(gRes.data));
        }, function() {
          deferred.reject(err);
        });
      });

      return deferred.promise;
    },

    // 6. เปิด/ปิดสต็อกสินค้า
    toggleStock: function(menuId, isAvailable) {
      const self = this;
      const deferred = $q.defer();

      if (!self.isConfigured()) {
        const menu = getLocalMenu();
        for (let i = 0; i < menu.length; i++) {
          if (menu[i].menu_id === menuId) {
            menu[i].is_available = isAvailable;
            break;
          }
        }
        saveLocalMenu(menu);
        deferred.resolve({ success: true, menu_id: menuId, is_available: isAvailable, isMock: true });
        return deferred.promise;
      }

      const postPayload = {
        action: 'toggleStock',
        menu_id: menuId,
        is_available: isAvailable
      };

      $http.post(self.getApiUrl(), JSON.stringify(postPayload), {
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        timeout: 10000
      }).then(function(response) {
        const data = parseResponseData(response.data);
        if (data && data.success) {
          deferred.resolve(data);
        } else {
          // Fallback GET
          const getUrl = self.getApiUrl() + '?action=toggleStock&menu_id=' + encodeURIComponent(menuId) + '&is_available=' + isAvailable;
          $http.get(getUrl, { timeout: 10000 }).then(function(gRes) {
            deferred.resolve(parseResponseData(gRes.data));
          }, function() {
            deferred.reject(data);
          });
        }
      }, function(err) {
        const getUrl = self.getApiUrl() + '?action=toggleStock&menu_id=' + encodeURIComponent(menuId) + '&is_available=' + isAvailable;
        $http.get(getUrl, { timeout: 10000 }).then(function(gRes) {
          deferred.resolve(parseResponseData(gRes.data));
        }, function() {
          deferred.reject(err);
        });
      });

      return deferred.promise;
    },

    // 7. ทดสอบเชื่อมต่อ API
    ping: function(testUrl) {
      let target = (testUrl || this.getApiUrl()).trim();
      if (target.includes('/edit')) {
        target = target.replace(/\/edit.*$/, '/exec');
      }
      const url = target + '?action=ping';
      return $http.get(url, { timeout: 8000 });
    }
  };

  return service;
}]);
