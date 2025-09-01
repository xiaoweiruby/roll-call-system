/**
 * 🎯 点名网页核心脚本
 * 实现随机点名、速度调节、文件导入、本地存储等功能
 */

// 全局变量和状态管理
class RollCallApp {
    constructor() {
        // 🎲 点名状态
        this.isRolling = false;
        this.rollInterval = null;
        this.currentSpeed = 100; // 毫秒
        this.rollCount = 0;
        
        // 📊 学生数据
        this.students = [];
        this.calledStudents = new Set();
        this.currentIndex = 0;
        
        // 🎨 DOM元素引用
        this.elements = {};
        
        // 🎯 点名模式
        this.rollMode = 'random'; // 'random' 或 'sequential'
        this.sequentialIndex = 0; // 正序点名的当前索引
        
        // 🔧 初始化应用
        this.init();
    }
    
    /**
     * 🚀 初始化应用
     */
    init() {
        this.initElements();
        this.loadStudentsFromStorage();
        this.bindEvents();
        this.updateDisplay();
        this.createFloatingEmojis();
    }
    
    /**
     * 🎯 获取DOM元素引用
     */
    initElements() {
        this.elements = {
            // 点名显示
            currentName: document.getElementById('currentName'),
            nameEffects: document.querySelector('.name-effects'),
            
            // 控制按钮
            startBtn: document.getElementById('startBtn'),
            stopBtn: document.getElementById('stopBtn'),
            resetBtn: document.getElementById('resetBtn'),
            
            // 点名模式
            rollModeRadios: document.querySelectorAll('input[name="rollMode"]'),
            
            // 速度控制
            speedSlider: document.getElementById('speedSlider'),
            speedDisplay: document.getElementById('speedValue'),
            
            // 统计信息
            totalCount: document.getElementById('totalCount'),
            calledCount: document.getElementById('calledCount'),
            remainingCount: document.getElementById('remainingCount'),
            
            // 学生管理
            importBtn: document.getElementById('importBtn'),
            addBtn: document.getElementById('addStudentBtn'),
            clearBtn: document.getElementById('clearAllBtn'),
            fileInput: document.getElementById('fileInput'),
            importZone: document.getElementById('dropZone'),
            importArea: document.getElementById('importArea'),
            addStudentArea: document.getElementById('addStudentArea'),
            studentInput: document.getElementById('studentNameInput'),
            confirmBtn: document.getElementById('confirmAddBtn'),
            studentList: document.getElementById('studentList'),
            emptyState: document.getElementById('emptyState'),
            
            // 模板下载
            csvTemplateBtn: document.getElementById('downloadCsvTemplate'),
            txtTemplateBtn: document.getElementById('downloadTxtTemplate'),
            
            // 模态框
            resultModal: document.getElementById('resultModal'),
            resultName: document.getElementById('resultName'),
            resultInfo: document.querySelector('.result-info'),
            continueBtn: document.getElementById('continueBtn'),
            finishBtn: document.getElementById('finishBtn'),
            closeBtn: document.getElementById('closeModal')
        };
    }
    
    /**
     * 🎪 创建浮动装饰元素
     */
    createFloatingEmojis() {
        const emojis = ['🎯', '🎲', '⭐', '🎉', '🌟'];
        const container = document.querySelector('.background-decoration');
        
        emojis.forEach((emoji, index) => {
            const element = document.createElement('div');
            element.className = 'floating-emoji';
            element.textContent = emoji;
            element.style.animationDelay = `${index}s`;
            container.appendChild(element);
        });
    }
    
    /**
     * 🎉 创建礼花特效
     */
    createConfettiEffect() {
        // 创建礼花容器
        const confettiContainer = document.createElement('div');
        confettiContainer.className = 'confetti-container';
        document.body.appendChild(confettiContainer);
        
        // 创建多个礼花片
        const confettiCount = 50;
        const colors = ['#ff6b35', '#f7931e', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'];
        
        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti-piece';
            
            // 随机位置和颜色
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDelay = Math.random() * 0.5 + 's';
            
            // 随机大小
            const size = Math.random() * 8 + 4;
            confetti.style.width = size + 'px';
            confetti.style.height = size + 'px';
            
            confettiContainer.appendChild(confetti);
        }
        
        // 创建中心爆炸效果
        this.createConfettiBurst();
        
        // 3秒后移除礼花容器
        setTimeout(() => {
            if (confettiContainer.parentNode) {
                document.body.removeChild(confettiContainer);
            }
        }, 4000);
    }
    
    /**
     * 💥 创建礼花爆炸效果
     */
    createConfettiBurst() {
        const burstContainer = document.createElement('div');
        burstContainer.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            pointer-events: none;
            z-index: 10000;
        `;
        document.body.appendChild(burstContainer);
        
        const burstCount = 20;
        const colors = ['#ff6b35', '#f7931e', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'];
        
        for (let i = 0; i < burstCount; i++) {
            const burst = document.createElement('div');
            burst.className = 'confetti-burst';
            
            // 随机方向和距离
            const angle = (360 / burstCount) * i;
            const distance = Math.random() * 100 + 50;
            const x = Math.cos(angle * Math.PI / 180) * distance;
            const y = Math.sin(angle * Math.PI / 180) * distance;
            
            burst.style.cssText = `
                position: absolute;
                left: ${x}px;
                top: ${y}px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                animation-delay: ${Math.random() * 0.2}s;
            `;
            
            burstContainer.appendChild(burst);
        }
        
        // 1.5秒后移除爆炸容器
        setTimeout(() => {
            if (burstContainer.parentNode) {
                document.body.removeChild(burstContainer);
            }
        }, 1500);
    }
    
    /**
     * 🔗 绑定事件监听器
     */
    bindEvents() {
        // 检查所有必需元素是否存在
        const requiredElements = [
            'startBtn', 'stopBtn', 'resetBtn', 'speedSlider', 'importBtn', 
            'addBtn', 'clearBtn', 'fileInput', 'confirmBtn', 'studentInput',
            'continueBtn', 'finishBtn', 'closeBtn', 'resultModal'
        ];
        
        for (const elementName of requiredElements) {
            if (!this.elements[elementName]) {
                console.error(`元素 ${elementName} 未找到`);
                return;
            }
        }
        
        // 控制按钮事件
        this.elements.startBtn.addEventListener('click', () => this.startRoll());
        this.elements.stopBtn.addEventListener('click', () => this.stopRoll());
        this.elements.resetBtn.addEventListener('click', () => this.resetRoll());
        
        // 点名模式事件
        this.elements.rollModeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => this.updateRollMode(e.target.value));
        });
        
        // 速度控制事件
        this.elements.speedSlider.addEventListener('input', (e) => this.updateSpeed(e.target.value));
        
        // 学生管理事件
        this.elements.importBtn.addEventListener('click', () => this.toggleImportArea());
        this.elements.addBtn.addEventListener('click', () => this.toggleAddStudentArea());
        this.elements.clearBtn.addEventListener('click', () => this.clearAllStudents());
        this.elements.fileInput.addEventListener('change', (e) => this.handleFileImport(e));
        this.elements.confirmBtn.addEventListener('click', () => this.addStudent());
        this.elements.studentInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addStudent();
        });
        
        // 拖拽导入事件
        this.bindDragEvents();
        
        // 模板下载事件
        this.elements.csvTemplateBtn.addEventListener('click', () => this.downloadTemplate('csv'));
        this.elements.txtTemplateBtn.addEventListener('click', () => this.downloadTemplate('txt'));
        
        // 模态框事件
        this.elements.continueBtn.addEventListener('click', () => this.continueRoll());
        this.elements.finishBtn.addEventListener('click', () => this.closeModal());
        this.elements.closeBtn.addEventListener('click', () => this.closeModal());
        this.elements.resultModal.addEventListener('click', (e) => {
            if (e.target === this.elements.resultModal) this.closeModal();
        });
        
        // 滚轮事件（速度调节）
        document.addEventListener('wheel', (e) => this.handleWheelSpeed(e), { passive: false });
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }
    
    /**
     * 🎲 开始点名
     */
    startRoll() {
        if (this.students.length === 0) {
            this.showNotification('请先添加学生名单！', 'warning');
            return;
        }
        
        if (this.calledStudents.size >= this.students.length) {
            this.showNotification('所有学生都已被点名！', 'info');
            return;
        }
        
        this.isRolling = true;
        this.rollCount = 0;
        this.updateControlButtons();
        
        // 根据点名模式决定是否使用滚动动画
        if (this.rollMode === 'sequential') {
            // 正序点名：直接显示结果，无滚动动画
            this.directSelectStudent();
        } else {
            // 乱序点名：使用滚动动画
            this.elements.currentName.classList.add('rolling');
            this.rollInterval = setInterval(() => {
                this.rollNames();
            }, this.currentSpeed);
        }
        
        this.showNotification('🎯 开始点名！', 'success');
    }
    
    /**
     * 🎯 执行点名滚动（仅用于乱序点名）
     */
    rollNames() {
        // 获取未被点名的学生
        const availableStudents = this.students.filter((_, index) => !this.calledStudents.has(index));
        
        if (availableStudents.length === 0) {
            this.stopRoll();
            return;
        }
        
        // 乱序点名：随机选择一个学生进行滚动显示
        const randomIndex = Math.floor(Math.random() * availableStudents.length);
        const selectedStudent = availableStudents[randomIndex];
        const studentIndex = this.students.findIndex(s => s.name === selectedStudent.name) + 1;
        
        if (selectedStudent) {
            // 显示序号和姓名
            const displayName = selectedStudent.name;
            this.elements.currentName.textContent = `${studentIndex}. ${displayName}`;
            // 存储当前选中的学生索引，供stopRoll使用
            this.currentSelectedIndex = this.students.findIndex(s => s.name === selectedStudent.name);
        }
        
        this.rollCount++;
        
        // 增加滚动次数后停止
        if (this.rollCount > 20 + Math.random() * 30) {
            this.stopRoll();
        }
    }
    
    /**
     * ⚡ 正序点名直接选择学生
     */
    directSelectStudent() {
        // 获取未被点名的学生索引
        const availableIndices = this.students
            .map((_, index) => index)
            .filter(index => !this.calledStudents.has(index));
        
        if (availableIndices.length === 0) {
            this.isRolling = false;
            this.updateControlButtons();
            this.showNotification('所有学生都已被点名！', 'info');
            return;
        }
        
        // 选择最小的可用索引（保持顺序）
        const targetIndex = availableIndices[0];
        const selectedStudent = this.students[targetIndex];
        const studentIndex = targetIndex + 1;
        
        // 直接显示选中的学生
        const displayName = selectedStudent.name;
        this.elements.currentName.textContent = `${studentIndex}. ${displayName}`;
        
        // 添加选中动画效果
        this.elements.currentName.classList.add('selected');
        
        // 标记为已点名
        this.calledStudents.add(targetIndex);
        this.saveStudentsToStorage();
        
        // 显示结果模态框
        setTimeout(() => {
            this.showResult(selectedStudent);
            this.isRolling = false;
            this.updateControlButtons();
            this.updateDisplay();
            
            // 移除选中动画类
            setTimeout(() => {
                this.elements.currentName.classList.remove('selected');
            }, 2000);
        }, 500); // 短暂延迟以显示选中效果
    }
    
    /**
     * 🛑 停止点名
     */
    stopRoll() {
        if (!this.isRolling) return;
        
        this.isRolling = false;
        clearInterval(this.rollInterval);
        
        // 移除滚动动画类，添加选中动画类
        this.elements.currentName.classList.remove('rolling');
        this.elements.currentName.classList.add('selected');
        
        // 乱序点名时添加庆祝特效
        if (this.rollMode === 'random') {
            this.elements.currentName.classList.add('celebration');
            this.createConfettiEffect();
        }
        
        // 获取最终选中的学生
        if (this.currentSelectedIndex !== undefined && this.currentSelectedIndex !== -1) {
            // 标记为已点名
            this.calledStudents.add(this.currentSelectedIndex);
            this.saveStudentsToStorage();
            
            // 显示结果模态框
            this.showResult(this.students[this.currentSelectedIndex]);
        }
        
        this.updateControlButtons();
        this.updateDisplay();
        
        // 移除选中动画类
        setTimeout(() => {
            this.elements.currentName.classList.remove('selected', 'celebration');
        }, 2000);
    }
    
    /**
     * 🔄 重置点名
     */
    resetRoll() {
        if (this.isRolling) {
            this.stopRoll();
        }
        
        this.calledStudents.clear();
        this.sequentialIndex = 0; // 重置正序索引
        this.elements.currentName.textContent = '准备开始点名';
        this.elements.currentName.classList.remove('rolling', 'selected');
        
        this.saveStudentsToStorage();
        this.updateDisplay();
        this.updateControlButtons();
        
        this.showNotification('🔄 已重置点名状态', 'info');
    }
    
    /**
     * 🎯 更新点名模式
     */
    updateRollMode(mode) {
        this.rollMode = mode;
        this.sequentialIndex = 0; // 重置正序索引
        
        const modeText = mode === 'random' ? '乱序点名' : '正序点名';
        this.showNotification(`🎲 已切换到${modeText}模式`, 'info');
        
        console.log('点名模式已更新为:', mode);
    }
    
    /**
     * ⚡ 更新速度设置
     */
    updateSpeed(value) {
        this.currentSpeed = 201 - parseInt(value); // 反向映射：滑块值越大，速度越快
        this.elements.speedDisplay.textContent = `${value}%`;
        
        // 如果正在滚动，更新间隔
        if (this.isRolling) {
            clearInterval(this.rollInterval);
            this.rollInterval = setInterval(() => {
                this.rollNames();
            }, this.currentSpeed);
        }
    }
    
    /**
     * 🎡 处理滚轮速度调节
     */
    handleWheelSpeed(e) {
        // 只在点名区域内响应滚轮事件
        const rollCallDisplay = document.querySelector('.roll-call-display');
        if (!rollCallDisplay.contains(e.target)) return;
        
        e.preventDefault();
        
        const slider = this.elements.speedSlider;
        const currentValue = parseInt(slider.value);
        const step = 5;
        
        let newValue;
        if (e.deltaY < 0) {
            // 向上滚动，增加速度
            newValue = Math.min(currentValue + step, 100);
        } else {
            // 向下滚动，减少速度
            newValue = Math.max(currentValue - step, 1);
        }
        
        slider.value = newValue;
        this.updateSpeed(newValue);
        
        // 显示速度变化提示
        this.showSpeedHint(newValue);
    }
    
    /**
     * 💡 显示速度变化提示
     */
    showSpeedHint(speed) {
        const hint = document.createElement('div');
        hint.className = 'speed-hint';
        hint.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(255, 107, 53, 0.9);
            color: white;
            padding: 10px 20px;
            border-radius: 25px;
            font-weight: 600;
            z-index: 1001;
            pointer-events: none;
            animation: fadeInOut 1s ease-out;
        `;
        hint.textContent = `速度: ${speed}%`;
        
        document.body.appendChild(hint);
        
        setTimeout(() => {
            document.body.removeChild(hint);
        }, 1000);
        
        // 添加CSS动画
        if (!document.getElementById('speedHintStyle')) {
            const style = document.createElement('style');
            style.id = 'speedHintStyle';
            style.textContent = `
                @keyframes fadeInOut {
                    0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                    50% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                    100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                }
            `;
            document.head.appendChild(style);
        }
    }
    
    /**
     * ⌨️ 处理键盘快捷键
     */
    handleKeyboard(e) {
        if (e.target.tagName === 'INPUT') return;
        
        switch(e.key) {
            case ' ': // 空格键开始/停止
                e.preventDefault();
                if (this.isRolling) {
                    this.stopRoll();
                } else {
                    this.startRoll();
                }
                break;
            case 'r': // R键重置
            case 'R':
                this.resetRoll();
                break;
            case 'Escape': // ESC键关闭模态框
                this.closeModal();
                break;
        }
    }
    
    /**
     * 📁 切换导入区域显示
     */
    toggleImportArea() {
        const isVisible = this.elements.importArea.style.display !== 'none';
        this.elements.importArea.style.display = isVisible ? 'none' : 'block';
        
        if (!isVisible) {
            this.elements.addStudentArea.style.display = 'none';
        }
    }
    
    /**
     * ➕ 切换添加学生区域显示
     */
    toggleAddStudentArea() {
        const isVisible = this.elements.addStudentArea.style.display !== 'none';
        this.elements.addStudentArea.style.display = isVisible ? 'none' : 'block';
        
        if (!isVisible) {
            this.elements.importArea.style.display = 'none';
            this.elements.studentInput.focus();
        }
    }
    
    /**
     * 🗂️ 绑定拖拽事件
     */
    bindDragEvents() {
        const zone = this.elements.importZone;
        
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            zone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
            });
        });
        
        ['dragenter', 'dragover'].forEach(eventName => {
            zone.addEventListener(eventName, () => {
                zone.classList.add('dragover');
            });
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            zone.addEventListener(eventName, () => {
                zone.classList.remove('dragover');
            });
        });
        
        zone.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.processFile(files[0]);
            }
        });
        
        zone.addEventListener('click', () => {
            this.elements.fileInput.click();
        });
    }
    
    /**
     * 📄 处理文件导入
     */
    handleFileImport(e) {
        const file = e.target.files[0];
        console.log('开始处理文件:', file ? file.name : '无文件');
        if (!file) return;
        
        // 检查文件类型
        const allowedTypes = ['.txt', '.csv', '.xlsx', '.xls'];
        const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
        console.log('文件扩展名:', fileExtension);
        
        if (!allowedTypes.includes(fileExtension)) {
            console.log('不支持的文件格式');
            this.showNotification('❌ 不支持的文件格式，请选择 .txt、.csv、.xlsx 或 .xls 文件', 'error');
            return;
        }
        
        console.log('开始处理文件内容');
        this.processFile(file);
    }
    
    /**
     * 🔍 处理文件内容
     */
    processFile(file) {
        const extension = file.name.split('.').pop().toLowerCase();
        console.log('处理文件:', file.name, '扩展名:', extension);
        
        if (extension === 'xlsx' || extension === 'xls') {
            console.log('开始处理Excel文件');
            // 处理Excel文件
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const students = this.parseExcelContent(workbook);
                    
                    if (students.length > 0) {
                        this.addMultipleStudents(students);
                        this.showNotification(`✅ 成功导入 ${students.length} 名学生`, 'success');
                        this.elements.importArea.style.display = 'none';
                    } else {
                        this.showNotification('❌ Excel文件中没有找到有效的学生姓名', 'error');
                    }
                } catch (error) {
                    this.showNotification('❌ Excel文件解析失败，请检查文件格式', 'error');
                    console.error('Excel解析错误:', error);
                }
            };
            reader.readAsArrayBuffer(file);
        } else {
            console.log('开始处理文本文件');
            // 处理文本文件
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const content = e.target.result;
                    const students = this.parseFileContent(content, file.name);
                    
                    if (students.length > 0) {
                        this.addMultipleStudents(students);
                        this.showNotification(`✅ 成功导入 ${students.length} 名学生`, 'success');
                        this.elements.importArea.style.display = 'none';
                    } else {
                        this.showNotification('❌ 文件中没有找到有效的学生姓名', 'error');
                    }
                } catch (error) {
                    this.showNotification('❌ 文件解析失败，请检查文件格式', 'error');
                    console.error('文件解析错误:', error);
                }
            };
            reader.readAsText(file, 'UTF-8');
        }
    }
    
    /**
     * 📊 解析Excel文件内容
     */
    parseExcelContent(workbook) {
        const students = [];
        
        // 获取第一个工作表
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // 将工作表转换为JSON格式
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        jsonData.forEach((row, index) => {
            if (row && row.length > 0) {
                const name = String(row[0]).trim();
                // 跳过表头和空行
                if (name && name !== '姓名' && name !== 'name' && name !== 'Name') {
                    students.push({
                        name: name,
                        info: row[1] ? String(row[1]).trim() : `学号: ${index + 1}`
                    });
                }
            }
        });
        
        return students.filter(student => student.name.length > 0);
    }
    
    /**
     * 📝 解析文件内容
     */
    parseFileContent(content, filename) {
        const students = [];
        const extension = filename.split('.').pop().toLowerCase();
        
        if (extension === 'csv') {
            // 解析CSV文件
            const lines = content.split('\n');
            lines.forEach((line, index) => {
                const columns = line.split(',').map(col => col.trim().replace(/"/g, ''));
                if (columns[0] && columns[0] !== '姓名' && columns[0] !== 'name') {
                    students.push({
                        name: columns[0],
                        info: columns[1] || `学号: ${index + 1}`
                    });
                }
            });
        } else {
            // 解析TXT文件
            const lines = content.split('\n');
            lines.forEach((line, index) => {
                const name = line.trim();
                if (name && name.length > 0) {
                    students.push({
                        name: name,
                        info: `学号: ${index + 1}`
                    });
                }
            });
        }
        
        return students.filter(student => student.name.length > 0);
    }
    
    /**
     * 👥 批量添加学生
     */
    addMultipleStudents(newStudents) {
        newStudents.forEach(student => {
            // 检查是否已存在
            const exists = this.students.some(existing => existing.name === student.name);
            if (!exists) {
                this.students.push(student);
            }
        });
        
        this.saveStudentsToStorage();
        this.updateDisplay();
    }
    
    /**
     * ➕ 添加单个学生
     */
    addStudent() {
        const name = this.elements.studentInput.value.trim();
        
        if (!name) {
            this.showNotification('请输入学生姓名', 'warning');
            return;
        }
        
        // 检查是否已存在
        const exists = this.students.some(student => student.name === name);
        if (exists) {
            this.showNotification('该学生已存在', 'warning');
            return;
        }
        
        // 添加学生
        this.students.push({
            name: name,
            info: `学号: ${this.students.length + 1}`
        });
        
        this.elements.studentInput.value = '';
        this.saveStudentsToStorage();
        this.updateDisplay();
        
        this.showNotification(`✅ 已添加学生: ${name}`, 'success');
    }
    
    /**
     * 🗑️ 删除学生
     */
    removeStudent(index) {
        const student = this.students[index];
        this.students.splice(index, 1);
        
        // 更新已点名学生的索引
        const newCalledStudents = new Set();
        this.calledStudents.forEach(calledIndex => {
            if (calledIndex < index) {
                newCalledStudents.add(calledIndex);
            } else if (calledIndex > index) {
                newCalledStudents.add(calledIndex - 1);
            }
        });
        this.calledStudents = newCalledStudents;
        
        this.saveStudentsToStorage();
        this.updateDisplay();
        
        this.showNotification(`🗑️ 已删除学生: ${student.name}`, 'info');
    }
    
    /**
     * 🧹 清空所有学生
     */
    clearAllStudents() {
        if (this.students.length === 0) {
            this.showNotification('学生列表已为空', 'info');
            return;
        }
        
        if (confirm('确定要清空所有学生吗？此操作不可撤销！')) {
            this.students = [];
            this.calledStudents.clear();
            this.elements.currentName.textContent = '准备开始点名';
            
            this.saveStudentsToStorage();
            this.updateDisplay();
            
            this.showNotification('🧹 已清空所有学生', 'info');
        }
    }
    
    /**
     * 🔄 更新显示内容
     */
    updateDisplay() {
        // 更新统计信息
        this.elements.totalCount.textContent = this.students.length;
        this.elements.calledCount.textContent = this.calledStudents.size;
        this.elements.remainingCount.textContent = this.students.length - this.calledStudents.size;
        
        // 更新学生列表
        this.renderStudentList();
        
        // 更新控制按钮状态
        this.updateControlButtons();
    }
    
    /**
     * 🎨 渲染学生列表
     */
    renderStudentList() {
        const container = this.elements.studentList;
        
        if (this.students.length === 0) {
            container.innerHTML = '';
            return;
        }
        
        container.innerHTML = this.students.map((student, index) => `
            <div class="student-card ${this.calledStudents.has(index) ? 'called' : ''}">
                <div>
                    <div class="student-name">${index + 1}. ${student.name}</div>
                    <div class="student-info">${student.info}</div>
                </div>
                <button class="delete-btn" onclick="app.removeStudent(${index})" title="删除学生">
                    🗑️
                </button>
            </div>
        `).join('');
    }
    
    /**
     * 🎛️ 更新控制按钮状态
     */
    updateControlButtons() {
        const hasStudents = this.students.length > 0;
        const allCalled = this.calledStudents.size >= this.students.length;
        
        this.elements.startBtn.disabled = this.isRolling || !hasStudents || allCalled;
        this.elements.stopBtn.disabled = !this.isRolling;
        this.elements.resetBtn.disabled = this.isRolling;
    }
    
    /**
     * 🎉 显示结果模态框
     */
    showResult(student) {
        // 显示序号和姓名
        const studentIndex = this.students.findIndex(s => s.name === student.name) + 1;
        const displayName = student.name; // name字段存储的是真实姓名
        this.elements.resultName.textContent = `${studentIndex}. ${displayName}`;
        this.elements.resultInfo.innerHTML = `
            <p>🎯 恭喜被选中！</p>
            <p class="result-stats">已点名: ${this.calledStudents.size}/${this.students.length} | 剩余: ${this.students.length - this.calledStudents.size}</p>
        `;
        
        this.elements.resultModal.style.display = 'flex';
        
        // 播放选中音效（如果需要）
        this.playSelectSound();
    }
    
    /**
     * 🔊 播放选中音效
     */
    playSelectSound() {
        // 使用Web Audio API创建简单的提示音
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (error) {
            console.log('音效播放失败:', error);
        }
    }
    
    /**
     * ▶️ 继续点名
     */
    continueRoll() {
        this.closeModal();
        
        // 检查是否还有未点名的学生
        if (this.calledStudents.size < this.students.length) {
            setTimeout(() => {
                this.startRoll();
            }, 500);
        } else {
            this.showNotification('🎉 所有学生都已被点名！', 'success');
        }
    }
    
    /**
     * ❌ 关闭模态框
     */
    closeModal() {
        this.elements.resultModal.style.display = 'none';
    }
    
    /**
     * 💾 保存学生数据到本地存储
     */
    saveStudentsToStorage() {
        const data = {
            students: this.students,
            calledStudents: Array.from(this.calledStudents),
            lastUpdated: new Date().toISOString()
        };
        
        try {
            localStorage.setItem('rollCallData', JSON.stringify(data));
        } catch (error) {
            console.error('保存数据失败:', error);
            this.showNotification('⚠️ 数据保存失败', 'error');
        }
    }
    
    /**
     * 📖 从本地存储加载学生数据
     */
    loadStudentsFromStorage() {
        try {
            const data = localStorage.getItem('rollCallData');
            if (data) {
                const parsed = JSON.parse(data);
                this.students = parsed.students || [];
                this.calledStudents = new Set(parsed.calledStudents || []);
                
                console.log('📖 从存储加载的学生数据:', this.students);
                
                // 检查数据结构是否正确，如果name字段是数字，说明数据结构有问题
                if (this.students.length > 0 && !isNaN(this.students[0].name)) {
                    console.log('🔧 检测到错误的数据结构，正在修复...');
                    // 交换name和info字段
                    this.students = this.students.map(student => ({
                        name: student.info,
                        info: student.name
                    }));
                    console.log('🔧 修复后的学生数据:', this.students);
                    // 保存修复后的数据
                    this.saveStudentsToStorage();
                }
            }
        } catch (error) {
            console.error('加载数据失败:', error);
            this.showNotification('⚠️ 数据加载失败，使用默认设置', 'warning');
        }
    }
    
    /**
     * 📢 显示通知消息
     */
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 1002;
            animation: slideInRight 0.3s ease-out;
            max-width: 300px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
        `;
        
        // 设置不同类型的背景色
        const colors = {
            success: '#10B981',
            error: '#EF4444',
            warning: '#F59E0B',
            info: '#3B82F6'
        };
        
        notification.style.background = colors[type] || colors.info;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // 自动移除
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
        
        // 添加动画样式
        if (!document.getElementById('notificationStyle')) {
            const style = document.createElement('style');
            style.id = 'notificationStyle';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;            document.head.appendChild(style);        }    }
    
    /**
     * 📥 下载模板文件
     */
    downloadTemplate(type) {
        let content, filename, mimeType;
        
        if (type === 'csv') {
            content = '姓名,学号\n张三,2021001\n李四,2021002\n王五,2021003\n赵六,2021004\n钱七,2021005';
            filename = 'template_students.csv';
            mimeType = 'text/csv;charset=utf-8';
        } else if (type === 'txt') {
            content = '张三\n李四\n王五\n赵六\n钱七';
            filename = 'template_students.txt';
            mimeType = 'text/plain;charset=utf-8';
        } else {
            this.showNotification('❌ 不支持的模板格式', 'error');
            return;
        }
        
        try {
            // 创建Blob对象
            const blob = new Blob([content], { type: mimeType });
            
            // 创建下载链接
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            
            // 触发下载
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // 清理URL对象
            window.URL.revokeObjectURL(url);
            
            this.showNotification(`📥 ${filename} 下载成功！`, 'success');
        } catch (error) {
            console.error('下载模板失败:', error);
            this.showNotification('❌ 模板下载失败', 'error');
        }
    }
}

// 🚀 初始化应用
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new RollCallApp();
    console.log('🎯 点名网页应用已启动！');
    console.log('📊 当前学生数据:', app.students);
    console.log('📊 学生总数:', app.students.length);
    console.log('📊 已点名学生:', Array.from(app.calledStudents));
});

// 🔧 全局函数（供HTML调用）
function removeStudent(index) {
    if (app) {
        app.removeStudent(index);
    }
}

// 📱 PWA支持（可选）
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // 这里可以注册Service Worker以支持离线使用
        console.log('🔧 浏览器支持Service Worker');
    });
}