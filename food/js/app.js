/**
 * ==============================================================================
 * SushiOrderApp - Main AngularJS App Module
 * ==============================================================================
 */
var app = angular.module('SushiOrderApp', []);

// Audio Notification Helper (Web Audio API Synthesizer - ไม่ต้องโหลดไฟล์ mp3 ภายนอก)
app.factory('SoundService', function() {
  var audioCtx = null;

  function getAudioContext() {
    if (!audioCtx) {
      var AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  return {
    // เสียงกระดิ่งเตือนออเดอร์ใหม่ (Ding-Dong Chime)
    playNewOrderChime: function() {
      try {
        var ctx = getAudioContext();
        if (!ctx) return;

        var now = ctx.currentTime;
        
        // Note 1: High Ping (E6 / 1318.5 Hz)
        var osc1 = ctx.createOscillator();
        var gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(1318.51, now);
        gain1.gain.setValueAtTime(0, now);
        gain1.gain.linearRampToValueAtTime(0.3, now + 0.03);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.5);

        // Note 2: Higher Ping (G#6 / 1661.2 Hz)
        var osc2 = ctx.createOscillator();
        var gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1661.22, now + 0.15);
        gain2.gain.setValueAtTime(0, now + 0.15);
        gain2.gain.linearRampToValueAtTime(0.35, now + 0.18);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now + 0.15);
        osc2.stop(now + 0.8);

        // Note 3: Rich Chord (B6 / 1975.5 Hz)
        var osc3 = ctx.createOscillator();
        var gain3 = ctx.createGain();
        osc3.type = 'triangle';
        osc3.frequency.setValueAtTime(1975.53, now + 0.3);
        gain3.gain.setValueAtTime(0, now + 0.3);
        gain3.gain.linearRampToValueAtTime(0.25, now + 0.33);
        gain3.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
        osc3.connect(gain3);
        gain3.connect(ctx.destination);
        osc3.start(now + 0.3);
        osc3.stop(now + 1.2);
      } catch (e) {
        console.warn('Audio playback not permitted or not supported', e);
      }
    },

    // เสียงคลิกเพิ่มของลงตะกร้า (Soft Pop)
    playAddToCart: function() {
      try {
        var ctx = getAudioContext();
        if (!ctx) return;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
      } catch (e) {}
    }
  };
});

// Custom Filters
app.filter('thaiBaht', function() {
  return function(input) {
    if (isNaN(input) || input === null || input === undefined) return '฿0';
    return '฿' + Number(input).toLocaleString('th-TH', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  };
});

app.filter('statusBadgeClass', function() {
  return function(status) {
    switch (status) {
      case 'Pending': return 'badge-pending';
      case 'Cooking': return 'badge-cooking';
      case 'Ready': return 'badge-ready';
      case 'Served':
      case 'Completed': return 'badge-completed';
      case 'Cancelled': return 'badge-cancelled';
      default: return 'badge-secondary';
    }
  };
});

app.filter('statusThai', function() {
  return function(status) {
    switch (status) {
      case 'Pending': return 'รอดำเนินการ';
      case 'Cooking': return 'กำลังปรุง';
      case 'Ready': return 'พร้อมเสิร์ฟ';
      case 'Served': return 'เสิร์ฟแล้ว';
      case 'Completed': return 'เสร็จสิ้น';
      case 'Cancelled': return 'ยกเลิก';
      default: return status;
    }
  };
});
