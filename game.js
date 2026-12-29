const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const shopModal = document.getElementById('shopModal');
const closeShopBtn = document.getElementById('closeShop');
const shopTitle = document.getElementById('shopTitle');
const shopContent = document.getElementById('shopContent');
const distanceCounter = document.getElementById('distanceCounter');

// ===== สถานะตัวละคร =====
const playerStats = {
    name: 'Kard',
    currentHP: 50,
    maxHP: 50,
    currentMP: 10,
    maxMP: 10,
    coins: 0
};

// ===== รูปโปรไฟล์ตาม HP =====
const profileImages = {
    100: 'assets/image/profile/happy.png',
    75: 'assets/image/profile/normal.png',
    50: 'assets/image/profile/tired.png',
    25: 'assets/image/profile/hurt.png',
    10: 'assets/image/profile/critical.png',
    0: 'assets/image/profile/dead.png'
};

// ===== อัปเดต UI สถานะ =====
function updateStatusUI() {
    const hpPercent = (playerStats.currentHP / playerStats.maxHP) * 100;
    document.getElementById('currentHP').textContent = playerStats.currentHP;
    document.getElementById('maxHP').textContent = playerStats.maxHP;
    document.getElementById('hpBar').style.width = hpPercent + '%';

    const mpPercent = (playerStats.currentMP / playerStats.maxMP) * 100;
    document.getElementById('currentMP').textContent = playerStats.currentMP;
    document.getElementById('maxMP').textContent = playerStats.maxMP;
    document.getElementById('mpBar').style.width = mpPercent + '%';

    let profileSrc = '';
    if (hpPercent === 0) {
        profileSrc = profileImages[0];
    } else if (hpPercent <= 10) {
        profileSrc = profileImages[10];
    } else if (hpPercent <= 25) {
        profileSrc = profileImages[25];
    } else if (hpPercent <= 50) {
        profileSrc = profileImages[50];
    } else if (hpPercent <= 75) {
        profileSrc = profileImages[75];
    } else {
        profileSrc = profileImages[100];
    }

    const profileImg = document.getElementById('profileImage');
    if (profileImg && profileImg.src !== profileSrc) {
        profileImg.src = profileSrc;
    }

    if (window.updateCoinDisplay) {
        window.updateCoinDisplay(playerStats.coins);
    }
}

// ===== ระบบเสียง =====
const sounds = {
    walk: new Audio('assets/sound/walk.mp3'),
    dash: new Audio('assets/sound/dash.mp3'),
    jump: new Audio('assets/sound/jump.mp3'),
    doubleJump: new Audio('assets/sound/dbj.mp3'),
    shoot: new Audio('assets/sound/shoot.mp3'),
    hit: new Audio('assets/sound/hit.mp3'),
    dead: new Audio('assets/sound/ded.mp3'),
    coinPick: new Audio('assets/sound/coinpick.mp3')
};

sounds.walk.loop = true;

function playWalkSound() {
    if (sounds.walk.paused && player.isMoving && !player.isJumping && !player.isDashing) {
        sounds.walk.volume = 0.3;
        sounds.walk.play().catch(e => console.log('Audio play failed:', e));
    }
}

function stopWalkSound() {
    if (!sounds.walk.paused) {
        sounds.walk.pause();
        sounds.walk.currentTime = 0;
    }
}

function playJumpSound() {
    sounds.jump.currentTime = 0;
    sounds.jump.volume = 0.5;
    sounds.jump.play().catch(e => console.log('Audio play failed:', e));
}

function playDoubleJumpSound() {
    sounds.doubleJump.currentTime = 0;
    sounds.doubleJump.volume = 0.5;
    sounds.doubleJump.play().catch(e => console.log('Audio play failed:', e));
}

function playDashSound() {
    sounds.dash.currentTime = 0;
    sounds.dash.volume = 0.6;
    sounds.dash.play().catch(e => console.log('Audio play failed:', e));
}

function playShootSound() {
    sounds.shoot.currentTime = 0;
    sounds.shoot.volume = 0.4;
    sounds.shoot.play().catch(e => console.log('Audio play failed:', e));
}

function playHitSound() {
    sounds.hit.currentTime = 0;
    sounds.hit.volume = 0.5;
    sounds.hit.play().catch(e => console.log('Audio play failed:', e));
}

function playDeadSound() {
    sounds.dead.currentTime = 0;
    sounds.dead.volume = 0.6;
    sounds.dead.play().catch(e => console.log('Audio play failed:', e));
}

function playCoinPickSound() {
    sounds.coinPick.currentTime = 0;
    sounds.coinPick.volume = 0.5;
    sounds.coinPick.play().catch(e => console.log('Audio play failed:', e));
}

// ===== ตั้งค่าขนาด canvas =====
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// ===== รูปภาพ PNG =====
const images = {
    playerIdle: null,
    playerWalk: null,
    playerJump: null,
    ground: null,
    // แยกภาพบ้านแต่ละหลัง
    shop1: null,  // ร้านอาหาร
    shop2: null,  // ร้านเสื้อผ้า
    shop3: null,  // ร้านหนังสือ
    shop4: null,  // ร้านกาแฟ
    background: null,
    energyBall: null,
    campfire: null,
    cart: null,
    tree: null,
    rock: null,
    monster: null,
    coin: null,
    // ไอเท็มดรอปแยกตามความหายาก
    itemCommon: null,    // สีเทา/ขาว
    itemUncommon: null,  // สีเขียว
    itemRare: null,      // สีน้ำเงิน
    itemEpic: null,      // สีม่วง
    itemLegendary: null, // สีทอง
    // NPC
    npc1: null
};

// ===== ตัวละคร =====
const player = {
    x: 400,
    y: 0,
    size: 80,
    hitboxWidth: 120,
    hitboxHeight: 120,
    direction: 0,
    speed: 5.6,
    dashSpeed: 28,
    dashDuration: 10,
    dashCooldown: 0,
    dashTimer: 0,
    isDashing: false,
    velocityY: 0,
    gravity: 0.8,
    jumpPower: -15,
    isJumping: false,
    canDoubleJump: true,
    isMoving: false
};

// ===== กล้อง =====
const camera = {
    x: 0,
    minX: 0
};

// ===== พื้นดิน =====
const ground = {
    y: 0,
    height: 50,
    offset: 150
};

// ===== กำแพงซ้าย =====
const leftWall = {
    x: 0,
    width: 10,
    color: '#666'
};

// ===== ระยะทาง =====
const distanceTracker = {
    startX: 1800,
    distance: 0,
    isTracking: false,
    scale: 50
};

// ===== ร้านค้า + NPC =====
const shops = [
    { 
        x: 300,
        width: 200, 
        height: 250, 
        name: "ร้านอาหาร",
        type: 'shop',
        shopType: 'food',
        imageKey: 'shop1'
    },
    { 
        x: 600, 
        width: 200, 
        height: 250, 
        name: "บอร์ดเควส",
        type: 'questboard',
        imageKey: 'shop2'
    },
    { 
        x: 1000, 
        width: 200, 
        height: 250, 
        name: "ร้านหนังสือ",
        type: 'shop',
        shopType: 'books',
        imageKey: 'shop3'
    },
    { 
        x: 1400, 
        width: 200, 
        height: 250, 
        name: "ร้านกาแฟ",
        type: 'savepoint',
        imageKey: 'shop4'
    }
];

// ===== ระบบ NPC =====
const npcs = [
    {
        x: 1700,
        y: 0,
        width: 60,
        height: 100,
        name: "นักเดินทาง",
        image: 'npc1',
        dialogues: [
            "ยินดีต้อนรับสู่ Nocturne",
            "โลกแห่งนี้... ไม่มีท้องฟ้า",
            "ระวังตัวให้ดีนะ ข้างหน้ามีอันตราย",
            "ขอให้โชคดี!"
        ]
    }
];

let nearNPC = null;

// ===== ระบบเซฟเกม (แก้ไขใหม่ทั้งหมด) =====
function saveGame() {
    const saveData = {
        playerStats: {
            currentHP: playerStats.currentHP,
            maxHP: playerStats.maxHP,
            currentMP: playerStats.currentMP,
            maxMP: playerStats.maxMP,
            coins: playerStats.coins
        },
        playerPosition: {
            cameraX: camera.x,
            playerY: player.y
        },
        inventory: window.inventorySystem ? inventorySystem.items : {},
        timestamp: new Date().toISOString()
    };
    
    // บันทึกลง localStorage
    localStorage.setItem('nocturne_game_save', JSON.stringify(saveData));
    
    // บันทึก inventory แยก
    if (window.inventorySystem) {
        localStorage.setItem('nocturne_inventory', JSON.stringify(inventorySystem.items));
    }
    
    console.log('💾 บันทึกเกมสำเร็จ!', saveData);
    
    return saveData;
}

function loadGame() {
    try {
        const savedData = localStorage.getItem('nocturne_game_save');
        if (savedData) {
            const data = JSON.parse(savedData);
            
            // โหลดสถานะผู้เล่น
            if (data.playerStats) {
                playerStats.currentHP = data.playerStats.currentHP;
                playerStats.maxHP = data.playerStats.maxHP;
                playerStats.currentMP = data.playerStats.currentMP;
                playerStats.maxMP = data.playerStats.maxMP;
                playerStats.coins = data.playerStats.coins;
            }
            
            // โหลดตำแหน่ง
            if (data.playerPosition) {
                camera.x = data.playerPosition.cameraX;
                player.y = data.playerPosition.playerY;
            }
            
            console.log('✅ โหลดเกมสำเร็จ!', data);
        }
        
        // โหลด inventory แยก
        if (window.inventorySystem) {
            const invData = localStorage.getItem('nocturne_inventory');
            if (invData) {
                inventorySystem.items = JSON.parse(invData);
                inventorySystem.render();
            }
        }
    } catch(e) {
        console.log('ข้อผิดพลาดในการโหลด:', e);
    }
    
    updateStatusUI();
    return true;
}

// ===== ของประกอบฉาก =====
// ===== ระบบของตกแต่ง =====



// สร้างมอนสเตอร์ทั้งหมดตอนเริ่มเกม

// ===== ระบบยิงพลังงาน =====
const energyBalls = [];
let shootCooldown = 0;
let shotsFired = 0;
let baseDamage = 1; // ดาเมจพื้นฐาน

let mpRegenTimer = 0;
const mpRegenInterval = 120;

let hpRegenTimer = 0;
const hpRegenInterval = 180;

// ฟังก์ชันโหลดอัพเกรดจากร้าน
function loadShopUpgrades() {
    const shopData = localStorage.getItem('nocturne_shop_data');
    if (shopData) {
        const data = JSON.parse(shopData);
        baseDamage = 1 + (data.damageLevel || 0) * 2;
    }
}

// เรียกใช้เมื่อเริ่มเกม
window.addEventListener('load', () => {
    loadShopUpgrades();
});

// ===== มอนสเตอร์ (ระบบใหม่) =====
const monsters = [];

// ประเภทมอนสเตอร์ทั้ง 3 แบบ
const MONSTER_TYPES = {
    NORMAL: {
        name: 'Normal',
        size: 40,
        hp: 5,
        speed: 2,
        damage: 5,
        jumpSpeed: 0,
        color: '#ff0000'
    },
    JUMPER: {
        name: 'Jumper',
        size: 35,
        hp: 3,
        speed: 1.5,
        damage: 3,
        jumpSpeed: -12,
        jumpInterval: 90,
        color: '#ff6600'
    },
    TANK: {
        name: 'Tank',
        size: 60,
        hp: 15,
        speed: 1,
        damage: 10,
        jumpSpeed: 0,
        color: '#990000'
    }
};

function spawnMonster(baseX) {
    const spacing = 250; // ระยะห่าง
    const count = Math.floor(Math.random() * 2) + 1;
    
    for (let i = 0; i < count; i++) {
        // สุ่มประเภท
        const rand = Math.random();
        let type;
        if (rand < 0.6) {
            type = MONSTER_TYPES.NORMAL;
        } else if (rand < 0.85) {
            type = MONSTER_TYPES.JUMPER;
        } else {
            type = MONSTER_TYPES.TANK;
        }
        
        monsters.push({
            x: baseX + (i * spacing),
            y: 0,
            size: type.size,
            hp: type.hp,
            maxHp: type.hp,
            speed: type.speed,
            direction: -1,
            attackRange: 100,
            isAttacking: false,
            attackCooldown: 0,
            damage: type.damage,
            shakeTimer: 0,
            shakeOffsetX: 0,
            shakeOffsetY: 0,
            type: type,
            velocityY: 0,
            isJumping: false,
            jumpTimer: 0,
            jumpCooldown: type.jumpInterval || 0
        });
    }
}

// มอนสเตอร์จะถูกสร้างโดยระบบ Chunk Generation แทน
initialMonsterCount = 0;
console.log('🎮 ระบบ Chunk Generation พร้อมแล้ว');

// ฟังก์ชัน respawn
function respawnMonsters() {
    monsters.length = 0;
    
    for (let x = 2500; x < 10000; x += Math.random() * 400 + 800) {
        spawnMonster(x);
    }
    initialMonsterCount = monsters.length;
    console.log('🔄 Respawn มอนสเตอร์:', monsters.length, 'ตัว');
}

// ===== ระบบ Chunk Generation (แก้ไขใหม่) =====





// ===== ระบบเหรียญ =====
const coins = [];
const floatingTexts = [];

function dropCoin(x, y) {
    if (Math.random() > 0.47) return;
    
    const weights = [];
    for (let i = 3; i <= 47; i++) {
        weights.push({ amount: i, weight: Math.pow(0.9, i - 3) });
    }
    
    const totalWeight = weights.reduce((sum, w) => sum + w.weight, 0);
    let random = Math.random() * totalWeight;
    let amount = 3;
    
    for (let w of weights) {
        random -= w.weight;
        if (random <= 0) {
            amount = w.amount;
            break;
        }
    }
    
    coins.push({
        x: x,
        y: y - 20,
        amount: amount,
        velocityY: -5,
        gravity: 0.3,
        magnetRange: 150,
        collected: false,
        bounceCount: 0
    });
}

// ===== ระบบดรอปไอเท็ม (ระบบใหม่) =====
if (!window.droppedItems) window.droppedItems = [];

// ===== ฟังก์ชันเลือกภาพตามความหายาก =====
function getItemDropImage(rarity) {
    const rarityImages = {
        'common': images.itemCommon,
        'uncommon': images.itemUncommon,
        'rare': images.itemRare,
        'epic': images.itemEpic,
        'legendary': images.itemLegendary
    };
    const img = rarityImages[rarity] || images.itemCommon;
    
    if (!img) {
        console.warn('⚠️ ไม่มีภาพสำหรับ', rarity, '- จะใช้สีแทน');
    }
    
    return img;
}

// ฟังก์ชันสร้างภาพสีสำรอง
function createColoredDropImage(color) {
    const canvas = document.createElement('canvas');
    canvas.width = 30;
    canvas.height = 30;
    const ctx = canvas.getContext('2d');
    
    // วาดวงกลม
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(15, 15, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // ขอบ
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    const img = new Image();
    img.src = canvas.toDataURL();
    return img;
}

// สร้างภาพสำรองสำหรับทุก rarity
const fallbackImages = {
    common: createColoredDropImage('#999999'),
    uncommon: createColoredDropImage('#1eff00'),
    rare: createColoredDropImage('#0070dd'),
    epic: createColoredDropImage('#a335ee'),
    legendary: createColoredDropImage('#ff8000')
};

function dropItem(x, y) {
    // โอกาส 40%
    if (Math.random() > 0.4) return;
    
    if (!window.ITEM_DATABASE || !window.rollItemDrop) {
        console.log('⚠️ ระบบไอเท็มยังไม่พร้อม');
        return;
    }
    
    const itemId = rollItemDrop();
    const itemData = ITEM_DATABASE[itemId];
    
    if (!itemData) {
        console.log('❌ ไอเท็มไม่ถูกต้อง:', itemId);
        return;
    }
    
    const droppedItem = {
        x: x,
        y: y - 20,
        itemId: itemId,
        rarity: itemData.rarity,
        velocityY: -4,
        gravity: 0.3,
        magnetRange: 120,
        collected: false,
        bounceCount: 0,
        icon: itemData.icon
    };
    
    // โหลดภาพทันที (ใช้ fallback ถ้าไม่มี)
    const dropImg = getItemDropImage(itemData.rarity);
    droppedItem.dropImage = dropImg || fallbackImages[itemData.rarity] || fallbackImages.common;
    
    window.droppedItems.push(droppedItem);
    console.log('💎 ดรอปไอเท็ม:', itemData.name, itemData.rarity, 'รูป:', dropImg ? 'PNG' : 'Fallback');
}

function showFloatingText(x, y, text) {
    floatingTexts.push({
        x: x,
        y: y,
        text: text,
        opacity: 1,
        velocityY: -1,
        lifeTime: 60
    });
}

// ===== ระบบคีย์บอร์ด =====
const keys = {};
let nearShop = null;
let isShopOpen = false;
let savedGameState = null;
let mouseX = 0;
let mouseY = 0;
let isPaused = false;
let isInventoryOpen = false;
let isDialogueOpen = false;

window.pauseGame = function() {
    isPaused = true;
    stopWalkSound();
};

window.resumeGame = function() {
    isPaused = false;
};

window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if (e.key === ' ') keys['space'] = true;
    if (e.key === 'Shift') keys['shift'] = true;
    
    if (e.key === 'Escape') {
        if (isShopOpen) {
            closeShop();
            return;
        } else if (isDialogueOpen) {
            closeDialogue();
            return;
        } else if (isInventoryOpen) {
            closeInventory();
            return;
        } else if (isPaused) {
            closeEscMenu();
            return;
        } else {
            openEscMenu();
            return;
        }
    }
    
    if (e.key.toLowerCase() === 'q' && !isPaused && !isShopOpen) {
        if (isInventoryOpen) {
            closeInventory();
        } else {
            openInventory();
        }
        return;
    }
    
    if (isPaused || isShopOpen || isInventoryOpen || isDialogueOpen) return;
    
    if (e.key === ' ') {
        if (!player.isJumping) {
            player.velocityY = player.jumpPower;
            player.isJumping = true;
            player.canDoubleJump = true;
            playJumpSound();
        } else if (player.canDoubleJump) {
            player.velocityY = player.jumpPower;
            player.canDoubleJump = false;
            playDoubleJumpSound();
        }
    }
    
    if (e.key === 'Shift' && !player.isDashing && player.dashCooldown <= 0) {
        player.isDashing = true;
        player.dashTimer = player.dashDuration;
        player.dashCooldown = 60;
        
        if (keys['a']) {
            player.direction = -1;
        } else if (keys['d']) {
            player.direction = 1;
        } else if (player.direction === 0) {
            player.direction = 1;
        }
        
        playDashSound();
        stopWalkSound();
    }
    
    if (e.key.toLowerCase() === 'e' && !isDialogueOpen) {
        console.log('🔑 กด E - nearShop:', nearShop);
        
        if (nearNPC) {
            openDialogue(nearNPC);
            return;
        }
        
        if (nearShop) {
            console.log('🏪 ร้าน:', nearShop.name, 'ประเภท:', nearShop.type);
            try {
                if (nearShop.type === 'savepoint') {
                    const saveData = saveGame();
                    showSaveNotification('บันทึกเกมสำเร็จ!', new Date(saveData.timestamp).toLocaleString('th-TH'));
                } else if (nearShop.type === 'questboard') {
                    console.log('เรียก openQuestBoard');
                    openQuestBoard();
                } else if (nearShop.type === 'shop') {
                    console.log('เรียก openShopUI');
                    openShopUI(nearShop);
                }
            } catch(err) {
                console.error('❌ Error เปิดร้าน:', err);
                alert('เกิดข้อผิดพลาด: ' + err.message);
            }
        }
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
    if (e.key === ' ') keys['space'] = false;
    if (e.key === 'Shift') keys['shift'] = false;
});

// ===== ระบบเมาส์ =====
canvas.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

canvas.addEventListener('click', (e) => {
    if (isPaused || isShopOpen || isInventoryOpen || !distanceTracker.isTracking) return;
    
    if (shootCooldown <= 0 && playerStats.currentMP > 0) {
        const worldMouseX = mouseX + camera.x;
        const worldMouseY = mouseY;
        
        const dx = worldMouseX - (player.x + camera.x);
        const dy = worldMouseY - player.y;
        const angle = Math.atan2(dy, dx);
        
        energyBalls.push({
            x: player.x + camera.x,
            y: player.y,
            vx: Math.cos(angle) * 32,
            vy: Math.sin(angle) * 32,
            size: 15,
            damage: baseDamage, // ใช้ดาเมจที่อัพเกรด
            lifeTime: 280
        });
        
        shootCooldown = 1;
        shotsFired++;
        
        if (shotsFired >= 3){
            playerStats.currentMP = Math.max(0, playerStats.currentMP - 1);
            updateStatusUI();
            shotsFired = 0;
        }
        
        playShootSound();
    }
});

// ===== ระบบ Dialogue =====
const dialogueState = {
    currentNPC: null,
    currentIndex: 0,
    isTyping: false,
    fullText: '',
    displayedText: '',
    typingSpeed: 40
};

function openDialogue(npc) {
    dialogueState.currentNPC = npc;
    dialogueState.currentIndex = 0;
    isDialogueOpen = true;
    isPaused = true;
    stopWalkSound();
    
    // สร้าง dialogue box ถ้ายังไม่มี
    let dialogueBox = document.getElementById('dialogueBox');
    if (!dialogueBox) {
        dialogueBox = document.createElement('div');
        dialogueBox.id = 'dialogueBox';
        dialogueBox.style.cssText = `
            display: none;
            position: absolute;
            bottom: 40px;
            left: 50%;
            transform: translateX(-50%);
            width: 80%;
            max-width: 900px;
            padding: 25px;
            border: 4px solid #d4af37;
            color: white;
            font-size: 20px;
            background: rgba(0,0,0,0.9);
            border-radius: 15px;
            z-index: 9999;
            box-shadow: 0 10px 50px rgba(212, 175, 55, 0.5);
        `;
        
        dialogueBox.innerHTML = `
            <div id="npcNameDisplay" style="font-size: 28px; font-weight: bold; color: #d4af37; margin-bottom: 15px; text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);"></div>
            <div id="dialogueText" style="min-height: 80px; white-space: pre-wrap; line-height: 1.6;"></div>
            <div id="nextIndicator" style="position: absolute; right: 20px; bottom: 15px; opacity: 0; font-size: 28px; color: #d4af37;">▶</div>
        `;
        
        document.body.appendChild(dialogueBox);
        
        // เพิ่ม CSS animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes dialogueBlink {
                0%, 100% { opacity: 0; }
                50% { opacity: 1; }
            }
            #nextIndicator {
                animation: dialogueBlink 1.2s infinite;
            }
        `;
        document.head.appendChild(style);
    }
    
    dialogueBox.style.display = 'block';
    document.getElementById('npcNameDisplay').textContent = npc.name;
    startTyping(npc.dialogues[0]);
}

function startTyping(text) {
    dialogueState.fullText = text;
    dialogueState.displayedText = '';
    dialogueState.isTyping = true;
    
    const textEl = document.getElementById('dialogueText');
    const indicator = document.getElementById('nextIndicator');
    
    if (!textEl) return;
    
    textEl.textContent = '';
    indicator.style.opacity = '0';
    
    let charIndex = 0;
    
    const typeInterval = setInterval(() => {
        if (!dialogueState.isTyping) {
            clearInterval(typeInterval);
            textEl.textContent = dialogueState.fullText;
            indicator.style.opacity = '1';
            return;
        }
        
        if (charIndex < dialogueState.fullText.length) {
            const char = dialogueState.fullText[charIndex];
            textEl.textContent += char;
            charIndex++;
        } else {
            clearInterval(typeInterval);
            dialogueState.isTyping = false;
            indicator.style.opacity = '1';
        }
    }, dialogueState.typingSpeed);
}

function nextDialogue() {
    if (!dialogueState.currentNPC) return;
    
    // ถ้ายังพิมพ์อยู่ ให้แสดงทั้งหมดเลย
    if (dialogueState.isTyping) {
        dialogueState.isTyping = false;
        return;
    }
    
    // ไปบทต่อไป
    dialogueState.currentIndex++;
    
    if (dialogueState.currentIndex < dialogueState.currentNPC.dialogues.length) {
        startTyping(dialogueState.currentNPC.dialogues[dialogueState.currentIndex]);
    } else {
        closeDialogue();
    }
}

function closeDialogue() {
    isDialogueOpen = false;
    isPaused = false;
    const dialogueBox = document.getElementById('dialogueBox');
    if (dialogueBox) {
        dialogueBox.style.display = 'none';
    }
    dialogueState.currentNPC = null;
    dialogueState.currentIndex = 0;
}

// เพิ่ม event listener สำหรับคลิก dialogue
document.addEventListener('click', (e) => {
    if (isDialogueOpen && e.target.closest('#dialogueBox')) {
        nextDialogue();
    }
});

// ===== ฟังก์ชันเปิดร้าน (รวมอยู่ใน game.js) =====
// ===== ฟังก์ชันเปิดร้าน (ฝังใน game.js ไม่ใช้ไฟล์แยก) =====
function openShopUI(shop) {
    console.log('🏪 เปิดร้าน:', shop.name);
    
    savedGameState = {
        cameraX: camera.x,
        playerY: player.y,
        playerDirection: player.direction,
        isJumping: player.isJumping,
        velocityY: player.velocityY
    };

    isShopOpen = true;
    isPaused = true;
    stopWalkSound();
    
    // ซ่อน status bar และ quest tracker
    const statusDiv = document.getElementById('status');
    const questTracker = document.getElementById('questTracker');
    if (statusDiv) statusDiv.style.display = 'none';
    if (questTracker) questTracker.style.display = 'none';
    
    // เล่นเพลงร้าน (ถ้ามี)
    if (typeof playBGM !== 'undefined' && typeof bgmShop !== 'undefined') {
        try { playBGM(bgmShop); } catch(e) { console.log('ไม่มี BGM'); }
    }
    
    // สร้าง shop modal ถ้ายังไม่มี
    let shopModal = document.getElementById('shopModal');
    if (!shopModal) {
        shopModal = document.createElement('div');
        shopModal.id = 'shopModal';
        shopModal.style.cssText = `
            display: none;
            position: fixed;
            inset: 0;
            width: 100vw;
            height: 100vh;
            background: #000;
            z-index: 999999;
            margin: 0;
            padding: 0;
            overflow: hidden;
            top: 0;
            left: 0;
        `;
        
        const shopTitle = document.createElement('h2');
        shopTitle.id = 'shopTitle';
        shopTitle.style.cssText = 'display: none;';
        
        const shopContent = document.createElement('div');
        shopContent.id = 'shopContent';
        shopContent.style.cssText = 'width: 100vw; height: 100vh; margin: 0; padding: 0;';
        
        const closeBtn = document.createElement('button');
        closeBtn.id = 'closeShopBtn';
        closeBtn.textContent = 'ปิดร้าน';
        closeBtn.style.cssText = `
            position: absolute;
            top: 20px;
            right: 20px;
            background: rgba(255, 0, 0, 0.2);
            border: 2px solid #ff4444;
            color: #ff6666;
            padding: 12px 30px;
            font-size: 18px;
            border-radius: 8px;
            cursor: pointer;
            z-index: 9999999;
            transition: all 0.3s ease;
        `;
        closeBtn.onmouseover = () => {
            closeBtn.style.background = 'rgba(255, 0, 0, 0.4)';
            closeBtn.style.color = '#fff';
        };
        closeBtn.onmouseout = () => {
            closeBtn.style.background = 'rgba(255, 0, 0, 0.2)';
            closeBtn.style.color = '#ff6666';
        };
        closeBtn.onclick = closeShop;
        
        shopModal.appendChild(shopTitle);
        shopModal.appendChild(shopContent);
        shopModal.appendChild(closeBtn);
        document.body.appendChild(shopModal);
    }
    
    // แสดง modal
    shopModal.style.display = 'flex';
    document.getElementById('shopTitle').textContent = shop.name;
    
    // สร้าง UI ร้านค้า
    createShopUI(shop);
}

function createShopUI(shop) {
    const shopData = loadShopData();
    const shopContent = document.getElementById('shopContent');
    
    if (!shopContent) {
        console.error('❌ ไม่พบ shopContent');
        return;
    }
    
    shopContent.innerHTML = `
        <div style="display: flex; width: 100%; height: 100vh; background: linear-gradient(135deg, #0a0908 0%, #1a1410 50%, #2a1f10 100%);">
            <!-- ซ้าย: เมนูร้านค้า -->
            <div style="flex: 1; padding: 40px; overflow-y: auto; background: rgba(20, 15, 10, 0.6); border-right: 3px solid #d4af37; backdrop-filter: blur(10px);">
                <!-- Header -->
                <div style="text-align: center; margin-bottom: 40px; padding: 30px; background: rgba(212, 175, 55, 0.05); border: 2px solid #d4af37; border-radius: 15px;">
                    <h1 style="font-size: 56px; color: #f4d03f; text-shadow: 0 0 20px rgba(244, 208, 63, 0.5), 2px 2px 6px rgba(0, 0, 0, 0.8); margin-bottom: 20px;">🏪 ${shop.name}</h1>
                    <div style="font-size: 36px; color: #FFD700; display: flex; align-items: center; justify-content: center; gap: 10px;">
                        <img src="assets/image/items/coin.png" style="width: 45px; height: 45px; filter: drop-shadow(0 0 8px #FFD700);">
                        <span id="shopGoldAmount" style="font-weight: bold; text-shadow: 0 0 10px rgba(255, 215, 0, 0.6);">${playerStats.coins}</span>
                    </div>
                </div>
                
                <!-- อัพเกรด Section -->
                <div style="margin-bottom: 40px;">
                    <div style="font-size: 32px; font-weight: bold; color: #f4d03f; margin-bottom: 25px; padding: 15px; background: rgba(244, 208, 63, 0.1); border-left: 5px solid #f4d03f; border-radius: 8px; text-shadow: 0 0 10px rgba(244, 208, 63, 0.3);">
                        💪 อัพเกรดความแข็งแกร่ง
                    </div>
                    
                    <!-- Damage Upgrade -->
                    <div class="shop-item-inline" style="background: linear-gradient(135deg, rgba(40, 30, 20, 0.6), rgba(60, 45, 30, 0.6)); border: 3px solid ${playerStats.coins >= 50 ? '#d4af37' : '#5a4a2a'}; border-radius: 12px; padding: 25px; margin-bottom: 20px; ${playerStats.coins >= 50 ? 'box-shadow: 0 0 20px rgba(212, 175, 55, 0.3);' : 'opacity: 0.5;'} transition: all 0.3s;">
                        <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 15px;">
                            <div style="font-size: 48px;">⚔️</div>
                            <div style="flex: 1;">
                                <div style="font-size: 26px; font-weight: bold; color: #fff; margin-bottom: 5px;">พลังโจมตี</div>
                                <div style="font-size: 16px; color: #bbb; margin-bottom: 8px;">เพิ่มดาเมจของ Energy Ball</div>
                                <div style="font-size: 18px; color: #4CAF50; font-weight: bold;">+2 ดาเมจ • ปัจจุบัน: ${1 + (shopData.damageLevel * 2)}</div>
                            </div>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 15px; border-top: 1px solid rgba(212, 175, 55, 0.3);">
                            <span style="font-size: 28px; font-weight: bold; color: #FFD700; display: flex; align-items: center; gap: 8px;">
                                <img src="assets/image/items/coin.png" style="width: 32px; height: 32px;">
                                50
                            </span>
                            <button onclick="buyUpgrade('damage')" ${playerStats.coins >= 50 ? '' : 'disabled'} style="background: ${playerStats.coins >= 50 ? 'linear-gradient(135deg, #d4af37, #f4d03f)' : '#3a3a3a'}; color: #2a2410; border: none; padding: 15px 40px; font-size: 20px; font-weight: bold; border-radius: 10px; cursor: ${playerStats.coins >= 50 ? 'pointer' : 'not-allowed'}; transition: all 0.3s; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);">ซื้อ</button>
                        </div>
                    </div>
                    
                    <!-- HP Upgrade -->
                    <div class="shop-item-inline" style="background: linear-gradient(135deg, rgba(40, 30, 20, 0.6), rgba(60, 45, 30, 0.6)); border: 3px solid ${playerStats.coins >= 200 ? '#d4af37' : '#5a4a2a'}; border-radius: 12px; padding: 25px; margin-bottom: 20px; ${playerStats.coins >= 200 ? 'box-shadow: 0 0 20px rgba(212, 175, 55, 0.3);' : 'opacity: 0.5;'} transition: all 0.3s;">
                        <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 15px;">
                            <div style="font-size: 48px;">❤️</div>
                            <div style="flex: 1;">
                                <div style="font-size: 26px; font-weight: bold; color: #fff; margin-bottom: 5px;">พลังชีวิต</div>
                                <div style="font-size: 16px; color: #bbb; margin-bottom: 8px;">เพิ่ม HP สูงสุด</div>
                                <div style="font-size: 18px; color: #ff6b6b; font-weight: bold;">+5 HP • ปัจจุบัน: ${playerStats.maxHP}</div>
                            </div>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 15px; border-top: 1px solid rgba(212, 175, 55, 0.3);">
                            <span style="font-size: 28px; font-weight: bold; color: #FFD700; display: flex; align-items: center; gap: 8px;">
                                <img src="assets/image/items/coin.png" style="width: 32px; height: 32px;">
                                200
                            </span>
                            <button onclick="buyUpgrade('hp')" ${playerStats.coins >= 200 ? '' : 'disabled'} style="background: ${playerStats.coins >= 200 ? 'linear-gradient(135deg, #d4af37, #f4d03f)' : '#3a3a3a'}; color: #2a2410; border: none; padding: 15px 40px; font-size: 20px; font-weight: bold; border-radius: 10px; cursor: ${playerStats.coins >= 200 ? 'pointer' : 'not-allowed'}; transition: all 0.3s; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);">ซื้อ</button>
                        </div>
                    </div>
                    
                    <!-- MP Upgrade -->
                    <div class="shop-item-inline" style="background: linear-gradient(135deg, rgba(40, 30, 20, 0.6), rgba(60, 45, 30, 0.6)); border: 3px solid ${playerStats.coins >= 100 ? '#d4af37' : '#5a4a2a'}; border-radius: 12px; padding: 25px; margin-bottom: 20px; ${playerStats.coins >= 100 ? 'box-shadow: 0 0 20px rgba(212, 175, 55, 0.3);' : 'opacity: 0.5;'} transition: all 0.3s;">
                        <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 15px;">
                            <div style="font-size: 48px;">💙</div>
                            <div style="flex: 1;">
                                <div style="font-size: 26px; font-weight: bold; color: #fff; margin-bottom: 5px;">พลังเวทย์</div>
                                <div style="font-size: 16px; color: #bbb; margin-bottom: 8px;">เพิ่ม MP สูงสุด</div>
                                <div style="font-size: 18px; color: #4fc3f7; font-weight: bold;">+2 MP • ปัจจุบัน: ${playerStats.maxMP}</div>
                            </div>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 15px; border-top: 1px solid rgba(212, 175, 55, 0.3);">
                            <span style="font-size: 28px; font-weight: bold; color: #FFD700; display: flex; align-items: center; gap: 8px;">
                                <img src="assets/image/items/coin.png" style="width: 32px; height: 32px;">
                                100
                            </span>
                            <button onclick="buyUpgrade('mp')" ${playerStats.coins >= 100 ? '' : 'disabled'} style="background: ${playerStats.coins >= 100 ? 'linear-gradient(135deg, #d4af37, #f4d03f)' : '#3a3a3a'}; color: #2a2410; border: none; padding: 15px 40px; font-size: 20px; font-weight: bold; border-radius: 10px; cursor: ${playerStats.coins >= 100 ? 'pointer' : 'not-allowed'}; transition: all 0.3s; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);">ซื้อ</button>
                        </div>
                    </div>
                </div>
                
                <!-- ขายของ Section -->
                <div style="margin-top: 40px; padding: 30px; background: rgba(212, 175, 55, 0.05); border: 2px solid #d4af37; border-radius: 15px;">
                    <div style="font-size: 30px; font-weight: bold; color: #f4d03f; margin-bottom: 20px; text-align: center; text-shadow: 0 0 10px rgba(244, 208, 63, 0.3);">📦 ขายของในกระเป๋า</div>
                    <div style="display: flex; gap: 15px; margin-bottom: 20px;">
                        <button onclick="sellSelected()" style="flex: 1; padding: 15px; background: rgba(76, 175, 80, 0.2); border: 2px solid #4CAF50; color: #4CAF50; font-size: 18px; font-weight: bold; border-radius: 10px; cursor: pointer; transition: all 0.3s;">ขายที่เลือก</button>
                        <button onclick="sellAll()" style="flex: 1; padding: 15px; background: rgba(255, 152, 0, 0.2); border: 2px solid #ff9800; color: #ff9800; font-size: 18px; font-weight: bold; border-radius: 10px; cursor: pointer; transition: all 0.3s;">ขายทั้งหมด</button>
                    </div>
                    <div id="shopInventoryDisplay" style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 15px; max-height: 380px; overflow-y: auto; padding: 20px; background: rgba(0, 0, 0, 0.4); border-radius: 10px; border: 1px solid rgba(212, 175, 55, 0.2);"></div>
                </div>
            </div>
            
            <!-- ขวา: NPC Dialog -->
            <div style="flex: 1; background: linear-gradient(180deg, #1a1410 0%, #0a0605 100%); display: flex; flex-direction: column; justify-content: flex-end; position: relative; overflow: hidden;">
                <!-- NPC Character -->
                <div style="position: absolute; bottom: 280px; left: 50%; transform: translateX(-50%); width: 380px; height: 420px; background: radial-gradient(ellipse at center, rgba(244, 208, 63, 0.15), transparent); border: 3px solid rgba(212, 175, 55, 0.3); border-radius: 15px; display: flex; align-items: center; justify-content: center; font-size: 120px; text-shadow: 0 0 30px rgba(244, 208, 63, 0.5);">🧑‍🍳</div>
                
                <!-- Dialog Box -->
                <div style="background: linear-gradient(135deg, rgba(40, 30, 20, 0.95), rgba(60, 45, 30, 0.95)); border: 4px solid #d4af37; border-radius: 20px 20px 0 0; padding: 30px; min-height: 200px; box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.5); backdrop-filter: blur(10px);">
                    <div style="font-size: 28px; font-weight: bold; color: #f4d03f; margin-bottom: 15px; text-shadow: 0 0 10px rgba(244, 208, 63, 0.3);">💬 เจ้าของร้าน</div>
                    <div id="shopDialogText" style="font-size: 22px; line-height: 1.7; color: #e8e8e8; min-height: 90px; padding: 15px; background: rgba(0, 0, 0, 0.2); border-radius: 10px; border-left: 3px solid #d4af37;">ยินดีต้อนรับสู่ร้านอาหาร! 🎉<br>มีของดีๆ ให้เลือกเยอะแยะเลย~</div>
                    <button onclick="window.closeShop()" style="margin-top: 25px; padding: 18px 50px; background: linear-gradient(135deg, #d4af37, #f4d03f); color: #2a2410; border: none; font-size: 22px; font-weight: bold; border-radius: 12px; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(212, 175, 55, 0.4); width: 100%;">✖️ ออกจากร้าน</button>
                </div>
            </div>
        </div>
    `;
    
    // อัปเดต inventory display
    updateShopInventory();
}

function updateShopInventory() {
    const container = document.getElementById('shopInventoryDisplay');
    if (!container || !window.inventorySystem) return;
    
    container.innerHTML = '';
    const items = inventorySystem.items || {};
    
    Object.entries(items).forEach(([itemId, quantity]) => {
        const itemData = ITEM_DATABASE[itemId];
        if (!itemData || itemData.rarity === 'currency') return;
        
        const itemDiv = document.createElement('div');
        itemDiv.style.cssText = 'aspect-ratio: 1; background: rgba(0, 0, 0, 0.5); border: 2px solid #8b7321; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; position: relative; padding: 5px;';
        itemDiv.dataset.itemId = itemId;
        itemDiv.onclick = () => toggleShopItemSelection(itemId);
        
        itemDiv.innerHTML = `
            <img src="${itemData.icon}" style="width: 70%; height: 70%; object-fit: contain;">
            <div style="position: absolute; bottom: 3px; right: 3px; background: rgba(0, 0, 0, 0.8); color: #fff; font-size: 11px; padding: 2px 5px; border-radius: 3px;">${quantity}</div>
            <div style="font-size: 10px; color: #FFD700; margin-top: 2px;">${itemData.sellPrice}G</div>
        `;
        
        if (shopSelectedItems.has(itemId)) {
            itemDiv.style.border = '2px solid #4CAF50';
            itemDiv.style.background = 'rgba(76, 175, 80, 0.2)';
        }
        
        container.appendChild(itemDiv);
    });
}

let shopSelectedItems = new Set();

function toggleShopItemSelection(itemId) {
    if (shopSelectedItems.has(itemId)) {
        shopSelectedItems.delete(itemId);
    } else {
        shopSelectedItems.add(itemId);
    }
    updateShopInventory();
}

function loadShopData() {
    const data = localStorage.getItem('nocturne_shop_data');
    return data ? JSON.parse(data) : { damageLevel: 0, hpLevel: 0, mpLevel: 0 };
}

function saveShopData(data) {
    localStorage.setItem('nocturne_shop_data', JSON.stringify(data));
}

window.buyUpgrade = function(type) {
    const costs = { damage: 50, hp: 200, mp: 100 };
    const cost = costs[type];
    
    if (playerStats.coins < cost) {
        document.getElementById('shopDialogText').textContent = 'เงินไม่พอนะจ๊ะ... ลองไปหาเพิ่มมาก่อนดีกว่า 😅';
        return;
    }
    
    const shopData = loadShopData();
    playerStats.coins -= cost;
    
    if (type === 'damage') {
        shopData.damageLevel++;
        document.getElementById('shopDialogText').textContent = 'พลังโจมตีเพิ่มขึ้น! ตอนนี้ศัตรูต้องระวังนายแน่ๆ! ⚔️';
    } else if (type === 'hp') {
        shopData.hpLevel++;
        playerStats.maxHP += 5;
        playerStats.currentHP = Math.min(playerStats.currentHP + 5, playerStats.maxHP);
        document.getElementById('shopDialogText').textContent = 'พลังชีวิตเพิ่มขึ้นแล้ว! แข็งแรงขึ้นเยอะเลยนะ! ❤️';
    } else if (type === 'mp') {
        shopData.mpLevel++;
        playerStats.maxMP += 2;
        playerStats.currentMP = Math.min(playerStats.currentMP + 2, playerStats.maxMP);
        document.getElementById('shopDialogText').textContent = 'พลังเวทย์เพิ่มขึ้น! เวทมนตร์ใช้ได้นานขึ้นแล้ว! 💙';
    }
    
    saveShopData(shopData);
    saveGame();
    updateStatusUI();
    loadShopUpgrades();
    
    // รีเฟรช UI
    createShopUI({ name: shopTitle.textContent.replace(/🍖|🍖/g, '').trim(), type: 'shop' });
};

window.sellSelected = function() {
    console.log('🛒 พยายามขายของที่เลือก');
    
    if (shopSelectedItems.size === 0) {
        const dialogEl = document.getElementById('shopDialogText');
        if (dialogEl) {
            dialogEl.textContent = 'ดูเหมือนเธอจะไม่มีอะไรจะขายนะ...';
        }
        return;
    }
    
    let totalGold = 0;
    
    shopSelectedItems.forEach(itemId => {
        const itemData = ITEM_DATABASE[itemId];
        const quantity = inventorySystem.items[itemId] || 0;
        totalGold += itemData.sellPrice * quantity;
        delete inventorySystem.items[itemId];
    });
    
    playerStats.coins += totalGold;
    shopSelectedItems.clear();
    
    inventorySystem.save();
    saveGame();
    updateStatusUI();
    
    const dialogEl = document.getElementById('shopDialogText');
    if (dialogEl) {
        dialogEl.textContent = `ขอบคุณที่ขายของให้ร้านนะ! นี่ไง เงินของเธอ~ ได้เงิน ${totalGold} ทอง! 💰`;
    }
    
    const goldEl = document.getElementById('shopGoldAmount');
    if (goldEl) {
        goldEl.textContent = playerStats.coins;
    }
    
    updateShopInventory();
    console.log('✅ ขายสำเร็จ! ได้เงิน:', totalGold);
};

window.sellAll = function() {
    console.log('🛒 พยายามขายทั้งหมด');
    
    let totalGold = 0;
    
    Object.entries(inventorySystem.items).forEach(([itemId, quantity]) => {
        const itemData = ITEM_DATABASE[itemId];
        if (!itemData || itemData.rarity === 'currency') return;
        
        totalGold += itemData.sellPrice * quantity;
        delete inventorySystem.items[itemId];
    });
    
    if (totalGold === 0) {
        const dialogEl = document.getElementById('shopDialogText');
        if (dialogEl) {
            dialogEl.textContent = 'ดูเหมือนเธอจะไม่มีอะไรจะขายนะ...';
        }
        return;
    }
    
    playerStats.coins += totalGold;
    shopSelectedItems.clear();
    
    inventorySystem.save();
    saveGame();
    updateStatusUI();
    
    const dialogEl = document.getElementById('shopDialogText');
    if (dialogEl) {
        dialogEl.textContent = `ขอบคุณที่ขายของให้ร้านนะ! นี่ไง เงินของเธอ~ ได้เงิน ${totalGold} ทอง! 💰`;
    }
    
    const goldEl = document.getElementById('shopGoldAmount');
    if (goldEl) {
        goldEl.textContent = playerStats.coins;
    }
    
    updateShopInventory();
    console.log('✅ ขายทั้งหมดสำเร็จ! ได้เงิน:', totalGold);
};

function closeShopFromError() {
    closeShop();
}

closeShopBtn.addEventListener('click', () => {
    closeShop();
});

function closeShop() {
    console.log('🚪 ปิดร้าน');
    
    const shopModal = document.getElementById('shopModal');
    if (shopModal) {
        shopModal.style.display = 'none';
    }
    
    isShopOpen = false;
    isPaused = false;
    isInventoryOpen = false;
    
    // แสดง status bar และ quest tracker กลับ
    const statusDiv = document.getElementById('status');
    const questTracker = document.getElementById('questTracker');
    if (statusDiv) statusDiv.style.display = 'block';
    if (questTracker) questTracker.style.display = 'block';
    
    if (typeof shopSelectedItems !== 'undefined') {
        shopSelectedItems.clear();
    }

    if (savedGameState) {
        camera.x = savedGameState.cameraX;
        player.y = savedGameState.playerY;
        player.direction = savedGameState.playerDirection;
        player.isJumping = savedGameState.isJumping;
        player.velocityY = savedGameState.velocityY;
        savedGameState = null;
    }
    
    if (typeof loadShopUpgrades !== 'undefined') {
        loadShopUpgrades();
    }
    
    console.log('✅ ปิดร้านสำเร็จ - isPaused:', isPaused);
}

// Export ให้ใช้จากภายนอก
window.closeShop = closeShop;
window.closeShopFromError = closeShop;

// ===== ระบบแจ้งเตือนการบันทึก =====
function showSaveNotification(title, message) {
    // ลบ notification เก่าถ้ามี
    const oldNotif = document.getElementById('saveNotification');
    if (oldNotif) oldNotif.remove();
    
    // สร้าง notification ใหม่
    const notification = document.createElement('div');
    notification.id = 'saveNotification';
    notification.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, rgba(40, 40, 20, 0.98), rgba(60, 50, 30, 0.98));
        border: 4px solid #d4af37;
        border-radius: 15px;
        padding: 30px 50px;
        box-shadow: 0 10px 50px rgba(0, 0, 0, 0.8);
        z-index: 10000;
        text-align: center;
        animation: fadeInScale 0.3s ease;
    `;
    
    notification.innerHTML = `
        <style>
            @keyframes fadeInScale {
                from { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
            }
            @keyframes fadeOutScale {
                from { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                to { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
            }
        </style>
        <h2 style="color: #d4af37; font-size: 28px; margin-bottom: 15px;">✅ ${title}</h2>
        <p style="color: #fff; font-size: 18px; margin-bottom: 25px;">${message}</p>
        <button id="closeSaveNotif" style="
            background: linear-gradient(135deg, #d4af37, #f4d03f);
            color: #2a2410;
            border: none;
            padding: 12px 40px;
            font-size: 18px;
            font-weight: bold;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s ease;
        ">ตกลง</button>
    `;
    
    document.body.appendChild(notification);
    
    // เมื่อกดปุ่มปิด
    document.getElementById('closeSaveNotif').addEventListener('click', () => {
        notification.style.animation = 'fadeOutScale 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    });
    
    // ปิดอัตโนมัติหลัง 3 วินาที
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'fadeOutScale 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 3000);
}

// ===== ระบบ ESC MENU =====
function openEscMenu() {
    isPaused = true;
    const escMenu = document.getElementById('escMenu');
    if (escMenu) {
        escMenu.style.display = 'flex';
    }
    stopWalkSound();
}

function closeEscMenu() {
    isPaused = false;
    const escMenu = document.getElementById('escMenu');
    if (escMenu) {
        escMenu.style.display = 'none';
    }
}

let masterVolume = 0.7;

const volumeSlider = document.getElementById('volumeSlider');
if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
        masterVolume = e.target.value / 100;
        const volumeValue = document.getElementById('volumeValue');
        if (volumeValue) {
            volumeValue.textContent = e.target.value + '%';
        }
        
        for (let key in sounds) {
            if (sounds[key]) {
                sounds[key].volume = masterVolume * (key === 'walk' ? 0.3 : key === 'shoot' ? 0.4 : 0.5);
            }
        }
    });
}

const resumeBtn = document.getElementById('resumeBtn');
if (resumeBtn) {
    resumeBtn.addEventListener('click', closeEscMenu);
}

const mainMenuBtn = document.getElementById('mainMenuBtn');
if (mainMenuBtn) {
    mainMenuBtn.addEventListener('click', () => {
        saveGame();
        window.location.href = 'INDEXA1.html';
    });
}

// ===== ระบบกระเป๋า =====
function openInventory() {
    isInventoryOpen = true;
    isPaused = true;
    const inventoryUI = document.getElementById('inventoryUI');
    if (inventoryUI) {
        inventoryUI.style.display = 'flex';
    }
    const invCoinCounter = document.getElementById('invCoinCounter');
    if (invCoinCounter) {
        invCoinCounter.textContent = playerStats.coins;
    }
    if (window.inventorySystem) {
        inventorySystem.render();
    }
    stopWalkSound();
}

function closeInventory() {
    isInventoryOpen = false;
    isPaused = false;
    const inventoryUI = document.getElementById('inventoryUI');
    if (inventoryUI) {
        inventoryUI.style.display = 'none';
    }
}

const closeInventoryBtn = document.getElementById('closeInventoryBtn');
if (closeInventoryBtn) {
    closeInventoryBtn.addEventListener('click', closeInventory);
}

// ===== อัปเดตเกม =====
function update() {
    if (isPaused || isShopOpen || isInventoryOpen) return;

    ground.y = canvas.height - ground.offset;
    // อัพเดทระบบ Chunk Generation
    
    // เช็คและสร้างบอส
    if (distanceTracker.distance >= 500 && !bossSystem.bossSpawned && !bossSystem.bossDefeated) {
        spawnBoss();
    }
    
    // อัพเดทบอส
    if (bossSystem.boss) {
        updateBoss();
        updateBossProjectiles();
    }

    const playerGroundY = ground.y - player.size;

    if (shootCooldown > 0) shootCooldown--;
    if (player.dashCooldown > 0) player.dashCooldown--;
    if (player.dashTimer > 0) player.dashTimer--;
    if (player.dashTimer <= 0) player.isDashing = false;

    mpRegenTimer++;
    if (mpRegenTimer >= mpRegenInterval) {
        mpRegenTimer = 0;
        if (playerStats.currentMP < playerStats.maxMP) {
            playerStats.currentMP = Math.min(playerStats.maxMP, playerStats.currentMP + 1);
            updateStatusUI();
        }
    }

    hpRegenTimer++;
    if (hpRegenTimer >= hpRegenInterval) {
        hpRegenTimer = 0;
        if (playerStats.currentHP < playerStats.maxHP) {
            playerStats.currentHP = Math.min(playerStats.maxHP, playerStats.currentHP + 1);
            updateStatusUI();
        }
    }

    player.isMoving = false;
    const currentSpeed = player.isDashing ? player.dashSpeed : player.speed;
    
    if (player.isDashing) {
        if (player.direction === -1) {
            const newCameraX = camera.x - currentSpeed;
            if (newCameraX >= camera.minX) {
                camera.x = newCameraX;
            }
        } else if (player.direction === 1) {
            camera.x += currentSpeed;
        }
        player.isMoving = true;
    } else {
        if (keys['a']) {
            const newCameraX = camera.x - currentSpeed;
            if (newCameraX >= camera.minX) {
                camera.x = newCameraX;
                player.direction = -1;
                player.isMoving = true;
            }
        } else if (keys['d']) {
            camera.x += currentSpeed;
            player.direction = 1;
            player.isMoving = true;
        }
    }

    if (player.isMoving && !player.isJumping && !player.isDashing) {
        playWalkSound();
    } else {
        stopWalkSound();
    }

    if (!keys['a'] && !keys['d'] && !player.isDashing) {
        player.direction = 0;
    }

    if (player.isJumping || player.y < playerGroundY) {
        player.velocityY += player.gravity;
        player.y += player.velocityY;

        if (player.y >= playerGroundY) {
            player.y = playerGroundY;
            player.velocityY = 0;
            player.isJumping = false;
            player.canDoubleJump = true;
        }
    } else {
        player.y = playerGroundY;
    }

    const playerWorldX = player.x + camera.x;
    
    // เช็ค respawn มอนสเตอร์
    if (playerWorldX < 1800 && monsters.length < initialMonsterCount * 0.5) {
        respawnMonsters();
    }
    
    if (playerWorldX >= distanceTracker.startX) {
        if (!distanceTracker.isTracking) {
            distanceTracker.isTracking = true;
            distanceCounter.style.display = 'block';
            distanceCounter.style.opacity = '1';
        }
        distanceTracker.distance = Math.floor((playerWorldX - distanceTracker.startX) / distanceTracker.scale);
        
        // อัพเดทเควส distance
        if (typeof updateQuestProgress !== 'undefined') {
            updateQuestProgress('distance', 'any', distanceTracker.distance);
            updateQuestProgress('coins', 'any', playerStats.coins);
        }
        distanceCounter.textContent = distanceTracker.distance + ' m';
    } else {
        if (distanceTracker.isTracking) {
            distanceTracker.isTracking = false;
            distanceCounter.style.opacity = '0';
            setTimeout(() => {
                if (!distanceTracker.isTracking) {
                    distanceCounter.style.display = 'none';
                }
            }, 300);
        }
    }

    const playerLeft = playerWorldX - player.hitboxWidth / 2;
    const playerRight = playerWorldX + player.hitboxWidth / 2;
    const playerTop = player.y - player.hitboxHeight / 2;
    const playerBottom = player.y + player.hitboxHeight / 2;

    // ตรวจสอบ NPC
    nearNPC = null;
    for (let npc of npcs) {
        npc.y = ground.y - npc.height;
        const npcLeft = npc.x;
        const npcRight = npc.x + npc.width;
        const npcTop = npc.y;
        const npcBottom = npc.y + npc.height;

        const isNear = 
            playerRight > npcLeft - 50 &&
            playerLeft < npcRight + 50 &&
            playerBottom > npcTop &&
            playerTop < npcBottom;

        if (isNear && !player.isJumping) {
            nearNPC = npc;
            break;
        }
    }

    // ตรวจสอบร้านค้า
    nearShop = null;
    for (let shop of shops) {
        const shopLeft = shop.x;
        const shopRight = shop.x + shop.width;
        const shopTop = ground.y - shop.height;
        const shopBottom = ground.y;

        const isNear = 
            playerRight > shopLeft - 50 &&
            playerLeft < shopRight + 50 &&
            playerBottom > shopTop &&
            playerTop < shopBottom;

        if (isNear && !player.isJumping) {
            nearShop = shop;
            break;
        }
    }

    // ระบบลูกยิง
    for (let i = energyBalls.length - 1; i >= 0; i--) {
        const ball = energyBalls[i];
        ball.x += ball.vx;
        ball.y += ball.vy;
        ball.lifeTime--;
        
        if (ball.lifeTime <= 0 || ball.y > canvas.height || ball.y < 0) {
            energyBalls.splice(i, 1);
            continue;
        }
        
        // เช็คชนบอส
        if (typeof checkBossHit !== 'undefined' && checkBossHit(ball)) {
            energyBalls.splice(i, 1);
            continue;
        }
        
        for (let j = monsters.length - 1; j >= 0; j--) {
            const monster = monsters[j];
            const dist = Math.hypot(ball.x - monster.x, ball.y - monster.y);
            
            if (dist < ball.size + monster.size) {
                monster.hp -= ball.damage;
                energyBalls.splice(i, 1);
                // อัพเดทเควส shoot
                if (typeof updateQuestProgress !== 'undefined') {
                    updateQuestProgress('shoot', 'any', 1);
                }
                
                monster.shakeTimer = 10;
                playHitSound();
                
                if (monster.hp <= 0) {
                    playDeadSound();
                    dropCoin(monster.x, monster.y);
                    dropItem(monster.x, monster.y);
                    monsters.splice(j, 1);
                    // อัพเดทเควส
                    if (typeof updateQuestProgress !== 'undefined') {
                        updateQuestProgress('kill', 'any', 1);
                    }
                }
                break;
            }
        }
    }

    // ระบบมอนสเตอร์ (มี 3 ประเภท)
    for (let i = monsters.length - 1; i >= 0; i--) {
        const monster = monsters[i];
        const monsterGroundY = ground.y - monster.size;
        
        // มอนสเตอร์กระโดด
        if (monster.type === MONSTER_TYPES.JUMPER) {
            monster.velocityY += player.gravity;
            monster.y += monster.velocityY;
            
            if (monster.y >= monsterGroundY) {
                monster.y = monsterGroundY;
                monster.velocityY = 0;
                monster.isJumping = false;
            }
            
            if (!monster.isJumping && monster.jumpCooldown <= 0) {
                monster.velocityY = monster.type.jumpSpeed;
                monster.isJumping = true;
                monster.jumpCooldown = monster.type.jumpInterval;
            }
            
            if (monster.jumpCooldown > 0) {
                monster.jumpCooldown--;
            }
        } else {
            monster.y = monsterGroundY;
        }
        
        if (monster.shakeTimer > 0) {
            monster.shakeTimer--;
            monster.shakeOffsetX = (Math.random() - 0.5) * 8;
            monster.shakeOffsetY = (Math.random() - 0.5) * 8;
        } else {
            monster.shakeOffsetX = 0;
            monster.shakeOffsetY = 0;
        }
        
        const distToPlayer = Math.abs(monster.x - playerWorldX);
        
        if (distToPlayer < monster.attackRange) {
            monster.isAttacking = true;
            if (monster.attackCooldown <= 0) {
                const dist = Math.hypot(monster.x - playerWorldX, monster.y - player.y);
                if (dist < 60) {
                    playerStats.currentHP = Math.max(0, playerStats.currentHP - monster.damage);
                    updateStatusUI();
                    monster.attackCooldown = 120;
                }
            } else {
                monster.attackCooldown--;
            }
            
            if (monster.x < playerWorldX) {
                monster.x += monster.speed;
                monster.direction = 1;
            } else {
                monster.x -= monster.speed;
                monster.direction = -1;
            }
        } else {
            monster.isAttacking = false;
            monster.x += monster.direction * monster.speed * 0.5;
            
            if (Math.random() < 0.01) {
                monster.direction *= -1;
            }
        }
    }

    // ระบบเหรียญ
    for (let i = coins.length - 1; i >= 0; i--) {
        const coin = coins[i];
        
        if (coin.collected) {
            coins.splice(i, 1);
            continue;
        }
        
        coin.velocityY += coin.gravity;
        coin.y += coin.velocityY;
        
        if (coin.y >= ground.y - 20) {
            coin.y = ground.y - 20;
            coin.velocityY = -coin.velocityY * 0.5;
            coin.bounceCount++;
            
            if (coin.bounceCount > 3) {
                coin.velocityY = 0;
            }
        }
        
        const distToCoin = Math.hypot(coin.x - playerWorldX, coin.y - player.y);
        if (distToCoin < coin.magnetRange) {
            const angle = Math.atan2(player.y - coin.y, playerWorldX - coin.x);
            const speed = 8;
            coin.x += Math.cos(angle) * speed;
            coin.y += Math.sin(angle) * speed;
            
            if (distToCoin < 30) {
                coin.collected = true;
                playerStats.coins += coin.amount;
                updateStatusUI();
                playCoinPickSound();
                showFloatingText(coin.x, coin.y, `+${coin.amount} เหรียญ`);
            }
        }
    }

    // ระบบไอเท็มดรอป
    if (!window.droppedItems) window.droppedItems = [];
    
    for (let i = window.droppedItems.length - 1; i >= 0; i--) {
        const item = window.droppedItems[i];
        
        if (item.collected) {
            window.droppedItems.splice(i, 1);
            continue;
        }
        
        item.velocityY += item.gravity;
        item.y += item.velocityY;
        
        if (item.y >= ground.y - 20) {
            item.y = ground.y - 20;
            item.velocityY = -item.velocityY * 0.5;
            item.bounceCount++;
            
            if (item.bounceCount > 3) {
                item.velocityY = 0;
            }
        }
        
        const distToItem = Math.hypot(item.x - playerWorldX, item.y - player.y);
        if (distToItem < item.magnetRange) {
            const angle = Math.atan2(player.y - item.y, playerWorldX - item.x);
            const speed = 8;
            item.x += Math.cos(angle) * speed;
            item.y += Math.sin(angle) * speed;
            
            if (distToItem < 30) {
                item.collected = true;
                if (window.ITEM_DATABASE && window.inventorySystem) {
                    const itemData = ITEM_DATABASE[item.itemId];
                    if (inventorySystem.addItem(item.itemId, 1)) {
                        playCoinPickSound();
                        showFloatingText(item.x, item.y, `+1 ${itemData.name}`);
                    } else {
                        showFloatingText(item.x, item.y, 'กระเป๋าเต็ม!');
                    }
                }
            }
        }
    }

    // ระบบ floating text
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const text = floatingTexts[i];
        text.y += text.velocityY;
        text.opacity -= 1 / text.lifeTime;
        text.lifeTime--;
        
        if (text.lifeTime <= 0) {
            floatingTexts.splice(i, 1);
        }
    }
}

// ===== วาดตัวละคร =====
function drawPlayer() {
    ctx.save();
    
    let currentImage = null;
    let shouldFlip = false;
    
    if (player.isJumping) {
        currentImage = images.playerJump;
        shouldFlip = (player.direction === -1);
    } else if (player.direction === 0) {
        currentImage = images.playerIdle;
    } else {
        currentImage = images.playerWalk;
        shouldFlip = (player.direction === -1);
    }
    
    if (currentImage) {
        if (shouldFlip) {
            ctx.translate(player.x, player.y);
            ctx.scale(-1, 1);
            ctx.drawImage(currentImage, 
                -player.size, 
                -player.size, 
                player.size * 2, 
                player.size * 2);
        } else {
            ctx.drawImage(currentImage, 
                player.x - player.size, 
                player.y - player.size, 
                player.size * 2, 
                player.size * 2);
        }
    } else {
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(
            player.x - player.size, 
            player.y - player.size, 
            player.size * 2, 
            player.size * 2);
    }
    
    ctx.restore();
}

// ===== วาดเกม =====
function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ground.y = canvas.height - ground.offset;

    if (images.background) {
        const bgX = -camera.x * 0.3;
        ctx.drawImage(images.background, bgX, 0, images.background.width, canvas.height);
    }

    const wallScreenX = leftWall.x - camera.x;
    ctx.fillStyle = leftWall.color;
    ctx.fillRect(wallScreenX, 0, leftWall.width, canvas.height);

    if (images.ground) {
        const pattern = ctx.createPattern(images.ground, 'repeat');
        ctx.fillStyle = pattern;
        ctx.fillRect(0, ground.y, canvas.width, ground.height);
    } else {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, ground.y);
        ctx.lineTo(canvas.width, ground.y);
        ctx.stroke();
    }


    // วาดร้านค้า (ก่อนพื้นดิน เพื่อให้อยู่ข้างหลัง)
    for (let shop of shops) {
        const screenX = shop.x - camera.x;
        
        if (screenX < -shop.width || screenX > canvas.width) continue;
        
        const shopY = ground.y - shop.height;

        // ใช้ภาพแยกแต่ละร้าน
        const shopImage = images[shop.imageKey];
        if (shopImage) {
            ctx.drawImage(shopImage, screenX, shopY, shop.width, shop.height);
        } else {
            // fallback สีต่างกันแต่ละร้าน
            const colors = ['#8B4513', '#6B4423', '#4A3020', '#3A2010'];
            ctx.fillStyle = colors[shops.indexOf(shop) % colors.length];
            ctx.fillRect(screenX, shopY, shop.width, shop.height);
        }

        // แสดงข้อความเมื่ออยู่ใกล้
        if (nearShop === shop) {
            ctx.fillStyle = '#0f0';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 4;
            const text = shop.type === 'savepoint' ? 'กด E (บันทึก)' : 'กด E (เปิดร้าน)';
            ctx.strokeText(text, screenX + shop.width / 2, shopY - 15);
            ctx.fillText(text, screenX + shop.width / 2, shopY - 15);
        }
    }

    // วาด NPC
    for (let npc of npcs) {
        const screenX = npc.x - camera.x;
        const screenY = ground.y - npc.height;
        
        if (screenX < -npc.width || screenX > canvas.width) continue;
        
        const npcImage = images[npc.image];
        if (npcImage) {
            ctx.drawImage(npcImage, screenX, screenY, npc.width, npc.height);
        } else {
            // fallback: แสดงภาพ placeholder
            ctx.fillStyle = 'rgba(100, 100, 100, 0.3)';
            ctx.fillRect(screenX, screenY, npc.width, npc.height);
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.strokeRect(screenX, screenY, npc.width, npc.height);
            ctx.fillStyle = '#fff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('NPC', screenX + npc.width / 2, screenY + npc.height / 2);
        }

        // แสดงข้อความเมื่ออยู่ใกล้
        if (nearNPC === npc) {
            ctx.fillStyle = '#0ff';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 4;
            const text = 'กด E (คุย)';
            ctx.strokeText(text, screenX + npc.width / 2, screenY - 15);
            ctx.fillText(text, screenX + npc.width / 2, screenY - 15);
        }
    }

    // วาดมอนสเตอร์ (มี 3 ประเภท)
    for (let monster of monsters) {
        const screenX = monster.x - camera.x + monster.shakeOffsetX;
        const screenY = monster.y + monster.shakeOffsetY;
        
        if (screenX < -100 || screenX > canvas.width + 100) continue;
        
        if (images.monster) {
            const shouldFlip = monster.direction === 1;
            ctx.save();
            
            // เปลี่ยนสีตามประเภท
            if (monster.type === MONSTER_TYPES.TANK) {
                ctx.filter = 'brightness(0.7) saturate(1.5)';
            } else if (monster.type === MONSTER_TYPES.JUMPER) {
                ctx.filter = 'hue-rotate(30deg)';
            }
            
            if (shouldFlip) {
                ctx.translate(screenX, screenY);
                ctx.scale(-1, 1);
                ctx.drawImage(images.monster, -monster.size, -monster.size, monster.size * 2, monster.size * 2);
            } else {
                ctx.drawImage(images.monster, screenX - monster.size, screenY - monster.size, monster.size * 2, monster.size * 2);
            }
            ctx.restore();
        } else {
            // fallback: แสดงภาพ placeholder
            ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
            ctx.fillRect(screenX - monster.size, screenY - monster.size, monster.size * 2, monster.size * 2);
            ctx.strokeStyle = monster.type.color;
            ctx.lineWidth = 2;
            ctx.strokeRect(screenX - monster.size, screenY - monster.size, monster.size * 2, monster.size * 2);
            ctx.fillStyle = '#fff';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('MON', screenX, screenY);
        }
        
        // HP Bar
        const barWidth = monster.size * 1.5;
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(screenX - barWidth/2, screenY - monster.size - 15, barWidth, 5);
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(screenX - barWidth/2, screenY - monster.size - 15, barWidth * (monster.hp / monster.maxHp), 5);
    }

    for (let coin of coins) {
        const screenX = coin.x - camera.x;
        
        if (images.coin) {
            ctx.drawImage(images.coin, screenX - 15, coin.y - 15, 30, 30);
        } else {
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(screenX, coin.y, 15, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // วาดไอเท็มดรอป (ใช้ภาพตามความหายาก)
    if (window.droppedItems) {
        for (let item of window.droppedItems) {
            const screenX = item.x - camera.x;
            
            // ใช้ภาพตามความหายาก
            // ลองโหลดภาพอีกครั้งถ้ายังไม่มี
            if (!item.dropImage) {
                item.dropImage = getItemDropImage(item.rarity);
            }

            if (item.dropImage) {
                ctx.drawImage(item.dropImage, screenX - 15, item.y - 15, 30, 30);
            } else {
                // ถ้าไม่มีรูป แสดงเป็นวงกลมสีตาม rarity
                const rarityColors = {
                    'common': '#999',
                    'uncommon': '#1eff00',
                    'rare': '#0070dd',
                    'epic': '#a335ee',
                    'legendary': '#ff8000'
                };
                const color = rarityColors[item.rarity] || '#999';
                
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(screenX, item.y, 15, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // เอฟเฟกต์เรืองแสงตามความหายาก
            if (item.rarity === 'rare' || item.rarity === 'epic' || item.rarity === 'legendary') {
                ctx.save();
                ctx.globalAlpha = 0.3 + Math.sin(Date.now() / 200) * 0.2;
                ctx.fillStyle = item.rarity === 'legendary' ? '#FFD700' : 
                                item.rarity === 'epic' ? '#9B59B6' : '#3498DB';
                ctx.beginPath();
                ctx.arc(screenX, item.y, 20, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }
    }

    for (let ball of energyBalls) {
        const screenX = ball.x - camera.x;
        
        if (images.energyBall) {
            ctx.drawImage(images.energyBall, screenX - ball.size, ball.y - ball.size, ball.size * 2, ball.size * 2);
        } else {
            ctx.fillStyle = '#00ffff';
            ctx.beginPath();
            ctx.arc(screenX, ball.y, ball.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    drawPlayer();
    
    // วาดบอส
    if (typeof drawBoss !== 'undefined') {
        drawBoss();
        drawBossProjectiles();
    }

    for (let text of floatingTexts) {
        const screenX = text.x - camera.x;
        ctx.save();
        ctx.globalAlpha = text.opacity;
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.strokeText(text.text, screenX, text.y);
        ctx.fillText(text.text, screenX, text.y);
        ctx.restore();
    }
}

// ===== Game Loop =====
function gameLoop() {
    update();
    draw();

    requestAnimationFrame(gameLoop);
}

// โหลดเกมเมื่อเริ่มต้น
window.addEventListener('load', () => {
    console.log('🎮 กำลังโหลดเกม...');
    loadGame();
});

// ===== โหลดรูปภาพ =====
let imagesLoaded = 0;
const totalImages = 19; // เพิ่มจาก 18 เป็น 19 (เพิ่ม NPC)

function imageLoaded() {
    imagesLoaded++;
    console.log(`โหลดรูป: ${imagesLoaded}/${totalImages}`);
    
    if (imagesLoaded === totalImages) {
        console.log('✅ โหลดรูปเสร็จแล้ว! เริ่มเกม...');
        updateStatusUI();
        // สร้างมอนสเตอร์ทั้งหมด
        generateAllMonsters();
        gameLoop();
    }
}

const idleImg = new Image();
idleImg.src = 'assets/image/town/kard1.png';
idleImg.onload = () => { images.playerIdle = idleImg; imageLoaded(); };
idleImg.onerror = () => { console.error('ไม่พบ kard1.png'); imageLoaded(); };

const walkImg = new Image();
walkImg.src = 'assets/image/town/kard2.png';
walkImg.onload = () => { images.playerWalk = walkImg; imageLoaded(); };
walkImg.onerror = () => { console.error('ไม่พบ kard2.png'); imageLoaded(); };

const jumpImg = new Image();
jumpImg.src = 'assets/image/town/kard3.png';
jumpImg.onload = () => { images.playerJump = jumpImg; imageLoaded(); };
jumpImg.onerror = () => { console.error('ไม่พบ kard3.png'); imageLoaded(); };

const groundImg = new Image();
groundImg.src = 'assets/image/town/ground.png';
groundImg.onload = () => { images.ground = groundImg; imageLoaded(); };
groundImg.onerror = () => { console.error('ไม่พบ ground.png'); imageLoaded(); };

// โหลดภาพร้านแยกกัน
const shop1Img = new Image();
shop1Img.src = 'assets/image/town/shop1.png';
shop1Img.onload = () => { images.shop1 = shop1Img; imageLoaded(); };
shop1Img.onerror = () => { console.error('ไม่พบ shop1.png'); imageLoaded(); };

const shop2Img = new Image();
shop2Img.src = 'assets/image/town/shop2.png';
shop2Img.onload = () => { images.shop2 = shop2Img; imageLoaded(); };
shop2Img.onerror = () => { console.error('ไม่พบ shop2.png'); imageLoaded(); };

const shop3Img = new Image();
shop3Img.src = 'assets/image/town/shop3.png';
shop3Img.onload = () => { images.shop3 = shop3Img; imageLoaded(); };
shop3Img.onerror = () => { console.error('ไม่พบ shop3.png'); imageLoaded(); };

const shop4Img = new Image();
shop4Img.src = 'assets/image/town/shop4.png';
shop4Img.onload = () => { images.shop4 = shop4Img; imageLoaded(); };
shop4Img.onerror = () => { console.error('ไม่พบ shop4.png'); imageLoaded(); };

const backgroundImg = new Image();
backgroundImg.src = 'assets/image/town/bgtown.png';
backgroundImg.onload = () => { images.background = backgroundImg; imageLoaded(); };
backgroundImg.onerror = () => { console.error('ไม่พบ bgtown.png'); imageLoaded(); };

const energyBallImg = new Image();
energyBallImg.src = 'assets/image/effects/energyball.png';
energyBallImg.onload = () => { images.energyBall = energyBallImg; imageLoaded(); };
energyBallImg.onerror = () => { console.error('ไม่พบ energyball.png'); imageLoaded(); };

const campfireImg = new Image();
campfireImg.src = 'assets/image/deco/campfire.png';
campfireImg.onload = () => { images.campfire = campfireImg; imageLoaded(); };
campfireImg.onerror = () => { console.error('ไม่พบ campfire.png'); imageLoaded(); };

const cartImg = new Image();
cartImg.src = 'assets/image/deco/cart.png';
cartImg.onload = () => { images.cart = cartImg; imageLoaded(); };
cartImg.onerror = () => { console.error('ไม่พบ cart.png'); imageLoaded(); };

const treeImg = new Image();
treeImg.src = 'assets/image/deco/tree.png';
treeImg.onload = () => { images.tree = treeImg; imageLoaded(); };
treeImg.onerror = () => { console.error('ไม่พบ tree.png'); imageLoaded(); };

const rockImg = new Image();
rockImg.src = 'assets/image/deco/rock.png';
rockImg.onload = () => { images.rock = rockImg; imageLoaded(); };
rockImg.onerror = () => { console.error('ไม่พบ rock.png'); imageLoaded(); };

const monsterImg = new Image();
monsterImg.src = 'assets/image/enemies/monster.png';
monsterImg.onload = () => { images.monster = monsterImg; imageLoaded(); };
monsterImg.onerror = () => { console.error('ไม่พบ monster.png'); imageLoaded(); };

const coinImg = new Image();
coinImg.src = 'assets/image/items/coin.png';
coinImg.onload = () => { images.coin = coinImg; imageLoaded(); };
coinImg.onerror = () => { console.error('ไม่พบ coin.png'); imageLoaded(); };

// โหลดภาพไอเท็มดรอปตามความหายาก
const itemCommonImg = new Image();
itemCommonImg.src = 'assets/image/items/drop_common.png';
itemCommonImg.onload = () => { images.itemCommon = itemCommonImg; console.log('✅ โหลด drop_common.png'); imageLoaded(); };
itemCommonImg.onerror = () => { console.error('ไม่พบ drop_common.png'); imageLoaded(); };

const itemUncommonImg = new Image();
itemUncommonImg.src = 'assets/image/items/drop_uncommon.png';
itemUncommonImg.onload = () => { images.itemUncommon = itemUncommonImg; console.log('✅ โหลด drop_uncommon.png'); imageLoaded(); };
itemUncommonImg.onerror = () => { console.error('ไม่พบ drop_uncommon.png'); imageLoaded(); };

const itemRareImg = new Image();
itemRareImg.src = 'assets/image/items/drop_rare.png';
itemRareImg.onload = () => { images.itemRare = itemRareImg; console.log('✅ โหลด drop_rare.png'); imageLoaded(); };
itemRareImg.onerror = () => { console.error('ไม่พบ drop_rare.png'); imageLoaded(); };

const itemEpicImg = new Image();
itemEpicImg.src = 'assets/image/items/drop_epic.png';
itemEpicImg.onload = () => { images.itemEpic = itemEpicImg; console.log('✅ โหลด drop_epic.png'); imageLoaded(); };
itemEpicImg.onerror = () => { console.error('ไม่พบ drop_epic.png'); imageLoaded(); };

const itemLegendaryImg = new Image();
itemLegendaryImg.src = 'assets/image/items/drop_legendary.png';
itemLegendaryImg.onload = () => { images.itemLegendary = itemLegendaryImg; console.log('✅ โหลด drop_legendary.png'); imageLoaded(); };
itemLegendaryImg.onerror = () => { console.error('ไม่พบ drop_legendary.png'); imageLoaded(); };

const npc1Img = new Image();
npc1Img.src = 'assets/image/npc/npc1.png';
npc1Img.onload = () => { images.npc1 = npc1Img; imageLoaded(); };
npc1Img.onerror = () => { console.error('ไม่พบ npc1.png'); imageLoaded(); };

console.log('🎮 เริ่มต้นเกม... รอโหลดรูปภาพ');// ===== ระบบเควส =====
const questSystem = {
    quests: {},
    activeQuests: [],
    completedQuests: [],
    questCounter: 0
};

// ฐานข้อมูลเควส
const QUEST_DATABASE = {
    quest_001: {
        id: 'quest_001',
        name: 'นักล่ามือใหม่',
        description: 'กำจัดมอนสเตอร์ 5 ตัว',
        type: 'kill',
        target: 'any',
        required: 5,
        rewards: {
            coins: 50,
            exp: 100
        },
        difficulty: 'easy'
    },
    quest_002: {
        id: 'quest_002',
        name: 'นักสะสม',
        description: 'เก็บไอเท็ม Uncommon ขึ้นไป 3 ชิ้น',
        type: 'collect',
        target: 'uncommon',
        required: 3,
        rewards: {
            coins: 80,
            exp: 150
        },
        difficulty: 'medium'
    },
    quest_003: {
        id: 'quest_003',
        name: 'นักเดินทาง',
        description: 'เดินทางไปให้ได้ 500 เมตร',
        type: 'distance',
        required: 500,
        rewards: {
            coins: 100,
            exp: 200
        },
        difficulty: 'easy'
    },
    quest_004: {
        id: 'quest_004',
        name: 'มือปืนมืออาชีพ',
        description: 'ยิง Energy Ball โดน 20 ครั้ง',
        type: 'shoot',
        required: 20,
        rewards: {
            coins: 120,
            exp: 250
        },
        difficulty: 'medium'
    },
    quest_005: {
        id: 'quest_005',
        name: 'เศรษฐีมือใหม่',
        description: 'สะสมเหรียญทอง 200 เหรียญ',
        type: 'coins',
        required: 200,
        rewards: {
            coins: 300,
            exp: 300
        },
        difficulty: 'hard'
    }
};

// โหลดข้อมูลเควส
function loadQuestData() {
    const saved = localStorage.getItem('nocturne_quests');
    if (saved) {
        const data = JSON.parse(saved);
        questSystem.quests = data.quests || {};
        questSystem.activeQuests = data.activeQuests || [];
        questSystem.completedQuests = data.completedQuests || [];
    }
}

// บันทึกข้อมูลเควส
function saveQuestData() {
    localStorage.setItem('nocturne_quests', JSON.stringify({
        quests: questSystem.quests,
        activeQuests: questSystem.activeQuests,
        completedQuests: questSystem.completedQuests
    }));
}

// รับเควส
function acceptQuest(questId) {
    if (questSystem.activeQuests.includes(questId)) {
        alert('คุณรับเควสนี้แล้ว!');
        return;
    }
    
    if (questSystem.completedQuests.includes(questId)) {
        alert('คุณทำเควสนี้เสร็จแล้ว!');
        return;
    }
    
    if (questSystem.activeQuests.length >= 5) {
        alert('คุณมีเควสครบ 5 เควสแล้ว!');
        return;
    }
    
    questSystem.activeQuests.push(questId);
    questSystem.quests[questId] = {
        ...QUEST_DATABASE[questId],
        progress: 0,
        accepted: Date.now()
    };
    
    saveQuestData();
    alert('รับเควส: ' + QUEST_DATABASE[questId].name);
    console.log('✅ รับเควส:', questId);
}

// อัพเดทความคืบหน้า
function updateQuestProgress(type, target, amount = 1) {
    let updated = false;
    
    for (let questId of questSystem.activeQuests) {
        const quest = questSystem.quests[questId];
        if (!quest) continue;
        
        if (quest.type === type) {
            if (type === 'kill' || type === 'shoot' || type === 'collect') {
                if (quest.target === 'any' || quest.target === target) {
                    quest.progress += amount;
                    updated = true;
                    
                    if (quest.progress >= quest.required) {
                        completeQuest(questId);
                    }
                }
            } else if (type === 'distance' || type === 'coins') {
                quest.progress = amount;
                updated = true;
                
                if (quest.progress >= quest.required) {
                    completeQuest(questId);
                }
            }
        }
    }
    
    if (updated) {
        saveQuestData();
    }
}

// ทำเควสสำเร็จ
function completeQuest(questId) {
    const quest = questSystem.quests[questId];
    if (!quest) return;
    
    // ลบออกจากรายการ active
    const index = questSystem.activeQuests.indexOf(questId);
    if (index > -1) {
        questSystem.activeQuests.splice(index, 1);
    }
    
    // เพิ่มเข้า completed
    if (!questSystem.completedQuests.includes(questId)) {
        questSystem.completedQuests.push(questId);
    }
    
    // ให้รางวัล
    playerStats.coins += quest.rewards.coins;
    updateStatusUI();
    
    // แจ้งเตือน
    showFloatingText(player.x, player.y - 100, `เควสสำเร็จ! +${quest.rewards.coins} เหรียญ`);
    alert(`🎉 เควสสำเร็จ!\n${quest.name}\n\nรางวัล:\n💰 ${quest.rewards.coins} เหรียญทอง\n⭐ ${quest.rewards.exp} EXP`);
    
    saveQuestData();
    console.log('🎉 เควสสำเร็จ:', questId);
}

// ยกเลิกเควส
function abandonQuest(questId) {
    if (!confirm('ต้องการยกเลิกเควสนี้?')) {
        return;
    }
    
    const index = questSystem.activeQuests.indexOf(questId);
    if (index > -1) {
        questSystem.activeQuests.splice(index, 1);
        delete questSystem.quests[questId];
        saveQuestData();
        alert('ยกเลิกเควสแล้ว');
    }
}

// เปิดบอร์ดเควส
function openQuestBoard() {
    const modal = document.getElementById('shopModal');
    const content = document.getElementById('shopContent');
    
    if (!modal || !content) return;
    
    isShopOpen = true;
    isPaused = true;
    modal.style.display = 'flex';
    
    let html = `
        <div style="width: 100%; height: 100vh; background: #0a0604; display: flex;">
            <!-- ซ้าย: เควสที่รับแล้ว -->
            <div style="flex: 1; padding: 20px; overflow-y: auto; background: linear-gradient(135deg, #1a0f0a, #2a1510);">
                <h2 style="font-size: 42px; color: #d4af37; margin-bottom: 30px; text-align: center; text-shadow: 2px 2px 4px #000;">📋 เควสของฉัน</h2>
                
                <div style="margin-bottom: 40px;">
                    <h3 style="font-size: 24px; color: #f4d03f; margin-bottom: 20px;">🎯 เควสที่กำลังทำ (${questSystem.activeQuests.length}/5)</h3>
    `;
    
    if (questSystem.activeQuests.length === 0) {
        html += `<div style="padding: 15px; text-align: center; color: #888; font-size: 18px;">ยังไม่มีเควส<br>ไปรับเควสจากบอร์ดด้านขวา →</div>`;
    } else {
        for (let questId of questSystem.activeQuests) {
            const quest = questSystem.quests[questId];
            const percent = Math.min(100, (quest.progress / quest.required) * 100);
            const diffColor = quest.difficulty === 'easy' ? '#4CAF50' : quest.difficulty === 'medium' ? '#FFA726' : '#F44336';
            
            html += `
                <div style="background: rgba(0,0,0,0.5); border: 2px solid #d4af37; border-radius: 10px; padding: 20px; margin-bottom: 15px;">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                        <div>
                            <div style="font-size: 22px; font-weight: bold; color: #fff;">${quest.name}</div>
                            <div style="font-size: 14px; color: ${diffColor}; margin-top: 5px;">ความยาก: ${quest.difficulty === 'easy' ? 'ง่าย' : quest.difficulty === 'medium' ? 'ปานกลาง' : 'ยาก'}</div>
                        </div>
                        <button onclick="abandonQuest('${questId}')" style="padding: 8px 15px; background: #c0392b; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 14px;">ยกเลิก</button>
                    </div>
                    <div style="color: #bbb; margin-bottom: 15px;">${quest.description}</div>
                    <div style="margin-bottom: 15px;">
                        <div style="background: #333; height: 20px; border-radius: 10px; overflow: hidden;">
                            <div style="background: linear-gradient(90deg, #4CAF50, #8BC34A); height: 100%; width: ${percent}%; transition: width 0.3s;"></div>
                        </div>
                        <div style="text-align: right; color: #4CAF50; font-size: 14px; margin-top: 5px;">${quest.progress}/${quest.required}</div>
                    </div>
                    <div style="color: #FFD700; font-size: 16px;">
                        รางวัล: 💰 ${quest.rewards.coins} เหรียญ | ⭐ ${quest.rewards.exp} EXP
                    </div>
                </div>
            `;
        }
    }
    
    html += `
                </div>
                
                <div>
                    <h3 style="font-size: 24px; color: #4CAF50; margin-bottom: 20px;">✅ เควสที่ทำสำเร็จ (${questSystem.completedQuests.length})</h3>
    `;
    
    if (questSystem.completedQuests.length === 0) {
        html += `<div style="padding: 20px; text-align: center; color: #888;">ยังไม่มีเควสที่ทำสำเร็จ</div>`;
    } else {
        for (let questId of questSystem.completedQuests) {
            const quest = QUEST_DATABASE[questId];
            html += `
                <div style="background: rgba(76, 175, 80, 0.2); border: 2px solid #4CAF50; border-radius: 10px; padding: 15px; margin-bottom: 15px; opacity: 0.7;">
                    <div style="font-size: 18px; font-weight: bold; color: #4CAF50;">✓ ${quest.name}</div>
                    <div style="color: #999; font-size: 14px;">${quest.description}</div>
                </div>
            `;
        }
    }
    
    html += `
                </div>
            </div>
            
            <!-- ขวา: บอร์ดเควสที่รับได้ -->
            <div style="flex: 1; padding: 20px; overflow-y: auto; background: linear-gradient(135deg, #0f1a0a, #152a10); border-left: 3px solid #d4af37;">
                <h2 style="font-size: 42px; color: #d4af37; margin-bottom: 30px; text-align: center; text-shadow: 2px 2px 4px #000;">📢 บอร์ดประกาศเควส</h2>
    `;
    
    for (let questId in QUEST_DATABASE) {
        const quest = QUEST_DATABASE[questId];
        const isActive = questSystem.activeQuests.includes(questId);
        const isCompleted = questSystem.completedQuests.includes(questId);
        const diffColor = quest.difficulty === 'easy' ? '#4CAF50' : quest.difficulty === 'medium' ? '#FFA726' : '#F44336';
        
        html += `
            <div style="background: rgba(0,0,0,0.6); border: 2px solid ${isCompleted ? '#4CAF50' : isActive ? '#FFD700' : '#666'}; border-radius: 10px; padding: 15px; margin-bottom: 12px; ${isCompleted ? 'opacity: 0.5;' : ''}">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                    <div style="flex: 1;">
                        <div style="font-size: 28px; font-weight: bold; color: ${isCompleted ? '#4CAF50' : '#fff'}; margin-bottom: 5px;">
                            ${isCompleted ? '✓ ' : ''}${quest.name}
                        </div>
                        <div style="font-size: 14px; color: ${diffColor};">
                            ระดับ: ${quest.difficulty === 'easy' ? '⭐ ง่าย' : quest.difficulty === 'medium' ? '⭐⭐ ปานกลาง' : '⭐⭐⭐ ยาก'}
                        </div>
                    </div>
                    ${!isCompleted && !isActive ? `
                        <button onclick="acceptQuest('${questId}'); openQuestBoard();" style="padding: 12px 25px; background: linear-gradient(135deg, #d4af37, #f4d03f); color: #000; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; font-weight: bold;">รับเควส</button>
                    ` : isActive ? `
                        <div style="padding: 12px 25px; background: rgba(255, 215, 0, 0.3); border: 2px solid #FFD700; color: #FFD700; border-radius: 8px; font-size: 16px; font-weight: bold;">กำลังทำ...</div>
                    ` : `
                        <div style="padding: 12px 25px; background: rgba(76, 175, 80, 0.3); border: 2px solid #4CAF50; color: #4CAF50; border-radius: 8px; font-size: 16px; font-weight: bold;">สำเร็จ</div>
                    `}
                </div>
                
                <div style="color: #ccc; margin-bottom: 15px; font-size: 16px; line-height: 1.6;">${quest.description}</div>
                
                <div style="padding: 15px; background: rgba(212, 175, 55, 0.1); border-left: 3px solid #d4af37; border-radius: 5px;">
                    <div style="color: #FFD700; font-size: 18px; font-weight: bold; margin-bottom: 5px;">🎁 รางวัล:</div>
                    <div style="color: #f4d03f; font-size: 16px;">
                        💰 ${quest.rewards.coins} เหรียญทอง<br>
                        ⭐ ${quest.rewards.exp} ประสบการณ์
                    </div>
                </div>
            </div>
        `;
    }
    
    content.innerHTML = html;
}

// โหลดข้อมูลเมื่อเริ่มเกม
loadQuestData();

// ส่งออกฟังก์ชันให้ global
window.acceptQuest = acceptQuest;
window.abandonQuest = abandonQuest;
window.updateQuestProgress = updateQuestProgress;
window.openQuestBoard = openQuestBoard;

console.log('✅ ระบบเควสพร้อมแล้ว');
// ===== ระบบบอส =====
const bossSystem = {
    boss: null,
    bossSpawned: false,
    bossDefeated: false,
    bossSpawnDistance: 500 // เกิดที่ 4800m
};

const BOSS_DATA = {
    name: 'Dark Lord',
    size: 150,
    hp: 500, // 10 เท่าของ Tank (50)
    maxHp: 500,
    speed: 0.8,
    damage: 15,
    shootInterval: 120, // ยิงทุก 2 วินาที
    shootTimer: 0,
    color: '#8B0000',
    eyeColor: '#FF0000'
};

// ลูกยิงของบอส
const bossProjectiles = [];

function spawnBoss() {
    if (bossSystem.bossSpawned || bossSystem.bossDefeated) return;
    
    console.log('👹 บอสปรากฏตัว!');
    
    bossSystem.boss = {
        x: distanceTracker.startX + 500,
        y: ground.y - ground.offset - BOSS_DATA.size,
        size: BOSS_DATA.size,
        hp: BOSS_DATA.hp,
        maxHp: BOSS_DATA.maxHp,
        speed: BOSS_DATA.speed,
        direction: -1,
        damage: BOSS_DATA.damage,
        shootTimer: 0,
        shootInterval: BOSS_DATA.shootInterval,
        patrolStart: distanceTracker.startX + 400,
        patrolEnd: distanceTracker.startX + 600,
        phase: 1, // เฟส 1 = ยิงปกติ, เฟส 2 = ยิงเร็วขึ้น
        attackPattern: 0, // 0 = single shot, 1 = triple shot
        shakeTimer: 0,
        invulnerable: false
    };
    
    bossSystem.bossSpawned = true;
    
    // แสดงข้อความเตือน
    alert('⚠️ บอสปรากฏตัว!\n"Dark Lord" กำลังรอคุณอยู่...');
    showFloatingText(player.x, player.y - 100, '⚠️ BOSS BATTLE ⚠️');
}

function updateBoss() {
    const boss = bossSystem.boss;
    if (!boss || boss.hp <= 0) return;
    
    // เปลี่ยนเฟสเมื่อ HP < 50%
    if (boss.hp < boss.maxHp / 2 && boss.phase === 1) {
        boss.phase = 2;
        boss.shootInterval = 60; // ยิงเร็วขึ้น
        showFloatingText(boss.x, boss.y - 100, 'PHASE 2!');
        console.log('👹 บอสเข้าเฟส 2!');
    }
    
    // เคลื่อนที่
    boss.x += boss.speed * boss.direction;
    
    if (boss.x <= boss.patrolStart || boss.x >= boss.patrolEnd) {
        boss.direction *= -1;
    }
    
    // ระบบยิง
    boss.shootTimer++;
    if (boss.shootTimer >= boss.shootInterval) {
        boss.shootTimer = 0;
        
        // สลับแพทเทิร์น
        boss.attackPattern = (boss.attackPattern + 1) % 2;
        
        if (boss.attackPattern === 0) {
            // แพทเทิร์น 1: ยิงตรงไปหาผู้เล่น
            bossShootAtPlayer(boss);
        } else {
            // แพทเทิร์น 2: ยิง 3 ทิศทาง
            bossShootTriple(boss);
        }
    }
    
    // Shake effect
    if (boss.shakeTimer > 0) {
        boss.shakeTimer--;
    }
    
    // ชนผู้เล่น
    const dx = player.x - boss.x;
    const dy = player.y - boss.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < boss.size / 2 + player.size / 2) {
        playerStats.currentHP -= 0.5;
        if (playerStats.currentHP < 0) playerStats.currentHP = 0;
        updateStatusUI();
        
        
        if (playerStats.currentHP <= 0) {
            playerDeath();
        }
    }
}

function bossShootAtPlayer(boss) {
    const dx = player.x - boss.x;
    const dy = player.y - boss.y;
    const angle = Math.atan2(dy, dx);
    
    bossProjectiles.push({
        x: boss.x,
        y: boss.y,
        vx: Math.cos(angle) * 8,
        vy: Math.sin(angle) * 8,
        size: 20,
        damage: boss.damage,
        color: '#FF0000'
    });
    
    playShootSound();
}

function bossShootTriple(boss) {
    const angles = [-0.3, 0, 0.3]; // ซ้าย กลาง ขวา
    
    for (let angleOffset of angles) {
        const dx = player.x - boss.x;
        const dy = player.y - boss.y;
        const baseAngle = Math.atan2(dy, dx);
        const angle = baseAngle + angleOffset;
        
        bossProjectiles.push({
            x: boss.x,
            y: boss.y,
            vx: Math.cos(angle) * 8,
            vy: Math.sin(angle) * 8,
            size: 20,
            damage: boss.damage,
            color: '#FF0000'
        });
    }
    
    playShootSound();
}

function updateBossProjectiles() {
    for (let i = bossProjectiles.length - 1; i >= 0; i--) {
        const proj = bossProjectiles[i];
        proj.x += proj.vx;
        proj.y += proj.vy;
        
        // ลบถ้าออกจากจอ
        if (proj.x < camera.x - 100 || proj.x > camera.x + canvas.width + 100 ||
            proj.y < 0 || proj.y > canvas.height) {
            bossProjectiles.splice(i, 1);
            continue;
        }
        
        // ชนผู้เล่น
        const dx = player.x - proj.x;
        const dy = player.y - proj.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < proj.size + player.size / 2) {
            playerStats.currentHP -= proj.damage;
            if (playerStats.currentHP < 0) playerStats.currentHP = 0;
            updateStatusUI();
            bossProjectiles.splice(i, 1);
            playHitSound();
            
            
            if (playerStats.currentHP <= 0) {
                playerDeath();
            }
        }
    }
}

function checkBossHit(ball) {
    const boss = bossSystem.boss;
    if (!boss || boss.hp <= 0 || boss.invulnerable) return false;
    
    const dx = ball.x - boss.x;
    const dy = ball.y - boss.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < ball.size + boss.size / 2) {
        boss.hp -= ball.damage;
        boss.shakeTimer = 10;
        playHitSound();
        
        if (boss.hp <= 0) {
            boss.hp = 0;
            defeatBoss();
        }
        
        return true;
    }
    
    return false;
}

function defeatBoss() {
    console.log('🎉 บอสพ่ายแพ้!');
    bossSystem.bossDefeated = true;
    
    // ดรอปรางวัล
    for (let i = 0; i < 10; i++) {
        dropCoin(bossSystem.boss.x + (Math.random() - 0.5) * 100, bossSystem.boss.y);
    }
    
    // เล่นวิดีโอจบเกม
    setTimeout(() => {
        playEndingVideo();
    }, 2000);
}

function playEndingVideo() {
    // สร้าง overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: absolute;
        inset: 0;
        background: #000;
        z-index: 99999;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
    `;
    
    // ข้อความจบเกม
    const endText = document.createElement('div');
    endText.style.cssText = `
        font-size: 48px;
        color: #FFD700;
        text-align: center;
        margin-bottom: 30px;
        font-weight: bold;
        text-shadow: 2px 2px 4px #000;
    `;
    endText.innerHTML = `
        <div style="font-size: 64px; margin-bottom: 20px;">🎉 ยินดีด้วย! 🎉</div>
        <div>คุณเอาชนะ Dark Lord แล้ว!</div>
        <div style="font-size: 32px; margin-top: 20px; color: #fff;">ขอบคุณที่เล่น Nocturne</div>
    `;
    
    // วิดีโอ (ถ้ามี)
    const video = document.createElement('video');
    video.style.cssText = `
        max-width: 80%;
        max-height: 60%;
        margin: 20px;
        border: 4px solid #FFD700;
        border-radius: 10px;
    `;
    video.src = 'assets/video/ending.mp4'; // ใส่วิดีโอที่นี่
    video.autoplay = true;
    video.controls = true;
    
    video.onerror = () => {
        // ถ้าไม่มีวิดีโอ แสดงข้อความแทน
        video.style.display = 'none';
        const noVideo = document.createElement('div');
        noVideo.style.cssText = 'font-size: 24px; color: #ccc; margin: 20px;';
        noVideo.textContent = '(วิดีโอจบเกม)';
        overlay.appendChild(noVideo);
    };
    
    // ปุ่มกลับหน้าหลัก
    const backButton = document.createElement('button');
    backButton.textContent = 'กลับหน้าหลัก';
    backButton.style.cssText = `
        margin-top: 30px;
        padding: 20px 50px;
        font-size: 24px;
        background: linear-gradient(135deg, #FFD700, #FFA500);
        color: #000;
        border: none;
        border-radius: 10px;
        cursor: pointer;
        font-weight: bold;
        box-shadow: 0 4px 15px rgba(255, 215, 0, 0.5);
    `;
    
    backButton.onclick = () => {
        window.location.href = 'INDEXA1.html';
    };
    
    // กลับอัตโนมัติหลัง 10 วินาที
    let countdown = 10;
    const countdownText = document.createElement('div');
    countdownText.style.cssText = 'font-size: 18px; color: #888; margin-top: 10px;';
    countdownText.textContent = `กลับหน้าหลักอัตโนมัติใน ${countdown} วินาที...`;
    
    const countdownInterval = setInterval(() => {
        countdown--;
        countdownText.textContent = `กลับหน้าหลักอัตโนมัติใน ${countdown} วินาที...`;
        
        if (countdown <= 0) {
            clearInterval(countdownInterval);
            window.location.href = 'INDEXA1.html';
        }
    }, 1000);
    
    overlay.appendChild(endText);
    overlay.appendChild(video);
    overlay.appendChild(backButton);
    overlay.appendChild(countdownText);
    document.body.appendChild(overlay);
}

function drawBoss() {
    const boss = bossSystem.boss;
    if (!boss || boss.hp <= 0) return;
    
    const screenX = boss.x - camera.x;
    const screenY = boss.y;
    
    ctx.save();
    
    // Shake effect
    if (boss.shakeTimer > 0) {
        ctx.translate(Math.random() * 4 - 2, Math.random() * 4 - 2);
    }
    
    // วาดร่างบอส
    if (images.monster) {
        ctx.drawImage(images.monster, screenX - boss.size / 2, screenY - boss.size / 2, boss.size, boss.size);
    } else {
        // วาดบอสแบบง่าย
        ctx.fillStyle = BOSS_DATA.color;
        ctx.beginPath();
        ctx.arc(screenX, screenY, boss.size / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // ดวงตา
        ctx.fillStyle = BOSS_DATA.eyeColor;
        ctx.beginPath();
        ctx.arc(screenX - 20, screenY - 10, 10, 0, Math.PI * 2);
        ctx.arc(screenX + 20, screenY - 10, 10, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.restore();
    
    // ชื่อบอส
    ctx.fillStyle = '#FF0000';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 4;
    ctx.strokeText('👹 ' + BOSS_DATA.name, screenX, screenY - boss.size / 2 - 40);
    ctx.fillText('👹 ' + BOSS_DATA.name, screenX, screenY - boss.size / 2 - 40);
    
    // HP Bar
    const barWidth = boss.size * 1.5;
    const barHeight = 15;
    const barY = screenY - boss.size / 2 - 20;
    
    // พื้นหลัง
    ctx.fillStyle = '#000';
    ctx.fillRect(screenX - barWidth / 2 - 2, barY - 2, barWidth + 4, barHeight + 4);
    
    // แถบแดง
    ctx.fillStyle = '#8B0000';
    ctx.fillRect(screenX - barWidth / 2, barY, barWidth, barHeight);
    
    // แถบเขียว (HP)
    const hpPercent = boss.hp / boss.maxHp;
    ctx.fillStyle = hpPercent > 0.5 ? '#00ff00' : hpPercent > 0.25 ? '#ffff00' : '#ff0000';
    ctx.fillRect(screenX - barWidth / 2, barY, barWidth * hpPercent, barHeight);
    
    // ข้อความ HP
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px Arial';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.strokeText(`${boss.hp}/${boss.maxHp}`, screenX, barY + 11);
    ctx.fillText(`${boss.hp}/${boss.maxHp}`, screenX, barY + 11);
}

function drawBossProjectiles() {
    for (let proj of bossProjectiles) {
        const screenX = proj.x - camera.x;
        
        // เอฟเฟกต์เรืองแสง
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = proj.color;
        ctx.beginPath();
        ctx.arc(screenX, proj.y, proj.size + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // ลูกยิง
        ctx.fillStyle = proj.color;
        ctx.beginPath();
        ctx.arc(screenX, proj.y, proj.size, 0, Math.PI * 2);
        ctx.fill();
        
        // ขอบ
        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

// Export
window.bossSystem = bossSystem;
window.spawnBoss = spawnBoss;
window.updateBoss = updateBoss;
window.updateBossProjectiles = updateBossProjectiles;
window.checkBossHit = checkBossHit;
window.drawBoss = drawBoss;
window.drawBossProjectiles = drawBossProjectiles;

console.log('✅ ระบบบอสพร้อมแล้ว');
// ===== ระบบตายและ Respawn =====
let isRespawning = false;

function playerDeath() {
    if (isRespawning) return;
    isRespawning = true;
    
    console.log('💀 ผู้เล่นตาย');
    playDeadSound();
    isPaused = true;
    
    // Fade to black
    const fadeOverlay = document.createElement('div');
    fadeOverlay.id = 'fadeOverlay';
    fadeOverlay.style.cssText = `
        position: absolute;
        inset: 0;
        background: #000;
        opacity: 0;
        z-index: 9998;
        transition: opacity 2s;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
    `;
    
    const deathText = document.createElement('div');
    deathText.style.cssText = `
        font-size: 48px;
        color: #ff0000;
        font-weight: bold;
        opacity: 0;
        transition: opacity 1s 1s;
        text-shadow: 2px 2px 8px #000;
    `;
    deathText.textContent = 'You Died...';
    
    const respawnText = document.createElement('div');
    respawnText.style.cssText = `
        font-size: 24px;
        color: #fff;
        margin-top: 20px;
        opacity: 0;
        transition: opacity 1s 2s;
    `;
    respawnText.textContent = 'กำลัง Respawn...';
    
    fadeOverlay.appendChild(deathText);
    fadeOverlay.appendChild(respawnText);
    document.body.appendChild(fadeOverlay);
    
    // เริ่ม fade
    setTimeout(() => {
        fadeOverlay.style.opacity = '1';
        deathText.style.opacity = '1';
        respawnText.style.opacity = '1';
    }, 100);
    
    // Respawn หลัง 4 วินาที
    setTimeout(() => {
        respawnPlayer();
        
        // Fade out
        fadeOverlay.style.opacity = '0';
        setTimeout(() => {
            fadeOverlay.remove();
            isRespawning = false;
            isPaused = false;
        }, 2000);
    }, 4000);
}

function respawnPlayer() {
    // รีเซ็ตตำแหน่ง
    player.x = 400;
    player.y = ground.y - ground.offset - player.size;
    camera.x = 0;
    player.velocityY = 0;
    player.isJumping = false;
    
    // HP 10%
    playerStats.currentHP = Math.floor(playerStats.maxHP * 0.1);
    if (playerStats.currentHP < 1) playerStats.currentHP = 1;
    
    // MP เต็ม
    playerStats.currentMP = playerStats.maxMP;
    
    updateStatusUI();
    
    // เซฟเกม
    saveGame();
    
    console.log('✨ Respawn สำเร็จ - HP:', playerStats.currentHP);
}

// Export
window.playerDeath = playerDeath;
window.respawnPlayer = respawnPlayer;

// ===== ระบบแสดงเควสใต้ Status =====
function createQuestTracker() {
    const existing = document.getElementById('questTracker');
    if (existing) existing.remove();
    
    const tracker = document.createElement('div');
    tracker.id = 'questTracker';
    tracker.style.cssText = `
        position: absolute;
        top: 140px;
        left: 20px;
        min-width: 300px;
        max-width: 350px;
        background: rgba(0, 0, 0, 0.7);
        border: 2px solid #d4af37;
        border-radius: 8px;
        padding: 20px;
        color: white;
        font-size: 14px;
        z-index: 100;
        backdrop-filter: blur(4px);
    `;
    
    document.body.appendChild(tracker);
}

function updateQuestTracker() {
    const tracker = document.getElementById('questTracker');
    if (!tracker) return;
    
    if (!questSystem.activeQuests || questSystem.activeQuests.length === 0) {
        tracker.style.display = 'none';
        return;
    }
    
    tracker.style.display = 'block';
    
    let html = '<div style="font-size: 16px; font-weight: bold; color: #d4af37; margin-bottom: 8px; border-bottom: 1px solid #d4af37; padding-bottom: 5px;">📋 เควสปัจจุบัน</div>';
    
    for (let questId of questSystem.activeQuests.slice(0, 3)) {
        const quest = questSystem.quests[questId];
        if (!quest) continue;
        
        const percent = Math.min(100, (quest.progress / quest.required) * 100);
        const color = percent >= 100 ? '#4CAF50' : '#FFD700';
        
        html += `
            <div style="margin-bottom: 8px; padding: 6px; background: rgba(255,255,255,0.05); border-radius: 4px;">
                <div style="font-size: 13px; font-weight: bold; color: ${color}; margin-bottom: 3px;">${quest.name}</div>
                <div style="font-size: 12px; color: #bbb; margin-bottom: 4px;">${quest.progress}/${quest.required}</div>
                <div style="background: #333; height: 6px; border-radius: 3px; overflow: hidden;">
                    <div style="background: ${color}; height: 100%; width: ${percent}%; transition: width 0.3s;"></div>
                </div>
            </div>
        `;
    }
    
    if (questSystem.activeQuests.length > 3) {
        html += `<div style="font-size: 12px; color: #888; text-align: center;">+${questSystem.activeQuests.length - 3} เควสอื่นๆ</div>`;
    }
    
    tracker.innerHTML = html;
}

// สร้างตอนโหลดเกม
createQuestTracker();
setInterval(updateQuestTracker, 500);

window.updateQuestTracker = updateQuestTracker;

console.log('✅ ระบบปรับปรุงพร้อมแล้ว');
// ===== ระบบมอนสเตอร์แบบเซ็ท (ไม่ใช่ Chunk) =====
function generateAllMonsters() {
    console.log('🐲 เริ่มสร้างมอนสเตอร์ทั้งหมด...');
    
    // สร้างมอนสเตอร์ทุกๆ 800px (80m) จาก 2000 ถึง 10000 - ลดความหนาแน่น
    for (let x = 2000; x <= 10000; x += 800) {
        const monsterCount = 1 + Math.floor(Math.random() * 2); // 1-2 ตัว
        
        for (let i = 0; i < monsterCount; i++) {
            const monsterX = x + (i * 120) + Math.random() * 80;
            spawnMonster(monsterX);
        }
    }
    
    console.log('✅ สร้างมอนสเตอร์เสร็จ:', monsters.length, 'ตัว');
}