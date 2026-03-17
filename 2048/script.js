class Game2048 {
    constructor() {
        this.gridSize = 4;
        this.grid = [];
        this.score = 0;
        this.bestScore = localStorage.getItem('bestScore') || 0;
        this.gameOver = false;
        this.initializeGame();
        this.setupEventListeners();
    }

    initializeGame() {
        // 初始化网格
        this.grid = Array(this.gridSize).fill().map(() => Array(this.gridSize).fill(0));
        this.score = 0;
        this.gameOver = false;
        
        // 生成初始方块
        this.generateRandomTile();
        this.generateRandomTile();
        
        // 更新UI
        this.updateGrid();
        this.updateScore();
        this.hideGameOver();
    }

    generateRandomTile() {
        // 找到所有空位置
        const emptyCells = [];
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j] === 0) {
                    emptyCells.push({ i, j });
                }
            }
        }
        
        if (emptyCells.length > 0) {
            // 随机选择一个空位置
            const { i, j } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            // 90%概率生成2，10%概率生成4
            this.grid[i][j] = Math.random() < 0.9 ? 2 : 4;
        }
    }

    updateGrid() {
        const gridElement = document.getElementById('grid');
        gridElement.innerHTML = '';
        
        // 创建网格细胞
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                gridElement.appendChild(cell);
            }
        }
        
        // 创建方块
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j] !== 0) {
                    const tile = document.createElement('div');
                    tile.classList.add('tile', `tile-${this.grid[i][j]}`);
                    tile.textContent = this.grid[i][j];
                    tile.style.top = `${i * 110 + 10}px`;
                    tile.style.left = `${j * 110 + 10}px`;
                    gridElement.appendChild(tile);
                }
            }
        }
    }

    updateScore() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('best-score').textContent = this.bestScore;
        
        // 更新最高分
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            localStorage.setItem('bestScore', this.bestScore);
            document.getElementById('best-score').textContent = this.bestScore;
        }
    }

    move(direction) {
        if (this.gameOver) return;
        
        let moved = false;
        
        switch (direction) {
            case 'up':
                moved = this.moveUp();
                break;
            case 'down':
                moved = this.moveDown();
                break;
            case 'left':
                moved = this.moveLeft();
                break;
            case 'right':
                moved = this.moveRight();
                break;
        }
        
        if (moved) {
            this.generateRandomTile();
            this.updateGrid();
            this.updateScore();
            this.checkGameOver();
        }
    }

    moveLeft() {
        let moved = false;
        
        for (let i = 0; i < this.gridSize; i++) {
            const row = this.grid[i].filter(cell => cell !== 0);
            const mergedRow = [];
            
            for (let j = 0; j < row.length; j++) {
                if (row[j] === row[j + 1]) {
                    mergedRow.push(row[j] * 2);
                    this.score += row[j] * 2;
                    j++;
                    moved = true;
                } else {
                    mergedRow.push(row[j]);
                }
            }
            
            while (mergedRow.length < this.gridSize) {
                mergedRow.push(0);
            }
            
            if (!this.arraysEqual(this.grid[i], mergedRow)) {
                this.grid[i] = mergedRow;
                moved = true;
            }
        }
        
        return moved;
    }

    moveRight() {
        let moved = false;
        
        for (let i = 0; i < this.gridSize; i++) {
            const row = this.grid[i].filter(cell => cell !== 0);
            const mergedRow = [];
            
            for (let j = row.length - 1; j >= 0; j--) {
                if (row[j] === row[j - 1]) {
                    mergedRow.unshift(row[j] * 2);
                    this.score += row[j] * 2;
                    j--;
                    moved = true;
                } else {
                    mergedRow.unshift(row[j]);
                }
            }
            
            while (mergedRow.length < this.gridSize) {
                mergedRow.unshift(0);
            }
            
            if (!this.arraysEqual(this.grid[i], mergedRow)) {
                this.grid[i] = mergedRow;
                moved = true;
            }
        }
        
        return moved;
    }

    moveUp() {
        let moved = false;
        
        for (let j = 0; j < this.gridSize; j++) {
            const column = [];
            for (let i = 0; i < this.gridSize; i++) {
                if (this.grid[i][j] !== 0) {
                    column.push(this.grid[i][j]);
                }
            }
            
            const mergedColumn = [];
            for (let i = 0; i < column.length; i++) {
                if (column[i] === column[i + 1]) {
                    mergedColumn.push(column[i] * 2);
                    this.score += column[i] * 2;
                    i++;
                    moved = true;
                } else {
                    mergedColumn.push(column[i]);
                }
            }
            
            while (mergedColumn.length < this.gridSize) {
                mergedColumn.push(0);
            }
            
            for (let i = 0; i < this.gridSize; i++) {
                if (this.grid[i][j] !== mergedColumn[i]) {
                    this.grid[i][j] = mergedColumn[i];
                    moved = true;
                }
            }
        }
        
        return moved;
    }

    moveDown() {
        let moved = false;
        
        for (let j = 0; j < this.gridSize; j++) {
            const column = [];
            for (let i = 0; i < this.gridSize; i++) {
                if (this.grid[i][j] !== 0) {
                    column.push(this.grid[i][j]);
                }
            }
            
            const mergedColumn = [];
            for (let i = column.length - 1; i >= 0; i--) {
                if (column[i] === column[i - 1]) {
                    mergedColumn.unshift(column[i] * 2);
                    this.score += column[i] * 2;
                    i--;
                    moved = true;
                } else {
                    mergedColumn.unshift(column[i]);
                }
            }
            
            while (mergedColumn.length < this.gridSize) {
                mergedColumn.unshift(0);
            }
            
            for (let i = 0; i < this.gridSize; i++) {
                if (this.grid[i][j] !== mergedColumn[i]) {
                    this.grid[i][j] = mergedColumn[i];
                    moved = true;
                }
            }
        }
        
        return moved;
    }

    arraysEqual(a, b) {
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) {
            if (a[i] !== b[i]) return false;
        }
        return true;
    }

    checkGameOver() {
        // 检查是否有空位置
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j] === 0) {
                    return;
                }
            }
        }
        
        // 检查是否有可合并的方块
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                const current = this.grid[i][j];
                // 检查右侧
                if (j < this.gridSize - 1 && current === this.grid[i][j + 1]) {
                    return;
                }
                // 检查下方
                if (i < this.gridSize - 1 && current === this.grid[i + 1][j]) {
                    return;
                }
            }
        }
        
        // 游戏结束
        this.gameOver = true;
        this.showGameOver();
    }

    showGameOver() {
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('game-over').style.display = 'flex';
    }

    hideGameOver() {
        document.getElementById('game-over').style.display = 'none';
    }

    setupEventListeners() {
        // 键盘事件
        document.addEventListener('keydown', (e) => {
            switch (e.key) {
                case 'ArrowUp':
                    this.move('up');
                    break;
                case 'ArrowDown':
                    this.move('down');
                    break;
                case 'ArrowLeft':
                    this.move('left');
                    break;
                case 'ArrowRight':
                    this.move('right');
                    break;
            }
        });
        
        // 按钮事件
        document.getElementById('new-game').addEventListener('click', () => {
            this.initializeGame();
        });
        
        document.getElementById('restart-game').addEventListener('click', () => {
            this.initializeGame();
        });
        
        // 触摸事件（移动端支持）
        let touchStartX = 0;
        let touchStartY = 0;
        
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        });
        
        document.addEventListener('touchend', (e) => {
            if (this.gameOver) return;
            
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            
            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;
            
            if (Math.abs(diffX) > Math.abs(diffY)) {
                // 水平移动
                if (Math.abs(diffX) > 50) {
                    if (diffX > 0) {
                        this.move('right');
                    } else {
                        this.move('left');
                    }
                }
            } else {
                // 垂直移动
                if (Math.abs(diffY) > 50) {
                    if (diffY > 0) {
                        this.move('down');
                    } else {
                        this.move('up');
                    }
                }
            }
        });
    }
}

// 初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    new Game2048();
});