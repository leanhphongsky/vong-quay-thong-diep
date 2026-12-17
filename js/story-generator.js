// ============================================================
// CARD & STORY GENERATOR v3.0
// 1. Vẽ Thẻ Bài Editorial PNG (1080x1520) cho 6 chủ đề chưa có tranh riêng
// 2. Kết xuất Story 9:16 (1080x1920) đồng bộ màu chủ đề cho cả 7 chủ đề
// ============================================================

function wrapCanvasParagraph(ctx, text, x, y, maxWidth, lineHeight) {
  if (!text) return y;
  const words = String(text).split(/\s+/);
  let line = '';
  let curY = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line ? (line + ' ' + words[n]) : words[n];
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      ctx.fillText(line, x, curY);
      line = words[n];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, curY);
  return curY;
}

function toRomanNumeral(num) {
  const vals = [
    [12, 'XII'], [11, 'XI'], [10, 'X'], [9, 'IX'], [8, 'VIII'], [7, 'VII'],
    [6, 'VI'], [5, 'V'], [4, 'IV'], [3, 'III'], [2, 'II'], [1, 'I']
  ];
  const idx = ((Number(num) - 1) % 12) + 1;
  const match = vals.find(([n]) => n === idx);
  return match ? match[1] : String(idx);
}

/**
 * Kết xuất thẻ bài Editorial sang trọng ra DataURL PNG cho các chủ đề chưa có tranh vẽ riêng.
 * Đảm bảo Lightbox, Sao chép ảnh vào Clipboard, Tải ảnh PNG và Story 9:16 không bao giờ lỗi 404.
 */
async function generateEditorialCardDataUrl(message, topic) {
  if (document.fonts?.ready) await document.fonts.ready;
  const t = topic || (typeof getCurrentTopic === 'function' ? getCurrentTopic() : null) || {
    name: 'Thông Điệp Sống',
    num: 4,
    color: '#0F766E',
    lightBg: '#F0FDFA'
  };

  const W = 1080;
  const H = 1520;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Nền giấy mỹ thuật ngà ấm kết hợp sắc thái chủ đề
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#FCF9F3');
  bg.addColorStop(0.55, '#F8F2E8');
  bg.addColorStop(1, t.lightBg || '#F3ECE1');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Hào quang tâm điểm dịu nhẹ
  const glow = ctx.createRadialGradient(W / 2, 520, 40, W / 2, 520, 520);
  glow.addColorStop(0, (t.color || '#0F766E') + '16');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 2. Khung viền điêu khắc kép
  ctx.strokeStyle = t.color || '#0F766E';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(54, 54, W - 108, H - 108);

  ctx.strokeStyle = 'rgba(180, 134, 48, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(72, 72, W - 144, H - 144);

  // Dấu góc thiên văn
  const corners = [[54, 54], [W - 54, 54], [54, H - 54], [W - 54, H - 54]];
  ctx.fillStyle = t.color || '#0F766E';
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. Header chủ đề & số La Mã
  ctx.textAlign = 'center';
  ctx.fillStyle = t.color || '#0F766E';
  ctx.font = '600 22px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(`0${t.num || 1} · ${(t.name || 'THÔNG ĐIỆP SỐNG').toUpperCase()}`, W / 2, 148);

  const cardIdx = (Number(message?.id || 1) % 100) || 1;
  ctx.fillStyle = '#8A5607';
  ctx.font = '600 20px "Playfair Display", Georgia, serif';
  ctx.fillText(`— LÁ THƯ ${toRomanNumeral(cardIdx)} —`, W / 2, 188);

  // 4. Vòng ấn chương la bàn trung tâm
  ctx.save();
  ctx.translate(W / 2, 310);
  ctx.strokeStyle = (t.color || '#0F766E') + '55';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 68, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = t.color || '#0F766E';
  ctx.font = '48px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦', 0, 2);
  ctx.restore();

  // 5. Tiêu đề Thông Điệp
  ctx.fillStyle = '#231812';
  ctx.font = '700 54px "Playfair Display", "Times New Roman", serif';
  const afterTitleY = wrapCanvasParagraph(ctx, message?.name || 'Thông Điệp Bình An', W / 2, 475, 820, 68);

  // Đường kẻ ngăn cách vàng mảnh
  ctx.strokeStyle = 'rgba(180, 134, 48, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 110, afterTitleY + 40);
  ctx.lineTo(W / 2 + 110, afterTitleY + 40);
  ctx.stroke();

  // 6. Lời trích dẫn chính
  ctx.fillStyle = '#3A2A21';
  ctx.font = 'italic 36px "Playfair Display", "Times New Roman", serif';
  const afterQuoteY = wrapCanvasParagraph(ctx, `“${message?.desc || ''}”`, W / 2, afterTitleY + 115, 820, 56);

  // 7. Hộp Hành Động Gợi Ý Hôm Nay
  if (message?.action) {
    const boxY = Math.max(afterQuoteY + 85, 960);
    const boxX = 128;
    const boxW = W - 256;
    const boxH = 235;

    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.strokeStyle = (t.color || '#0F766E') + '40';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(boxX, boxY, boxW, boxH, 22);
    } else {
      ctx.rect(boxX, boxY, boxW, boxH);
    }
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = t.color || '#0F766E';
    ctx.font = '700 21px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText('✦ HÀNH ĐỘNG GỢI Ý HÔM NAY', W / 2, boxY + 52);

    ctx.fillStyle = '#2D1E16';
    ctx.font = '500 27px "Be Vietnam Pro", "Segoe UI", sans-serif';
    wrapCanvasParagraph(ctx, message.action, W / 2, boxY + 104, boxW - 96, 42);
    ctx.restore();
  }

  // 8. Chữ ký chân trang TS. Sunny Đặng Phương
  ctx.fillStyle = '#8A5607';
  ctx.font = '700 23px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('TS. SUNNY ĐẶNG PHƯƠNG', W / 2, H - 150);

  ctx.fillStyle = '#6E5446';
  ctx.font = '500 19px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('VIỆN TÂM LÝ SUNNYCARE · VÒNG QUAY THÔNG ĐIỆP SỐNG', W / 2, H - 115);

  return canvas.toDataURL('image/png');
}

/**
 * Trả về đường dẫn tranh WebP theo từng thư mục chủ đề (images/topics/<topic-id>/cards/XX.webp)
 */
async function getShareableCardImageUrl(message, topic) {
  const t = topic || (typeof getCurrentTopic === 'function' ? getCurrentTopic() : null);
  if (message && typeof getTopicCardUrl === 'function') {
    return getTopicCardUrl(message, t);
  }
  if (t && message) {
    return `images/topics/${t.id}/cards/${String(message.id).padStart(2, '0')}.webp`;
  }
  return generateEditorialCardDataUrl(message, t);
}

/**
 * Kết xuất ảnh Story 9:16 (1080x1920) chuẩn Instagram / Facebook / Zalo cho cả 7 chủ đề
 */
async function generateStoryCard({ message, topic, userName = 'Bạn', dateStr, note = '' }) {
  if (!message) throw new Error('Chưa có thông điệp để tạo Story.');
  if (document.fonts?.ready) await document.fonts.ready;
  userName = String(userName || 'Bạn').trim().slice(0, 60);
  const t = topic || (typeof getCurrentTopic === 'function' ? getCurrentTopic() : null) || {
    name: 'Trí Tâm Khai Sáng',
    color: '#0F766E',
    hasCustomImages: true
  };

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  // 1. Nền đêm sang trọng pha sắc thái chủ đề
  const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1920);
  bgGrad.addColorStop(0, '#0E121B');
  bgGrad.addColorStop(0.45, '#161D2B');
  bgGrad.addColorStop(1, '#0F131D');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1080, 1920);

  const aura = ctx.createRadialGradient(540, 820, 40, 540, 820, 680);
  aura.addColorStop(0, (t.color || '#0F766E') + '44');
  aura.addColorStop(0.55, 'rgba(218, 165, 68, 0.14)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 1080, 1920);

  // 2. Khung viền đôi hoàng kim
  ctx.strokeStyle = '#E5B85C';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(56, 56, 968, 1808);
  ctx.strokeStyle = 'rgba(229, 184, 92, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(72, 72, 936, 1776);

  // 3. Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E5B85C';
  ctx.font = '700 34px "Playfair Display", "Times New Roman", serif';
  ctx.fillText('VÒNG QUAY THÔNG ĐIỆP SỐNG', 540, 152);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.76)';
  ctx.font = '600 21px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText((t.name || 'TRÍ TÂM KHAI SÁNG').toUpperCase(), 540, 196);

  const displayDate = dateStr || new Date().toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  ctx.fillStyle = '#F5CE62';
  ctx.font = '500 22px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(`✦ ${displayDate} ✦`, 540, 248);

  // 4. Vẽ Tranh Thẻ Bài theo thư mục chủ đề (images/topics/<topic-id>/cards/XX.webp)
  const cardSrc = await getShareableCardImageUrl(message, t);

  await new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.save();
      const targetH = 1040;
      const ratio = img.naturalWidth && img.naturalHeight ? (img.naturalWidth / img.naturalHeight) : (1080 / 1520);
      const imgH = targetH;
      const imgW = Math.min(760, Math.round(imgH * ratio));
      const imgX = Math.round((1080 - imgW) / 2);
      const imgY = 295;

      ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
      ctx.shadowBlur = 36;
      ctx.shadowOffsetY = 16;

      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(imgX, imgY, imgW, imgH, 24);
      } else {
        ctx.rect(imgX, imgY, imgW, imgH);
      }
      ctx.clip();
      ctx.drawImage(img, imgX, imgY, imgW, imgH);
      ctx.restore();
      resolve();
    };
    img.onerror = () => reject(new Error('Chưa tải được tranh thông điệp. Vui lòng thử lại.'));
    img.src = cardSrc;
  });

  // 5. Tên Thông Điệp & Lời nhắn dưới thẻ
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 44px "Playfair Display", "Times New Roman", serif';
  ctx.fillText(message.name, 540, 1415, 840);

  ctx.fillStyle = 'rgba(247, 243, 238, 0.9)';
  ctx.font = '400 28px "Be Vietnam Pro", "Segoe UI", sans-serif';
  const endDescY = wrapCanvasParagraph(ctx, `“${message.desc}”`, 540, 1478, 840, 44);

  if (note && note.trim()) {
    ctx.fillStyle = '#F5CE62';
    ctx.font = 'italic 24px "Be Vietnam Pro", "Segoe UI", sans-serif';
    wrapCanvasParagraph(ctx, `Suy ngẫm của ${userName}: “${note.trim().slice(0, 120)}”`, 540, endDescY + 58, 820, 36);
  } else if (message.action) {
    ctx.fillStyle = '#F5CE62';
    ctx.font = '600 22px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText('✦ HÀNH ĐỘNG GỢI Ý HÔM NAY ✦', 540, endDescY + 56);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
    ctx.font = '400 24px "Be Vietnam Pro", "Segoe UI", sans-serif';
    wrapCanvasParagraph(ctx, message.action, 540, endDescY + 96, 820, 36);
  }

  // 6. Footer
  ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
  ctx.font = '500 20px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(`Thông điệp gửi đến ${userName} · TS. Sunny Đặng Phương · Viện Tâm Lý SunnyCare`, 540, 1824, 880);

  return canvas.toDataURL('image/png');
}
