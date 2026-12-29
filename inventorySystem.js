// ====== INVENTORY SYSTEM ======

// ข้อมูลไอเท็มทั้งหมด
const ITEM_DATABASE = {
    // Common Items (20 ชนิด)
    'stick': {
        id: 'stick',
        name: 'กิ่งไม้',
        description: 'กิ่งไม้ธรรมดา สามารถนำไปขายได้',
        sellPrice: 3,
        icon: 'assets/image/items/stick.png',
        rarity: 'common'
    },
    'stone': {
        id: 'stone',
        name: 'ก้อนหิน',
        description: 'ก้อนหินที่พบได้ทั่วไป',
        sellPrice: 2,
        icon: 'assets/image/items/stone.png',
        rarity: 'common'
    },
    'rotten_bandage': {
        id: 'rotten_bandage',
        name: 'ผ้าพันแผลเน่า',
        description: 'ผ้าพันแผลที่เสื่อมสภาพแล้ว',
        sellPrice: 1,
        icon: 'assets/image/items/bandage.png',
        rarity: 'common'
    },
    'copper': {
        id: 'copper',
        name: 'ทองแดง',
        description: 'แร่ทองแดงที่สามารถขายได้',
        sellPrice: 5,
        icon: 'assets/image/items/copper.png',
        rarity: 'common'
    },
    'bread': {
        id: 'bread',
        name: 'ขนมปัง',
        description: 'ขนมปังสด กินแล้วฟื้น HP',
        sellPrice: 4,
        icon: 'assets/image/items/bread.png',
        rarity: 'common'
    },
    'old_cloth': {
        id: 'old_cloth',
        name: 'ผ้าขาดรุ่งริ่ง',
        description: 'ผ้าที่ขาดและเก่ามาก',
        sellPrice: 1,
        icon: 'assets/image/items/cloth.png',
        rarity: 'common'
    },
    'rusty_nail': {
        id: 'rusty_nail',
        name: 'ตะปูขึ้นสนิม',
        description: 'ตะปูเหล็กที่ขึ้นสนิม',
        sellPrice: 1,
        icon: 'assets/image/items/nail.png',
        rarity: 'common'
    },
    'bone_fragment': {
        id: 'bone_fragment',
        name: 'เศษกระดูก',
        description: 'เศษกระดูกจากสัตว์ประหลาด',
        sellPrice: 3,
        icon: 'assets/image/items/bone.png',
        rarity: 'common'
    },
    'slime_goo': {
        id: 'slime_goo',
        name: 'เมือกสไลม์',
        description: 'เมือกเหนียวจากสไลม์',
        sellPrice: 2,
        icon: 'assets/image/items/slime.png',
        rarity: 'common'
    },
    'torn_page': {
        id: 'torn_page',
        name: 'หน้ากระดาษขาด',
        description: 'หน้ากระดาษเก่าที่ขาดแล้ว',
        sellPrice: 1,
        icon: 'assets/image/items/page.png',
        rarity: 'common'
    },
    'broken_glass': {
        id: 'broken_glass',
        name: 'เศษแก้ว',
        description: 'เศษแก้วที่แตกแล้ว',
        sellPrice: 1,
        icon: 'assets/image/items/glass.png',
        rarity: 'common'
    },
    'old_rope': {
        id: 'old_rope',
        name: 'เชือกเก่า',
        description: 'เชือกที่ใช้งานมานาน',
        sellPrice: 2,
        icon: 'assets/image/items/rope.png',
        rarity: 'common'
    },
    'feather': {
        id: 'feather',
        name: 'ขนนก',
        description: 'ขนนกสีดำ',
        sellPrice: 2,
        icon: 'assets/image/items/feather.png',
        rarity: 'common'
    },
    'wood_chip': {
        id: 'wood_chip',
        name: 'ชิ้นไม้',
        description: 'ชิ้นไม้เล็กๆ',
        sellPrice: 1,
        icon: 'assets/image/items/woodchip.png',
        rarity: 'common'
    },
    'dirt_clump': {
        id: 'dirt_clump',
        name: 'ก้อนดิน',
        description: 'ก้อนดินธรรมดา',
        sellPrice: 1,
        icon: 'assets/image/items/dirt.png',
        rarity: 'common'
    },
    'iron_scrap': {
        id: 'iron_scrap',
        name: 'เศษเหล็ก',
        description: 'เศษเหล็กที่ขึ้นสนิม',
        sellPrice: 4,
        icon: 'assets/image/items/ironscrap.png',
        rarity: 'common'
    },
    'moth_wing': {
        id: 'moth_wing',
        name: 'ปีกแมลงเม่า',
        description: 'ปีกแมลงเม่าที่มีฝุ่น',
        sellPrice: 2,
        icon: 'assets/image/items/mothwing.png',
        rarity: 'common'
    },
    'spider_web': {
        id: 'spider_web',
        name: 'ใยแมงมุม',
        description: 'ใยแมงมุมที่เหนียว',
        sellPrice: 2,
        icon: 'assets/image/items/web.png',
        rarity: 'common'
    },
    'pebble': {
        id: 'pebble',
        name: 'กรวดเล็ก',
        description: 'กรวดเล็กๆ ไร้ค่า',
        sellPrice: 1,
        icon: 'assets/image/items/pebble.png',
        rarity: 'common'
    },
    'ash': {
        id: 'ash',
        name: 'เถ้าถ่าน',
        description: 'เถ้าถ่านจากกองไฟ',
        sellPrice: 1,
        icon: 'assets/image/items/ash.png',
        rarity: 'common'
    },
    
    // Uncommon/Rare/Epic/Legendary Items
    'bell_fragment': {
        id: 'bell_fragment',
        name: 'เศษระฆัง',
        description: 'เศษระฆังที่มีมูลค่า',
        sellPrice: 15,
        icon: 'assets/image/items/bell.png',
        rarity: 'uncommon'
    },
    'boots': {
        id: 'boots',
        name: 'รองเท้าบูท',
        description: 'รองเท้าบูทเก่าๆ แต่ยังใช้ได้',
        sellPrice: 20,
        icon: 'assets/image/items/boots.png',
        rarity: 'uncommon'
    },
    'sword_shard': {
        id: 'sword_shard',
        name: 'เศษดาบ',
        description: 'เศษดาบที่หักแล้ว มีพลังเวทย์ตกค้าง',
        sellPrice: 25,
        icon: 'assets/image/items/sword.png',
        rarity: 'rare'
    },
    'magic_crystal': {
        id: 'magic_crystal',
        name: 'คริสตัลเวทย์',
        description: 'คริสตัลที่เต็มไปด้วยพลังเวทย์',
        sellPrice: 30,
        icon: 'assets/image/items/crystal.png',
        rarity: 'rare'
    },
    'ancient_coin': {
        id: 'ancient_coin',
        name: 'เหรียญโบราณ',
        description: 'เหรียญเก่าแก่จากอารยธรรมโบราณ',
        sellPrice: 35,
        icon: 'assets/image/items/ancientcoin.png',
        rarity: 'epic'
    },
    'dragon_scale': {
        id: 'dragon_scale',
        name: 'เกล็ดมังกร',
        description: 'เกล็ดมังกรที่หายากมาก',
        sellPrice: 50,
        icon: 'assets/image/items/dragonscale.png',
        rarity: 'epic'
    },
    'holy_relic': {
        id: 'holy_relic',
        name: 'วัตถุศักดิ์สิทธิ์',
        description: 'วัตถุโบราณที่มีพลังศักดิ์สิทธิ์',
        sellPrice: 100,
        icon: 'assets/image/items/holyrelic.png',
        rarity: 'legendary'
    },
    
    'coin': {
        id: 'coin',
        name: 'เหรียญทอง',
        description: 'เหรียญทองคำ',
        sellPrice: 1,
        icon: 'assets/image/items/coin.png',
        rarity: 'currency'
    }
};

// ตารางโอกาสดรอปไอเท็ม
const ITEM_DROP_TABLE = [
    // Common items (รวม weight = 70)
    { itemId: 'stick', weight: 8 },
    { itemId: 'stone', weight: 8 },
    { itemId: 'rotten_bandage', weight: 6 },
    { itemId: 'copper', weight: 5 },
    { itemId: 'bread', weight: 4 },
    { itemId: 'old_cloth', weight: 5 },
    { itemId: 'rusty_nail', weight: 4 },
    { itemId: 'bone_fragment', weight: 5 },
    { itemId: 'slime_goo', weight: 6 },
    { itemId: 'torn_page', weight: 3 },
    { itemId: 'broken_glass', weight: 2 },
    { itemId: 'old_rope', weight: 3 },
    { itemId: 'feather', weight: 3 },
    { itemId: 'wood_chip', weight: 4 },
    { itemId: 'dirt_clump', weight: 2 },
    { itemId: 'iron_scrap', weight: 2 },
    { itemId: 'moth_wing', weight: 1 },
    { itemId: 'spider_web', weight: 1 },
    { itemId: 'pebble', weight: 2 },
    { itemId: 'ash', weight: 2 },
    
    // Uncommon items (รวม weight = 20)
    { itemId: 'bell_fragment', weight: 10 },
    { itemId: 'boots', weight: 10 },
    
    // Rare items (รวม weight = 8)
    { itemId: 'sword_shard', weight: 4 },
    { itemId: 'magic_crystal', weight: 4 },
    
    // Epic items (รวม weight = 2)
    { itemId: 'ancient_coin', weight: 1 },
    { itemId: 'dragon_scale', weight: 1 },
    
    // Legendary items (รวม weight = 0.5)
    { itemId: 'holy_relic', weight: 0.5 }
];

class InventorySystem {
    constructor() {
        this.maxSlots = 50;
        this.items = {}; // { itemId: quantity }
        this.setupUI();
        this.setupEventListeners();
    }

    setupUI() {
        const grid = document.getElementById('inventoryGrid');
        if (!grid) return;
        
        // สร้าง 50 ช่อง
        for (let i = 0; i < this.maxSlots; i++) {
            const slot = document.createElement('div');
            slot.className = 'inventory-slot';
            slot.dataset.slotIndex = i;
            grid.appendChild(slot);
        }
    }

    setupEventListeners() {
        const grid = document.getElementById('inventoryGrid');
        const tooltip = document.getElementById('itemTooltip');
        
        if (!grid || !tooltip) return;

        grid.addEventListener('mouseover', (e) => {
            const slot = e.target.closest('.inventory-slot');
            if (!slot || !slot.dataset.itemId) return;

            const itemId = slot.dataset.itemId;
            const itemData = ITEM_DATABASE[itemId];
            const quantity = this.items[itemId] || 0;

            tooltip.innerHTML = `
                <h3>${itemData.name}</h3>
                <p>${itemData.description}</p>
                <p style="color: #FFD700;">ขายได้: ${itemData.sellPrice} ทอง</p>
                <p style="color: #aaa;">จำนวน: ${quantity}</p>
            `;

            tooltip.style.display = 'block';
        });

        grid.addEventListener('mousemove', (e) => {
            if (tooltip.style.display === 'block') {
                tooltip.style.left = (e.clientX + 15) + 'px';
                tooltip.style.top = (e.clientY + 15) + 'px';
            }
        });

        grid.addEventListener('mouseout', (e) => {
            const slot = e.target.closest('.inventory-slot');
            if (!slot) {
                tooltip.style.display = 'none';
            }
        });
    }

    addItem(itemId, quantity = 1) {
        if (!ITEM_DATABASE[itemId]) {
            console.error('ไอเท็มไม่มีในฐานข้อมูล:', itemId);
            return false;
        }

        // เช็คว่าเต็มหรือยัง
        const totalItems = Object.keys(this.items).length;
        if (totalItems >= this.maxSlots && !this.items[itemId]) {
            console.log('กระเป๋าเต็ม!');
            return false;
        }

        // เพิ่มไอเท็ม
        this.items[itemId] = (this.items[itemId] || 0) + quantity;
        this.render();
        this.save(); // บันทึกทันทีเมื่อเพิ่มไอเท็ม
        return true;
    }

    removeItem(itemId, quantity = 1) {
        if (!this.items[itemId]) return false;

        this.items[itemId] -= quantity;
        if (this.items[itemId] <= 0) {
            delete this.items[itemId];
        }

        this.render();
        this.save(); // บันทึกทันทีเมื่อลบไอเท็ม
        return true;
    }

    hasItem(itemId, quantity = 1) {
        return (this.items[itemId] || 0) >= quantity;
    }

    getItemCount(itemId) {
        return this.items[itemId] || 0;
    }

    getTotalItemTypes() {
        return Object.keys(this.items).length;
    }

    render() {
        const slots = document.querySelectorAll('.inventory-slot');
        if (!slots.length) return;
        
        const itemEntries = Object.entries(this.items);

        // ล้างช่องทั้งหมด
        slots.forEach(slot => {
            slot.innerHTML = '';
            delete slot.dataset.itemId;
        });

        // วางไอเท็ม
        itemEntries.forEach(([itemId, quantity], index) => {
            if (index >= this.maxSlots) return;

            const slot = slots[index];
            const itemData = ITEM_DATABASE[itemId];
            if (!itemData) return;

            slot.dataset.itemId = itemId;

            const img = document.createElement('img');
            img.src = itemData.icon;
            img.alt = itemData.name;

            const quantityLabel = document.createElement('div');
            quantityLabel.className = 'item-quantity';
            quantityLabel.textContent = quantity;

            slot.appendChild(img);
            if (quantity > 1) {
                slot.appendChild(quantityLabel);
            }
        });

        // อัปเดตตัวนับ
        const counter = document.getElementById('invItemCount');
        if (counter) {
            counter.textContent = this.getTotalItemTypes();
        }
    }

    // บันทึกลง localStorage (แบบใหม่)
    save() {
        localStorage.setItem('nocturne_inventory', JSON.stringify(this.items));
        console.log('💾 บันทึก inventory:', this.items);
    }

    // โหลดจาก localStorage (แบบใหม่)
    load() {
        const data = localStorage.getItem('nocturne_inventory');
        if (data) {
            this.items = JSON.parse(data);
            this.render();
            console.log('📂 โหลด inventory:', this.items);
        }
    }

    clear() {
        this.items = {};
        this.render();
        this.save();
    }
}

// ฟังก์ชันสุ่มไอเท็มดรอป
function rollItemDrop() {
    const totalWeight = ITEM_DROP_TABLE.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;

    for (let entry of ITEM_DROP_TABLE) {
        random -= entry.weight;
        if (random <= 0) {
            return entry.itemId;
        }
    }

    return 'stick'; // fallback
}

// สร้าง instance
const inventorySystem = new InventorySystem();

// Export ให้ global
window.ITEM_DATABASE = ITEM_DATABASE;
window.ITEM_DROP_TABLE = ITEM_DROP_TABLE;
window.inventorySystem = inventorySystem;
window.rollItemDrop = rollItemDrop;