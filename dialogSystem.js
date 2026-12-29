// ====== DIALOG SYSTEM ======
// ระบบไดอะล็อกแบบ Visual Novel

class DialogSystem {
    constructor() {
        this.isActive = false;
        this.currentDialog = null;
        this.currentIndex = 0;
        this.textSpeed = 50; // มิลลิวินาที/ตัวอักษร
        this.isTyping = false;
        this.currentText = '';
        this.fullText = '';
        this.skipTyping = false;
        
        this.createDialogUI();
    }

    createDialogUI() {
        // สร้าง Dialog Box
        const dialogBox = document.createElement('div');
        dialogBox.id = 'dialogBox';
        dialogBox.style.cssText = `
            display: none;
            position: fixed;
            bottom: 50px;
            left: 50%;
            transform: translateX(-50%);
            width: 90%;
            max-width: 1000px;
            height: 200px;
            background: linear-gradient(135deg, rgba(40, 40, 20, 0.95), rgba(60, 50, 30, 0.95));
            border: 4px solid #d4af37;
            border-radius: 15px;
            box-shadow: 0 0 30px rgba(212, 175, 55, 0.5), inset 0 0 20px rgba(212, 175, 55, 0.1);
            z-index: 1500;
            padding: 20px;
            font-family: Arial, sans-serif;
        `;

        // Character Portrait Container
        const portraitContainer = document.createElement('div');
        portraitContainer.id = 'portraitContainer';
        portraitContainer.style.cssText = `
            position: absolute;
            right: 20px;
            top: -120px;
            width: 200px;
            height: 250px;
            transition: all 0.3s ease;
        `;

        // Player Portrait
        const playerPortrait = document.createElement('div');
        playerPortrait.id = 'playerPortrait';
        playerPortrait.style.cssText = `
            position: absolute;
            left: -220px;
            top: -120px;
            width: 200px;
            height: 250px;
            background: #333;
            border: 3px solid #d4af37;
            border-radius: 10px;
            opacity: 0.5;
            transition: all 0.3s ease;
            background-size: cover;
            background-position: center;
        `;

        // NPC Portrait
        const npcPortrait = document.createElement('img');
        npcPortrait.id = 'npcPortrait';
        npcPortrait.style.cssText = `
            width: 100%;
            height: 100%;
            object-fit: cover;
            border: 3px solid #d4af37;
            border-radius: 10px;
            opacity: 0.5;
            transition: all 0.3s ease;
            filter: brightness(0.7);
        `;

        portraitContainer.appendChild(npcPortrait);

        // Speaker Name
        const speakerName = document.createElement('div');
        speakerName.id = 'speakerName';
        speakerName.style.cssText = `
            color: #d4af37;
            font-size: 22px;
            font-weight: bold;
            margin-bottom: 10px;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
        `;

        // Dialog Text
        const dialogText = document.createElement('div');
        dialogText.id = 'dialogText';
        dialogText.style.cssText = `
            color: #fff;
            font-size: 18px;
            line-height: 1.6;
            min-height: 100px;
            max-height: 120px;
            overflow-y: auto;
            text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
        `;

        // Continue Indicator
        const continueIndicator = document.createElement('div');
        continueIndicator.id = 'continueIndicator';
        continueIndicator.textContent = '▼';
        continueIndicator.style.cssText = `
            position: absolute;
            bottom: 10px;
            right: 20px;
            color: #d4af37;
            font-size: 24px;
            animation: bounce 1s infinite;
            display: none;
        `;

        // เพิ่ม CSS Animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes bounce {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-10px); }
            }
            @keyframes glow {
                0%, 100% { box-shadow: 0 0 20px rgba(212, 175, 55, 0.5); }
                50% { box-shadow: 0 0 40px rgba(212, 175, 55, 0.8); }
            }
        `;
        document.head.appendChild(style);

        dialogBox.appendChild(playerPortrait);
        dialogBox.appendChild(portraitContainer);
        dialogBox.appendChild(speakerName);
        dialogBox.appendChild(dialogText);
        dialogBox.appendChild(continueIndicator);
        document.body.appendChild(dialogBox);

        this.dialogBox = dialogBox;
        this.speakerName = speakerName;
        this.dialogText = dialogText;
        this.continueIndicator = continueIndicator;
        this.npcPortrait = npcPortrait;
        this.playerPortrait = playerPortrait;
    }

    // เริ่มบทสนทนา
    startDialog(dialogData) {
        this.currentDialog = dialogData;
        this.currentIndex = 0;
        this.isActive = true;
        this.dialogBox.style.display = 'block';
        
        // หยุดเกม
        if (window.pauseGame) window.pauseGame();
        
        this.showNextLine();
    }

    // แสดงบรรทัดถัดไป
    showNextLine() {
        if (this.currentIndex >= this.currentDialog.length) {
            this.endDialog();
            return;
        }

        const line = this.currentDialog[this.currentIndex];
        this.speakerName.textContent = line.speaker;
        this.fullText = line.text;
        this.currentText = '';
        this.continueIndicator.style.display = 'none';

        // ตั้งค่ารูปภาพ
        if (line.npcImage) {
            this.npcPortrait.src = line.npcImage;
        }

        // เปลี่ยนการเรืองแสง
        if (line.speaker === 'Kard' || line.isPlayer) {
            this.highlightPlayer();
        } else {
            this.highlightNPC();
        }

        this.typeText();
    }

    // พิมพ์ข้อความทีละตัว
    typeText() {
        this.isTyping = true;
        let index = 0;

        const typeInterval = setInterval(() => {
            if (this.skipTyping) {
                this.currentText = this.fullText;
                this.dialogText.textContent = this.currentText;
                clearInterval(typeInterval);
                this.isTyping = false;
                this.skipTyping = false;
                this.continueIndicator.style.display = 'block';
                return;
            }

            if (index < this.fullText.length) {
                this.currentText += this.fullText[index];
                this.dialogText.textContent = this.currentText;
                index++;
            } else {
                clearInterval(typeInterval);
                this.isTyping = false;
                this.continueIndicator.style.display = 'block';
            }
        }, this.textSpeed);
    }

    // เน้นผู้เล่น
    highlightPlayer() {
        this.playerPortrait.style.opacity = '1';
        this.playerPortrait.style.filter = 'brightness(1.2)';
        this.playerPortrait.style.animation = 'glow 2s infinite';
        
        this.npcPortrait.style.opacity = '0.5';
        this.npcPortrait.style.filter = 'brightness(0.7)';
        this.npcPortrait.style.animation = 'none';
    }

    // เน้น NPC
    highlightNPC() {
        this.npcPortrait.style.opacity = '1';
        this.npcPortrait.style.filter = 'brightness(1.2)';
        this.npcPortrait.style.animation = 'glow 2s infinite';
        
        this.playerPortrait.style.opacity = '0.5';
        this.playerPortrait.style.filter = 'brightness(0.7)';
        this.playerPortrait.style.animation = 'none';
    }

    // ข้ามการพิมพ์หรือไปบรรทัดถัดไป
    advance() {
        if (this.isTyping) {
            this.skipTyping = true;
        } else {
            this.currentIndex++;
            this.showNextLine();
        }
    }

    // จบบทสนทนา
    endDialog() {
        this.isActive = false;
        this.dialogBox.style.display = 'none';
        this.currentDialog = null;
        
        // กลับมาเล่นเกมต่อ
        if (window.resumeGame) window.resumeGame();
    }

    // ตั้งรูปผู้เล่น
    setPlayerPortrait(imageUrl) {
        this.playerPortrait.style.backgroundImage = `url(${imageUrl})`;
    }
}

// สร้าง instance
const dialogSystem = new DialogSystem();

// ตัวอย่างการใช้งาน:
/*
dialogSystem.setPlayerPortrait('assets/image/profile/kard.png');

const exampleDialog = [
    {
        speaker: 'ชาวบ้าน',
        text: 'สวัสดีครับนักผจญภัย! คุณมาที่นี่ทำอะไร?',
        npcImage: 'assets/image/npc/villager.png'
    },
    {
        speaker: 'Kard',
        text: 'ผมกำลังมองหาสัตว์ประหลาดที่อยู่แถวนี้ครับ',
        isPlayer: true
    },
    {
        speaker: 'ชาวบ้าน',
        text: 'โอ้! ระวังตัวด้วยนะ พวกมันอันตรายมาก!',
        npcImage: 'assets/image/npc/villager.png'
    }
];

dialogSystem.startDialog(exampleDialog);
*/