// ====== NOCTURNE SAVE SYSTEM ======
// ระบบเซฟ 1 ช่องเดียว

class SaveSystem {
  constructor() {
    this.SAVE_KEY = 'nocturne_save_data';
    this.GAME_SAVE_KEY = 'nocturne_game_save';
  }

  // บันทึกข้อมูล
  save(data) {
    const saveData = {
      timestamp: new Date().toISOString(),
      ...data
    };
    localStorage.setItem(this.SAVE_KEY, JSON.stringify(saveData));
    console.log('💾 Game saved:', saveData);
    return saveData;
  }

  // โหลดข้อมูล
  load() {
    const data = localStorage.getItem(this.SAVE_KEY);
    const parsed = data ? JSON.parse(data) : null;
    console.log('📂 Loading save:', parsed);
    return parsed;
  }

  // ลบข้อมูล
  delete() {
    console.log('🗑️ Deleting save data...');
    localStorage.removeItem(this.SAVE_KEY);
    localStorage.removeItem(this.GAME_SAVE_KEY);
    localStorage.removeItem('nocturne_inventory');
    console.log('✅ Save deleted');
  }

  // ตรวจสอบว่ามีข้อมูลหรือไม่
  hasData() {
    const data = this.load();
    return data !== null && data.characterCreated === true;
  }

  // แปลงวันที่เป็นรูปแบบไทย
  formatThaiDate(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear() + 543;
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  }

  // สร้างข้อความแสดงข้อมูล
  getDisplayText() {
    const data = this.load();
    
    if (!data || !data.characterCreated) {
      return 'ไม่มีข้อมูล';
    }

    const name = data.characterName || 'ไม่ระบุชื่อ';
    const level = data.level || 1;
    const date = this.formatThaiDate(data.timestamp);
    
    return `${name} | Lv.${level} | ${date}`;
  }

  // สร้างข้อมูลเริ่มต้น
  createNew(skipIntro = false) {
    return {
      hp: 100,
      gold: 60,
      level: 1,
      scene: 'intro',
      introPlayed: skipIntro,
      characterCreated: false,
      characterName: '',
      gender: '',
      timestamp: new Date().toISOString()
    };
  }

  // Debug
  debug() {
    console.log('=== 🎮 SAVE SYSTEM DEBUG ===');
    console.log('Save Data:', this.load());
    console.log('Game Save:', localStorage.getItem(this.GAME_SAVE_KEY));
    console.log('=========================');
  }
}

// สร้าง instance
const saveSystem = new SaveSystem();
window.saveSystem = saveSystem;

// Export
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SaveSystem;
}