/**
 * ==============================================================================
 * CustomerController - จัดการหน้าสั่งอาหารสำหรับลูกค้า
 * ==============================================================================
 */
angular.module('SushiOrderApp').controller('CustomerController', [
  '$scope', '$interval', '$timeout', 'ApiService', 'SoundService',
  function($scope, $interval, $timeout, ApiService, SoundService) {

    const STORAGE_KEY_LAST_ORDER = 'sushi_last_active_order';

    // Helper อ่านหมายเลขโต๊ะจาก URL Parameters เช่น ?table=3 หรือ ?t=5
    function getTableFromUrl() {
      try {
        var params = new URLSearchParams(window.location.search);
        var t = params.get('table') || params.get('t') || params.get('tableno');
        if (t) {
          t = decodeURIComponent(t).trim();
          if (!isNaN(t) && Number(t) > 0) {
            return 'โต๊ะ ' + t;
          }
          if (t.toLowerCase() === 'takeaway' || t === 'กลับบ้าน') {
            return 'Takeaway';
          }
          if (!t.startsWith('โต๊ะ') && t !== 'Takeaway') {
            return 'โต๊ะ ' + t;
          }
          return t;
        }
      } catch(e) {}
      return 'โต๊ะ 1';
    }

    // State Variables
    $scope.loading = true;
    $scope.menuList = [];
    $scope.categories = ['ทั้งหมด', 'Nigiri', 'Maki', 'Gunkan', 'Special'];
    $scope.selectedCategory = 'ทั้งหมด';
    $scope.searchQuery = '';
    
    // Order / Cart State
    $scope.cart = [];
    $scope.tableNumber = getTableFromUrl();
    $scope.customerName = '';
    $scope.orderNotes = '';
    $scope.isCartOpen = false;
    $scope.isSubmitting = false;

    // Tracking State
    $scope.activeOrder = null;
    $scope.isTrackingOpen = false;
    $scope.trackingInterval = null;

    // Settings Modal State
    $scope.showSettingsModal = false;
    $scope.gasApiUrlInput = ApiService.getApiUrl();
    $scope.isMockMode = !ApiService.isConfigured();

    // 1. โหลดเมนูอาหาร (โหลดทั้งหมดเพื่อให้แสดงป้าย "สินค้าหมดชั่วคราว" อย่างถูกต้อง)
    $scope.loadMenu = function() {
      $scope.loading = true;
      ApiService.getMenu(true).then(function(res) {
        $scope.loading = false;
        $scope.menuList = res.data || [];
        $scope.isMockMode = !ApiService.isConfigured();
      }).catch(function(err) {
        $scope.loading = false;
        console.error('Error loading menu:', err);
      });
    };

    // 2. จัดการตัวกรองหมวดหมู่และค้นหา
    $scope.setCategory = function(cat) {
      $scope.selectedCategory = cat;
    };

    $scope.menuFilter = function(item) {
      // ตัวกรองหมวดหมู่
      var matchCat = ($scope.selectedCategory === 'ทั้งหมด') || (item.category === $scope.selectedCategory);
      // ตัวกรองค้นหา
      var matchSearch = true;
      if ($scope.searchQuery && $scope.searchQuery.trim() !== '') {
        var q = $scope.searchQuery.toLowerCase();
        var nameEn = (item.name || '').toLowerCase();
        var nameTh = (item.name_th || '').toLowerCase();
        var desc = (item.description || '').toLowerCase();
        matchSearch = (nameEn.indexOf(q) !== -1 || nameTh.indexOf(q) !== -1 || desc.indexOf(q) !== -1);
      }
      return matchCat && matchSearch;
    };

    // 3. ตะกร้าสินค้า (Cart Functions)
    $scope.getItemQuantityInCart = function(menuId) {
      var item = $scope.cart.find(function(c) { return c.menu_id === menuId; });
      return item ? item.quantity : 0;
    };

    $scope.addToCart = function(menuItem) {
      if (!menuItem.is_available) return;

      var existing = $scope.cart.find(function(c) { return c.menu_id === menuItem.menu_id; });
      if (existing) {
        existing.quantity += 1;
      } else {
        $scope.cart.push({
          menu_id: menuItem.menu_id,
          name: menuItem.name,
          name_th: menuItem.name_th || menuItem.name,
          price: menuItem.price,
          image_url: menuItem.image_url,
          quantity: 1,
          special_note: ''
        });
      }
      SoundService.playAddToCart();
    };

    $scope.increaseQty = function(cartItem) {
      cartItem.quantity += 1;
      SoundService.playAddToCart();
    };

    $scope.decreaseQty = function(cartItem) {
      if (cartItem.quantity > 1) {
        cartItem.quantity -= 1;
      } else {
        $scope.removeFromCart(cartItem);
      }
    };

    $scope.removeFromCart = function(cartItem) {
      var idx = $scope.cart.indexOf(cartItem);
      if (idx !== -1) {
        $scope.cart.splice(idx, 1);
      }
    };

    $scope.clearCart = function() {
      $scope.cart = [];
    };

    $scope.getTotalItems = function() {
      return $scope.cart.reduce(function(sum, item) { return sum + item.quantity; }, 0);
    };

    $scope.getTotalAmount = function() {
      return $scope.cart.reduce(function(sum, item) { return sum + (item.price * item.quantity); }, 0);
    };

    $scope.toggleCart = function() {
      $scope.isCartOpen = !$scope.isCartOpen;
    };

    // 4. สั่งอาหาร (Place Order)
    $scope.submitOrder = function() {
      if ($scope.cart.length === 0) {
        alert('กรุณาเลือกรายการอาหารก่อนทำการสั่งซื้อ');
        return;
      }

      if (!$scope.tableNumber) {
        alert('กรุณาระบุหมายเลขโต๊ะ');
        return;
      }

      $scope.isSubmitting = true;

      var orderPayload = {
        table_no: $scope.tableNumber,
        customer_name: $scope.customerName || 'ลูกค้า ' + $scope.tableNumber,
        notes: $scope.orderNotes,
        total_amount: $scope.getTotalAmount(),
        items: angular.copy($scope.cart)
      };

      ApiService.createOrder(orderPayload).then(function(res) {
        $scope.isSubmitting = false;
        $scope.isCartOpen = false;
        
        // เคลียร์ตะกร้า
        var orderedCart = angular.copy($scope.cart);
        $scope.cart = [];
        $scope.orderNotes = '';

        // บันทึกและเปิดหน้า Tracking
        $scope.activeOrder = {
          order_id: res.order_id,
          created_at: res.created_at,
          table_no: orderPayload.table_no,
          customer_name: orderPayload.customer_name,
          total_amount: res.total_amount,
          status: res.status || 'Pending',
          items: orderedCart
        };

        // บันทึกลง Storage เพื่อให้ติดตามต่อได้แม้รีเฟรชหน้าจอ
        try {
          localStorage.setItem(STORAGE_KEY_LAST_ORDER, JSON.stringify($scope.activeOrder));
        } catch(e) {}

        $scope.isTrackingOpen = true;
        $scope.startOrderTracking($scope.activeOrder.order_id);

        SoundService.playNewOrderChime();
      }).catch(function(err) {
        $scope.isSubmitting = false;
        alert('เกิดข้อผิดพลาดในการส่งคำสั่งซื้อ กรุณาลองใหม่อีกครั้ง หรือตรวจสอบการเชื่อมต่ออินเทอร์เน็ต');
        console.error(err);
      });
    };

    // 5. ติดตามสถานะออเดอร์ (Tracking)
    $scope.startOrderTracking = function(orderId) {
      if ($scope.trackingInterval) {
        $interval.cancel($scope.trackingInterval);
      }

      // ดึงสถานะทันที 1 รอบ
      ApiService.getOrderStatus(orderId).then(function(res) {
        if (res && res.order) {
          $scope.activeOrder.status = res.order.status;
          try {
            localStorage.setItem(STORAGE_KEY_LAST_ORDER, JSON.stringify($scope.activeOrder));
          } catch(e) {}
        }
      });

      // Poll ทุก 5 วินาที
      $scope.trackingInterval = $interval(function() {
        if (!$scope.activeOrder || !$scope.isTrackingOpen) return;

        ApiService.getOrderStatus(orderId).then(function(res) {
          if (res && res.order) {
            $scope.activeOrder.status = res.order.status;
            try {
              localStorage.setItem(STORAGE_KEY_LAST_ORDER, JSON.stringify($scope.activeOrder));
            } catch(e) {}
          }
        });
      }, 5000);
    };

    $scope.closeTracking = function() {
      $scope.isTrackingOpen = false;
      if ($scope.trackingInterval) {
        $interval.cancel($scope.trackingInterval);
      }
    };

    $scope.openLastOrderTracking = function() {
      if ($scope.activeOrder) {
        $scope.isTrackingOpen = true;
        $scope.startOrderTracking($scope.activeOrder.order_id);
      }
    };

    $scope.getStatusStep = function(status) {
      switch (status) {
        case 'Pending': return 1;
        case 'Cooking': return 2;
        case 'Ready': return 3;
        case 'Served':
        case 'Completed': return 4;
        default: return 0;
      }
    };

    // โหลดออเดอร์ล่าสุดจาก LocalStorage (ถ้ามี)
    function loadSavedOrder() {
      try {
        var raw = localStorage.getItem(STORAGE_KEY_LAST_ORDER);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.order_id) {
            $scope.activeOrder = parsed;
          }
        }
      } catch(e) {}
    }

    // 6. Settings Modal Functions
    $scope.openSettings = function() {
      $scope.gasApiUrlInput = ApiService.getApiUrl();
      $scope.showSettingsModal = true;
    };

    $scope.saveSettings = function() {
      ApiService.setApiUrl($scope.gasApiUrlInput);
      $scope.isMockMode = !ApiService.isConfigured();
      $scope.showSettingsModal = false;
      $scope.loadMenu();
      alert('บันทึกการตั้งค่าเรียบร้อยแล้ว');
    };

    $scope.testConnection = function() {
      if (!$scope.gasApiUrlInput) {
        alert('กรุณากรอก Web App URL ก่อน');
        return;
      }
      $scope.testingApi = true;
      ApiService.ping($scope.gasApiUrlInput).then(function(res) {
        $scope.testingApi = false;
        var data = res.data;
        if (typeof data === 'string') {
          try { data = JSON.parse(data); } catch(e) {}
        }
        if (data && data.success) {
          alert('เชื่อมต่อ Google Apps Script สำเร็จ! (' + (data.message || 'OK') + ')');
        } else {
          alert('เชื่อมต่อได้แต่เซิร์ฟเวอร์แจ้งเตือน: ' + (data ? data.error : 'โปรดตรวจสอบการตั้งค่า'));
        }
      }).catch(function(err) {
        $scope.testingApi = false;
        alert('ไม่สามารถเชื่อมต่อได้ ตรวจสอบว่า:\n1. ตั้งค่า Deployment เป็น "Anyone" (ทุกคน) หรือยัง\n2. URL ถูกต้องหรือไม่ (ต้องลงท้ายด้วย /exec)');
      });
    };

    // Cleanup
    $scope.$on('$destroy', function() {
      if ($scope.trackingInterval) {
        $interval.cancel($scope.trackingInterval);
      }
    });

    // เริ่มต้นทำงาน
    loadSavedOrder();
    $scope.loadMenu();
  }
]);
