/**
 * ==============================================================================
 * DashboardController - แดชบอร์ดจัดการออเดอร์ร้านอาหารและครัว
 * ==============================================================================
 */
angular.module('SushiOrderApp').controller('DashboardController', [
  '$scope', '$interval', '$timeout', 'ApiService', 'SoundService',
  function($scope, $interval, $timeout, ApiService, SoundService) {

    // View State: 'orders' | 'stock' | 'stats'
    $scope.currentView = 'orders';
    $scope.loading = true;
    $scope.isRefreshing = false;

    // Orders Data
    $scope.allOrders = [];
    $scope.pendingOrders = [];
    $scope.cookingOrders = [];
    $scope.readyOrders = [];
    $scope.completedOrders = [];

    // Stock Management Data
    $scope.stockList = [];
    $scope.loadingStock = false;

    // Polling & Notification Settings
    $scope.soundEnabled = true;
    $scope.autoRefresh = true;
    $scope.refreshIntervalSec = 10;
    $scope.countdown = 10;
    $scope.pollTimer = null;
    $scope.countdownTimer = null;
    $scope.lastKnownOrderIds = [];

    // Settings Modal
    $scope.showSettingsModal = false;
    $scope.gasApiUrlInput = ApiService.getApiUrl();
    $scope.isMockMode = !ApiService.isConfigured();

    // Selected Order for Detail Modal
    $scope.selectedOrder = null;

    // 1. โหลดข้อมูลออเดอร์ทั้งหมด
    $scope.loadOrders = function(isSilent) {
      if (!isSilent) $scope.isRefreshing = true;

      ApiService.getOrders('all').then(function(res) {
        $scope.loading = false;
        $scope.isRefreshing = false;
        $scope.isMockMode = !ApiService.isConfigured();

        var orders = res.data || [];
        $scope.processOrders(orders);
      }).catch(function(err) {
        $scope.loading = false;
        $scope.isRefreshing = false;
        console.error('Failed to load orders', err);
      });
    };

    // 2. จัดหมวดหมู่ออเดอร์และตรวจสอบออเดอร์ใหม่
    $scope.processOrders = function(orders) {
      $scope.allOrders = orders;

      var newPending = [];
      var newCooking = [];
      var newReady = [];
      var newCompleted = [];
      var currentOrderIds = [];

      var hasNewPendingOrder = false;

      orders.forEach(function(o) {
        currentOrderIds.push(o.order_id);

        if (o.status === 'Pending') {
          newPending.push(o);
          // เช็คว่ามีออเดอร์ใหม่เข้ามาที่ยังไม่เคยมีในรอบก่อนหน้าหรือไม่
          if ($scope.lastKnownOrderIds.length > 0 && $scope.lastKnownOrderIds.indexOf(o.order_id) === -1) {
            hasNewPendingOrder = true;
          }
        } else if (o.status === 'Cooking') {
          newCooking.push(o);
        } else if (o.status === 'Ready') {
          newReady.push(o);
        } else if (o.status === 'Completed' || o.status === 'Served') {
          newCompleted.push(o);
        }
      });

      $scope.pendingOrders = newPending;
      $scope.cookingOrders = newCooking;
      $scope.readyOrders = newReady;
      $scope.completedOrders = newCompleted;

      // ส่งเสียงแจ้งเตือนเมื่อมีออเดอร์ใหม่เข้ามา
      if (hasNewPendingOrder && $scope.soundEnabled) {
        SoundService.playNewOrderChime();
      }

      $scope.lastKnownOrderIds = currentOrderIds;
    };

    // 3. เปลี่ยนสถานะออเดอร์
    $scope.updateStatus = function(order, nextStatus) {
      var prevStatus = order.status;
      order.status = nextStatus; // Optimistic UI update

      ApiService.updateOrderStatus(order.order_id, nextStatus).then(function(res) {
        // โหลดข้อมูลใหม่อีกครั้งเพื่อความถูกต้อง
        $scope.loadOrders(true);
      }).catch(function(err) {
        order.status = prevStatus;
        alert('เกิดข้อผิดพลาดในการเปลี่ยนสถานะ');
      });
    };

    // ปุ่มลัดเปลี่ยนสถานะ
    $scope.startCooking = function(order, $event) {
      if ($event) $event.stopPropagation();
      $scope.updateStatus(order, 'Cooking');
    };

    $scope.markReady = function(order, $event) {
      if ($event) $event.stopPropagation();
      $scope.updateStatus(order, 'Ready');
    };

    $scope.markCompleted = function(order, $event) {
      if ($event) $event.stopPropagation();
      $scope.updateStatus(order, 'Completed');
    };

    $scope.cancelOrder = function(order, $event) {
      if ($event) $event.stopPropagation();
      if (confirm('คุณแน่ใจหรือไม่ว่าต้องการยกเลิกออเดอร์ ' + order.order_id + '?')) {
        $scope.updateStatus(order, 'Cancelled');
      }
    };

    // 4. ดูรายละเอียดออเดอร์ (Detail Modal)
    $scope.viewOrderDetail = function(order) {
      $scope.selectedOrder = order;
    };

    $scope.closeOrderDetail = function() {
      $scope.selectedOrder = null;
    };

    // 5. พิมพ์ใบออเดอร์เข้าครัว (Print Slip)
    $scope.printOrder = function(order, $event) {
      if ($event) $event.stopPropagation();
      
      var printWindow = window.open('', '_blank', 'width=400,height=600');
      if (!printWindow) {
        alert('กรุณาอนุญาต Pop-up บนเบราว์เซอร์เพื่อพิมพ์ใบสั่งอาหาร');
        return;
      }

      var itemsHtml = '';
      (order.items || []).forEach(function(it) {
        itemsHtml += '<tr>' +
          '<td style="padding: 4px 0;">' + (it.name_th || it.name) + (it.special_note ? '<br><small style="color:#666;">*' + it.special_note + '</small>' : '') + '</td>' +
          '<td style="text-align: center; padding: 4px 0;">x' + it.quantity + '</td>' +
          '<td style="text-align: right; padding: 4px 0;">฿' + (it.price * it.quantity) + '</td>' +
          '</tr>';
      });

      var slipContent = '<!DOCTYPE html>' +
        '<html><head><title>Order Slip ' + order.order_id + '</title>' +
        '<meta charset="UTF-8">' +
        '<style>' +
        'body { font-family: "Noto Sans Thai", "Sarabun", sans-serif, monospace; font-size: 13px; margin: 20px; line-height: 1.4; }' +
        '.center { text-align: center; }' +
        '.divider { border-top: 1px dashed #444; margin: 10px 0; }' +
        'table { width: 100%; border-collapse: collapse; }' +
        '</style>' +
        '</head><body>' +
        '<div class="center">' +
        '<h2 style="margin:0;">Sushi Mori Bar</h2>' +
        '<p style="margin:2px 0;">ใบสั่งอาหาร (Kitchen Slip)</p>' +
        '</div>' +
        '<div class="divider"></div>' +
        '<div><strong>Order:</strong> ' + order.order_id + '</div>' +
        '<div><strong>โต๊ะ / รูปแบบ:</strong> ' + order.table_no + '</div>' +
        '<div><strong>เวลา:</strong> ' + order.created_at + '</div>' +
        (order.customer_name ? '<div><strong>ลูกค้า:</strong> ' + order.customer_name + '</div>' : '') +
        (order.notes ? '<div><strong>หมายเหตุ:</strong> ' + order.notes + '</div>' : '') +
        '<div class="divider"></div>' +
        '<table>' +
        '<thead><tr style="border-bottom:1px solid #aaa;"><th style="text-align:left;">รายการ</th><th>จำนวน</th><th style="text-align:right;">ราคา</th></tr></thead>' +
        '<tbody>' + itemsHtml + '</tbody>' +
        '</table>' +
        '<div class="divider"></div>' +
        '<div style="text-align:right; font-size:15px;"><strong>ยอดรวม: ฿' + Number(order.total_amount).toLocaleString() + '</strong></div>' +
        '<div class="divider"></div>' +
        '<div class="center" style="font-size:11px; color:#888;">Sushi Mori Bar - ขอบคุณที่ใช้บริการ</div>' +
        '<script>window.onload = function() { window.print(); window.close(); }<\/script>' +
        '</body></html>';

      printWindow.document.write(slipContent);
      printWindow.document.close();
    };

    // 6. การจัดการสต็อกอาหาร (Stock Management)
    $scope.loadStock = function() {
      $scope.loadingStock = true;
      ApiService.getMenu(true).then(function(res) {
        $scope.loadingStock = false;
        $scope.stockList = res.data || [];
      }).catch(function(err) {
        $scope.loadingStock = false;
      });
    };

    // แก้ไขบั๊ก toggleStock: ใช้ค่าปัจจุบันที่ ng-model เปลี่ยนแล้วโดยตรง
    $scope.toggleStock = function(item) {
      var currentState = item.is_available;

      ApiService.toggleStock(item.menu_id, currentState).then(function(res) {
        // อัพเดทสำเร็จ
      }).catch(function(err) {
        // Rollback หากผิดพลาด
        item.is_available = !currentState;
        alert('ไม่สามารถอัพเดทสต็อกได้ โปรดตรวจสอบการเชื่อมต่อ');
      });
    };

    // 7. Auto Polling System
    $scope.startPolling = function() {
      $scope.stopPolling();
      $scope.countdown = $scope.refreshIntervalSec;

      $scope.countdownTimer = $interval(function() {
        if ($scope.autoRefresh) {
          $scope.countdown--;
          if ($scope.countdown <= 0) {
            $scope.countdown = $scope.refreshIntervalSec;
            $scope.loadOrders(true);
          }
        }
      }, 1000);
    };

    $scope.stopPolling = function() {
      if ($scope.countdownTimer) {
        $interval.cancel($scope.countdownTimer);
      }
    };

    $scope.toggleAutoRefresh = function() {
      $scope.autoRefresh = !$scope.autoRefresh;
      if ($scope.autoRefresh) {
        $scope.countdown = $scope.refreshIntervalSec;
      }
    };

    $scope.toggleSound = function() {
      $scope.soundEnabled = !$scope.soundEnabled;
      if ($scope.soundEnabled) {
        SoundService.playNewOrderChime();
      }
    };

    // 8. สถิติภาพรวม (Dashboard Stats)
    $scope.getTotalRevenue = function() {
      return $scope.allOrders.reduce(function(sum, o) {
        return o.status !== 'Cancelled' ? sum + Number(o.total_amount || 0) : sum;
      }, 0);
    };

    $scope.getTodayOrdersCount = function() {
      return $scope.allOrders.length;
    };

    $scope.getActiveOrdersCount = function() {
      return $scope.pendingOrders.length + $scope.cookingOrders.length + $scope.readyOrders.length;
    };

    // 9. การตั้งค่าระบบ (Settings)
    $scope.openSettings = function() {
      $scope.gasApiUrlInput = ApiService.getApiUrl();
      $scope.showSettingsModal = true;
    };

    $scope.saveSettings = function() {
      ApiService.setApiUrl($scope.gasApiUrlInput);
      $scope.isMockMode = !ApiService.isConfigured();
      $scope.showSettingsModal = false;
      $scope.loadOrders(false);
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

    // 10. เปลี่ยนแท็บ View
    $scope.setView = function(viewName) {
      $scope.currentView = viewName;
      if (viewName === 'stock') {
        $scope.loadStock();
      } else if (viewName === 'orders') {
        $scope.loadOrders(false);
      }
    };

    // Realtime Sync ระหว่างแท็บบราวเซอร์ใน Local / Demo Mode
    var storageListener = function(e) {
      if (e.key === 'sushi_mock_orders') {
        $timeout(function() {
          $scope.loadOrders(true);
        });
      } else if (e.key === 'sushi_mock_menu' && $scope.currentView === 'stock') {
        $timeout(function() {
          $scope.loadStock();
        });
      }
    };
    window.addEventListener('storage', storageListener);

    // Cleanup
    $scope.$on('$destroy', function() {
      $scope.stopPolling();
      window.removeEventListener('storage', storageListener);
    });

    // เริ่มการทำงาน
    $scope.loadOrders(false);
    $scope.startPolling();
  }
]);
