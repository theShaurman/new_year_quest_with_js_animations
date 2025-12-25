

const gameState = {
    currentLevel: 1,
    maxLevel: 7,
    score: 0,
    timeLeft: 1500,
    giftsFound: 0,
    totalGifts: 12,
    inventory: Array(12).fill(null),
    achievements: {
        firstStep: false,
        puzzleMaster: false,
        memoryKing: false,
        speedRunner: false,
        giftCollector: false,
        mazeExplorer: false,
        questCompleted: false
    },
    levelStatus: Array(7).fill('locked'),
    gameStarted: false,
    riddleAnswers: 0,
    memoryPairs: 0,
    cipherSolved: false,
    bossHealth: 100
};


document.addEventListener('DOMContentLoaded', function () {

    loadGame();


    createStars();
    createSnowflakes();


    startTimer();


    initUI();


    generateLevelsMap();


    setupEventListeners();


    updateStatsDisplay();


    updateInventoryDisplay();
});


function createStars() {
    const starsContainer = document.getElementById('stars');
    const starCount = 150;

    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.classList.add('star');


        const size = Math.random() * 3 + 1;
        const posX = Math.random() * 100;
        const posY = Math.random() * 100;
        const opacity = Math.random() * 0.7 + 0.3;
        const twinkleDelay = Math.random() * 5;

        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.left = `${posX}%`;
        star.style.top = `${posY}%`;
        star.style.opacity = opacity;
        star.style.animation = `twinkle ${2 + Math.random() * 3}s infinite ${twinkleDelay}s alternate`;

        starsContainer.appendChild(star);
    }


    const style = document.createElement('style');
    style.textContent = `
                @keyframes twinkle {
                    0% { opacity: 0.3; }
                    100% { opacity: 1; }
                }
            `;
    document.head.appendChild(style);
}


function createSnowflakes() {
    const snowContainer = document.getElementById('snow');
    const snowflakeCount = 80;
    const snowflakeTypes = ['❄', '❅', '❆', '＊', '·'];

    for (let i = 0; i < snowflakeCount; i++) {
        const snowflake = document.createElement('div');
        snowflake.classList.add('snowflake');


        const type = snowflakeTypes[Math.floor(Math.random() * snowflakeTypes.length)];
        const size = Math.random() * 20 + 10;
        const startX = Math.random() * 100;
        const duration = Math.random() * 10 + 10;
        const delay = Math.random() * 10;
        const opacity = Math.random() * 0.7 + 0.3;
        const sway = Math.random() * 50 - 25;

        snowflake.textContent = type;
        snowflake.style.position = 'absolute';
        snowflake.style.left = `${startX}%`;
        snowflake.style.top = '-30px';
        snowflake.style.fontSize = `${size}px`;
        snowflake.style.opacity = opacity;
        snowflake.style.color = 'white';
        snowflake.style.userSelect = 'none';
        snowflake.style.pointerEvents = 'none';
        snowflake.style.zIndex = '1';
        snowflake.style.animation = `fall ${duration}s linear ${delay}s infinite, sway ${duration * 2}s ease-in-out ${delay}s infinite alternate`;


        const style = document.createElement('style');
        style.textContent = `
                    @keyframes fall {
                        0% { transform: translateY(0) rotate(0deg); }
                        100% { transform: translateY(100vh) rotate(360deg); }
                    }
                    @keyframes sway {
                        0% { transform: translateX(0); }
                        100% { transform: translateX(${sway}px); }
                    }
                `;
        document.head.appendChild(style);

        snowContainer.appendChild(snowflake);
    }
}


function startTimer() {

    const timerInterval = setInterval(() => {
        if (gameState.gameStarted) {
            gameState.timeLeft--;


            if (gameState.timeLeft <= 0) {
                clearInterval(timerInterval);
                gameOver();
                return;
            }

            updateTimerDisplay();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(gameState.timeLeft / 60);
    const seconds = gameState.timeLeft % 60;
    document.getElementById('time').textContent =
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}


function initUI() {

    gameState.levelStatus[0] = 'available';


    if (gameState.gameStarted) {
        document.getElementById('continue-quest').style.display = 'inline-flex';
    }
}


function generateLevelsMap() {
    const levelsContainer = document.getElementById('levels-container');
    const levelData = [
        { title: "Замерзший лес", desc: "Найдите спрятанные предметы в лесу", icon: "🌲", type: "search" },
        { title: "Загадка Снегурочки", desc: "Решите новогодние загадки", icon: "🎀", type: "riddle" },
        { title: "Ледяной лабиринт", desc: "Пройдите через лабиринт к елке", icon: "🧊", type: "maze" },
        { title: "Память снежинок", desc: "Найдите парные снежинки", icon: "❄", type: "memory" },
        { title: "Собрать пазл", desc: "Восстановите новогоднюю открытку", icon: "🧩", type: "puzzle" },
        { title: "Шифр Деда Мороза", desc: "Расшифруйте тайное послание", icon: "🔐", type: "cipher" },
        { title: "Финальная битва", desc: "Спасите праздник от Королевы", icon: "👑", type: "boss" }
    ];

    levelsContainer.innerHTML = '';

    levelData.forEach((level, index) => {
        const levelNum = index + 1;
        const levelCard = document.createElement('div');
        levelCard.className = `level-card ${gameState.levelStatus[index]}`;
        levelCard.setAttribute('data-level', levelNum);

        levelCard.innerHTML = `
                    <div class="level-number">${levelNum}</div>
                    <div class="level-icon" style="font-size: 2.5rem; margin-bottom: 10px;">${level.icon}</div>
                    <h3 class="level-title">${level.title}</h3>
                    <p class="level-description">${level.desc}</p>
                    ${gameState.levelStatus[index] === 'completed' ?
                '<div style="color: var(--accent); margin-top: 10px;"><i class="fas fa-check-circle"></i> Пройдено</div>' :
                gameState.levelStatus[index] === 'available' ?
                    '<div style="color: var(--secondary); margin-top: 10px;"><i class="fas fa-lock-open"></i> Доступно</div>' :
                    '<div style="color: #666; margin-top: 10px;"><i class="fas fa-lock"></i> Заблокировано</div>'}
                `;


        if (levelNum === 1) {
            levelCard.classList.remove('locked');
            levelCard.classList.add('available');
        }


        if (!levelCard.classList.contains('locked')) {
            levelCard.addEventListener('click', () => loadLevel(levelNum));
        }

        levelsContainer.appendChild(levelCard);
    });
}


function loadLevel(levelNum) {

    document.getElementById('levels-map').classList.remove('active');


    document.getElementById('game-zone').classList.add('active');


    gameState.currentLevel = levelNum;
    gameState.gameStarted = true;


    document.getElementById('level').textContent = levelNum;


    document.getElementById('next-level').style.display = 'none';


    const gameContent = document.getElementById('game-content');
    gameContent.innerHTML = '';

    switch (levelNum) {
        case 1:
            loadLevel1(gameContent);
            break;
        case 2:
            loadLevel2(gameContent);
            break;
        case 3:
            loadLevel3(gameContent);
            break;
        case 4:
            loadLevel4(gameContent);
            break;
        case 5:
            loadLevel5(gameContent);
            break;
        case 6:
            loadLevel6(gameContent);
            break;
        case 7:
            loadLevel7(gameContent);
            break;
    }


    document.getElementById('continue-quest').style.display = 'inline-flex';


    saveGame();
}


function loadLevel1(container) {
    container.innerHTML = `
                <h2 style="font-size: 2.5rem; margin-bottom: 20px; color: var(--accent);">Уровень 1: Замерзший лес</h2>
                
                <div class="dialogue">
                    <div class="dialogue-character">
                        <div class="character-avatar">🎅</div>
                        <div class="character-name">Дед Мороз</div>
                    </div>
                    <div class="dialogue-text">
                        Помоги мне, друг! Снежная Королева заморозила лес и спрятала все подарки. 
                        Найди 5 волшебных предметов, чтобы растопить лед и продолжить путь. 
                        Кликай на мигающие объекты на карте леса!
                    </div>
                </div>
                
                <div style="text-align: center; margin: 30px 0;">
                    <div style="font-size: 1.3rem; color: var(--secondary); margin-bottom: 15px;">
                        Найдено предметов: <span id="found-counter">0</span>/5
                    </div>
                    <div class="progress-container">
                        <div class="progress-bar" id="level-progress" style="width: 0%"></div>
                    </div>
                </div>
                
                <div id="forest-game" style="position: relative; width: 100%; height: 400px; background: linear-gradient(to bottom, #0a2845, #1a3a5f); border-radius: 20px; overflow: hidden; margin: 30px 0;">
                    
                </div>
                
                <div style="text-align: center; margin-top: 20px;">
                    <button class="btn btn-secondary" id="hint-btn">
                        <i class="fas fa-lightbulb"></i> Подсказка (осталось: <span id="hint-count">3</span>)
                    </button>
                </div>
            `;


    initForestGame();
}


function initForestGame() {
    const forestGame = document.getElementById('forest-game');
    const items = [
        { name: "Волшебный ключ", icon: "🔑", color: "#ffcc00" },
        { name: "Серебряный колокольчик", icon: "🔔", color: "#c0c0c0" },
        { name: "Мерцающий кристалл", icon: "💎", color: "#33ccff" },
        { name: "Золотая шишка", icon: "🎍", color: "#ff9900" },
        { name: "Ледяная звезда", icon: "⭐", color: "#66ffff" }
    ];

    let foundItems = 0;
    const hintCount = 3;


    items.forEach((item, index) => {
        const itemElement = document.createElement('div');
        itemElement.className = 'forest-item';
        itemElement.setAttribute('data-item', index);


        const posX = Math.random() * 80 + 10;
        const posY = Math.random() * 70 + 15;

        itemElement.style.position = 'absolute';
        itemElement.style.left = `${posX}%`;
        itemElement.style.top = `${posY}%`;
        itemElement.style.fontSize = '2.5rem';
        itemElement.style.cursor = 'pointer';
        itemElement.style.color = item.color;
        itemElement.style.opacity = '0.7';
        itemElement.style.transform = 'scale(1)';
        itemElement.style.transition = 'all 0.5s ease';
        itemElement.style.animation = `pulse 2s infinite ${index * 0.3}s`;

        itemElement.innerHTML = item.icon;


        itemElement.addEventListener('click', function () {
            if (this.style.opacity === '1') return;


            this.style.opacity = '1';
            this.style.transform = 'scale(1.5)';
            this.style.color = '#ff3366';
            this.style.animation = 'none';


            playSound('success');


            foundItems++;
            document.getElementById('found-counter').textContent = foundItems;


            const progressPercent = (foundItems / items.length) * 100;
            document.getElementById('level-progress').style.width = `${progressPercent}%`;


            addToInventory(item.icon, item.name);


            if (foundItems === items.length) {
                completeLevel();
            }


            setTimeout(() => {
                this.style.transform = 'scale(1.2)';
                this.style.color = item.color;
            }, 500);
        });

        forestGame.appendChild(itemElement);
    });


    for (let i = 0; i < 15; i++) {
        const tree = document.createElement('div');
        tree.style.position = 'absolute';
        tree.style.left = `${Math.random() * 95}%`;
        tree.style.top = `${Math.random() * 90}%`;
        tree.style.fontSize = `${Math.random() * 30 + 20}px`;
        tree.style.color = '#33cc66';
        tree.style.opacity = '0.7';
        tree.style.zIndex = '1';
        tree.textContent = '🌲';

        forestGame.appendChild(tree);
    }


    document.getElementById('hint-btn').addEventListener('click', function () {
        const hintCountElement = document.getElementById('hint-count');
        let hintsLeft = parseInt(hintCountElement.textContent);

        if (hintsLeft > 0) {
            hintsLeft--;
            hintCountElement.textContent = hintsLeft;


            const items = document.querySelectorAll('.forest-item');
            const notFoundItems = Array.from(items).filter(item => item.style.opacity !== '1');

            if (notFoundItems.length > 0) {
                const randomItem = notFoundItems[Math.floor(Math.random() * notFoundItems.length)];


                const originalColor = randomItem.style.color;
                randomItem.style.color = '#ff3366';
                randomItem.style.animation = 'none';
                randomItem.style.transform = 'scale(1.5)';

                setTimeout(() => {
                    randomItem.style.color = originalColor;
                    randomItem.style.transform = 'scale(1)';
                    randomItem.style.animation = 'pulse 2s infinite';
                }, 1500);
            }

            if (hintsLeft === 0) {
                this.disabled = true;
                this.innerHTML = '<i class="fas fa-lightbulb"></i> Подсказки закончились';
            }
        }
    });
}


function loadLevel2(container) {
    container.innerHTML = `
                <h2 style="font-size: 2.5rem; margin-bottom: 20px; color: var(--accent);">Уровень 2: Загадки Снегурочки</h2>
                
                <div class="dialogue">
                    <div class="dialogue-character">
                        <div class="character-avatar">👸</div>
                        <div class="character-name">Снегурочка</div>
                    </div>
                    <div class="dialogue-text">
                        Привет, друг! Чтобы пройти дальше, тебе нужно разгадать мои загадки. 
                        Всего их 3, и все они о зиме и Новом годе. Выбери правильный ответ из предложенных вариантов!
                    </div>
                </div>
                
                <div style="text-align: center; margin: 30px 0;">
                    <div style="font-size: 1.3rem; color: var(--secondary); margin-bottom: 15px;">
                        Разгадано загадок: <span id="riddle-counter">0</span>/3
                    </div>
                    <div class="progress-container">
                        <div class="progress-bar" id="level-progress" style="width: 0%"></div>
                    </div>
                </div>
                
                <div id="riddle-game" class="riddle-container">
                    
                </div>
            `;


    initRiddleGame();
}


function initRiddleGame() {
    const riddleGame = document.getElementById('riddle-game');
    const riddles = [
        {
            question: "Белая, а не сахар, летит, а не пух, холодная, а не лед. Что это?",
            answers: [
                { text: "Снег", correct: true },
                { text: "Мука", correct: false },
                { text: "Вата", correct: false },
                { text: "Облако", correct: false }
            ]
        },
        {
            question: "Висит на ёлке, блестит, и осыпается, когда его трогаешь. Что это?",
            answers: [
                { text: "Шар", correct: false },
                { text: "Гирлянда", correct: false },
                { text: "Дождик", correct: true },
                { text: "Фонарик", correct: false }
            ]
        },
        {
            question: "Растет вниз головой, не летом, а зимой. Что это?",
            answers: [
                { text: "Сосулька", correct: true },
                { text: "Гриб", correct: false },
                { text: "Фрукт", correct: false },
                { text: "Цветок", correct: false }
            ]
        }
    ];

    gameState.riddleAnswers = 0;


    showRiddle(0, riddles);

    function showRiddle(index, riddles) {
        if (index >= riddles.length) {

            completeLevel();
            return;
        }

        const riddle = riddles[index];
        riddleGame.innerHTML = `
                    <div class="riddle-question">${riddle.question}</div>
                    <div class="answers-grid">
                        ${riddle.answers.map((answer, i) => `
                            <div class="answer-option" data-correct="${answer.correct}" data-index="${i}">
                                ${answer.text}
                            </div>
                        `).join('')}
                    </div>
                `;


        document.querySelectorAll('.answer-option').forEach(option => {
            option.addEventListener('click', function () {
                const isCorrect = this.getAttribute('data-correct') === 'true';
                const allOptions = document.querySelectorAll('.answer-option');


                allOptions.forEach(opt => {
                    opt.style.pointerEvents = 'none';
                });


                allOptions.forEach(opt => {
                    if (opt.getAttribute('data-correct') === 'true') {
                        opt.classList.add('correct');
                    } else {
                        opt.classList.add('wrong');
                    }
                });


                if (isCorrect) {
                    playSound('success');
                    gameState.riddleAnswers++;
                    document.getElementById('riddle-counter').textContent = gameState.riddleAnswers;


                    const progressPercent = (gameState.riddleAnswers / riddles.length) * 100;
                    document.getElementById('level-progress').style.width = `${progressPercent}%`;


                    if (gameState.riddleAnswers === 1) {
                        addToInventory("❄", "Снежинка мудрости");
                    }


                    setTimeout(() => {
                        showRiddle(index + 1, riddles);
                    }, 2000);
                } else {
                    playSound('failure');


                    setTimeout(() => {
                        showRiddle(index, riddles);
                    }, 2000);
                }
            });
        });
    }
}


function loadLevel3(container) {
    container.innerHTML = `
                <h2 style="font-size: 2.5rem; margin-bottom: 20px; color: var(--accent);">Уровень 3: Ледяной лабиринт</h2>
                
                <div class="dialogue">
                    <div class="dialogue-character">
                        <div class="character-avatar">🧊</div>
                        <div class="character-name">Хранитель лабиринта</div>
                    </div>
                    <div class="dialogue-text">
                        Добро пожаловать в ледяной лабиринт! Тебе нужно провести новогодний шар от входа к выходу. 
                        Используй стрелки на клавиатуре или кнопки ниже для перемещения. Осторожно: не заходи в тупики!
                    </div>
                </div>
                
                <div style="text-align: center; margin: 30px 0;">
                    <div style="font-size: 1.3rem; color: var(--secondary); margin-bottom: 15px;">
                        Ходы: <span id="moves-counter">0</span>
                    </div>
                </div>
                
                <div class="maze-container">
                    <div class="maze" id="maze">
                        
                    </div>
                </div>
                
                <div style="text-align: center; margin: 30px 0;">
                    <div style="font-size: 1.3rem; color: var(--secondary); margin-bottom: 15px;">
                        Управление:
                    </div>
                    <div style="display: flex; justify-content: center; gap: 15px; flex-wrap: wrap;">
                        <button class="btn btn-secondary" id="move-up"><i class="fas fa-arrow-up"></i> Вверх</button>
                        <button class="btn btn-secondary" id="move-left"><i class="fas fa-arrow-left"></i> Влево</button>
                        <button class="btn btn-secondary" id="move-down"><i class="fas fa-arrow-down"></i> Вниз</button>
                        <button class="btn btn-secondary" id="move-right"><i class="fas fa-arrow-right"></i> Вправо</button>
                    </div>
                </div>
            `;


    initMazeGame();
}


function initMazeGame() {
    const maze = document.getElementById('maze');
    maze.innerHTML = '';


    const mazeSize = 10;
    let moves = 0;


    const mazeMap = [
        [0, 1, 0, 0, 0, 1, 0, 1, 0, 0],
        [0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
        [0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
        [1, 1, 0, 1, 1, 1, 1, 1, 0, 1],
        [0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
        [0, 1, 1, 1, 1, 1, 0, 1, 1, 0],
        [0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
        [1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
        [0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
        [0, 1, 0, 1, 0, 1, 1, 1, 1, 0]
    ];


    let playerPos = { x: 0, y: 0 };
    const exitPos = { x: 9, y: 9 };


    for (let y = 0; y < mazeSize; y++) {
        for (let x = 0; x < mazeSize; x++) {
            const cell = document.createElement('div');
            cell.className = 'maze-cell';

            if (mazeMap[y][x] === 1) {
                cell.classList.add('wall');
            } else {
                cell.classList.add('path');
            }

            if (x === playerPos.x && y === playerPos.y) {
                cell.classList.add('start');
                const player = document.createElement('div');
                player.className = 'maze-player';
                player.id = 'maze-player';
                cell.appendChild(player);
            }

            if (x === exitPos.x && y === exitPos.y) {
                cell.classList.add('finish');
                const finish = document.createElement('div');
                finish.innerHTML = '🏁';
                finish.style.fontSize = '1.5rem';
                cell.appendChild(finish);
            }

            maze.appendChild(cell);
        }
    }


    function updatePlayerPosition() {

        document.querySelectorAll('.maze-player').forEach(player => player.remove());


        const cells = document.querySelectorAll('.maze-cell');
        const cellIndex = playerPos.y * mazeSize + playerPos.x;
        const player = document.createElement('div');
        player.className = 'maze-player';
        player.id = 'maze-player';
        cells[cellIndex].appendChild(player);


        if (playerPos.x === exitPos.x && playerPos.y === exitPos.y) {

            if (moves < 25) {
                gameState.achievements.mazeExplorer = true;
                showAchievementNotification("Исследователь лабиринтов", "Пройдите лабиринт менее чем за 25 ходов");
            }


            addToInventory("🧭", "Компас лабиринта");


            setTimeout(() => {
                completeLevel();
            }, 1000);
        }
    }


    function movePlayer(dx, dy) {
        const newX = playerPos.x + dx;
        const newY = playerPos.y + dy;


        if (newX < 0 || newX >= mazeSize || newY < 0 || newY >= mazeSize) {
            return;
        }


        if (mazeMap[newY][newX] === 1) {
            playSound('failure');
            return;
        }


        playerPos.x = newX;
        playerPos.y = newY;
        moves++;
        document.getElementById('moves-counter').textContent = moves;
        playSound('click');
        updatePlayerPosition();
    }


    document.getElementById('move-up').addEventListener('click', () => movePlayer(0, -1));
    document.getElementById('move-down').addEventListener('click', () => movePlayer(0, 1));
    document.getElementById('move-left').addEventListener('click', () => movePlayer(-1, 0));
    document.getElementById('move-right').addEventListener('click', () => movePlayer(1, 0));


    document.addEventListener('keydown', function (event) {
        switch (event.key) {
            case 'ArrowUp':
                event.preventDefault();
                movePlayer(0, -1);
                break;
            case 'ArrowDown':
                event.preventDefault();
                movePlayer(0, 1);
                break;
            case 'ArrowLeft':
                event.preventDefault();
                movePlayer(-1, 0);
                break;
            case 'ArrowRight':
                event.preventDefault();
                movePlayer(1, 0);
                break;
        }
    });


    updatePlayerPosition();
}


function loadLevel4(container) {
    container.innerHTML = `
                <h2 style="font-size: 2.5rem; margin-bottom: 20px; color: var(--accent);">Уровень 4: Память снежинок</h2>
                
                <div class="dialogue">
                    <div class="dialogue-character">
                        <div class="character-avatar">❄</div>
                        <div class="character-name">Хранитель памяти</div>
                    </div>
                    <div class="dialogue-text">
                        Снежинки потеряли свои пары! Тебе нужно найти все одинаковые снежинки, переворачивая по две карточки за ход. 
                        Всего 8 пар снежинок. Постарайся запомнить их расположение!
                    </div>
                </div>
                
                <div style="text-align: center; margin: 30px 0;">
                    <div style="font-size: 1.3rem; color: var(--secondary); margin-bottom: 15px;">
                        Найдено пар: <span id="pairs-counter">0</span>/8
                    </div>
                    <div class="progress-container">
                        <div class="progress-bar" id="level-progress" style="width: 0%"></div>
                    </div>
                </div>
                
                <div class="memory-game" id="memory-game">
                    
                </div>
                
                <div style="text-align: center; margin-top: 30px;">
                    <button class="btn btn-secondary" id="restart-memory">
                        <i class="fas fa-redo"></i> Начать заново
                    </button>
                </div>
            `;


    initMemoryGame();
}


function initMemoryGame() {
    const memoryGame = document.getElementById('memory-game');


    const symbols = ['❄', '❅', '❆', '⛄', '🎄', '🎁', '🔔', '⭐'];


    let cards = [...symbols, ...symbols];


    cards = cards.sort(() => Math.random() - 0.5);

    let flippedCards = [];
    let matchedPairs = 0;
    let canFlip = true;


    memoryGame.innerHTML = '';


    cards.forEach((symbol, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.index = index;
        card.dataset.symbol = symbol;

        const front = document.createElement('div');
        front.className = 'front';
        front.textContent = symbol;

        const back = document.createElement('div');
        back.className = 'back';
        back.textContent = '?';

        card.appendChild(front);
        card.appendChild(back);

        card.addEventListener('click', () => flipCard(card));
        memoryGame.appendChild(card);
    });


    function flipCard(card) {
        if (!canFlip || card.classList.contains('flipped') || flippedCards.length >= 2) {
            return;
        }

        card.classList.add('flipped');
        flippedCards.push(card);
        playSound('click');


        if (flippedCards.length === 2) {
            canFlip = false;

            const card1 = flippedCards[0];
            const card2 = flippedCards[1];


            if (card1.dataset.symbol === card2.dataset.symbol) {

                playSound('success');
                matchedPairs++;
                document.getElementById('pairs-counter').textContent = matchedPairs;


                const progressPercent = (matchedPairs / symbols.length) * 100;
                document.getElementById('level-progress').style.width = `${progressPercent}%`;


                card1.style.pointerEvents = 'none';
                card2.style.pointerEvents = 'none';


                flippedCards = [];
                canFlip = true;


                if (matchedPairs === symbols.length) {

                    gameState.achievements.memoryKing = true;
                    showAchievementNotification("Король памяти", "Найдите все пары снежинок");


                    addToInventory("🧠", "Снежинка памяти");


                    setTimeout(() => {
                        completeLevel();
                    }, 1500);
                }
            } else {

                playSound('failure');


                setTimeout(() => {
                    card1.classList.remove('flipped');
                    card2.classList.remove('flipped');
                    flippedCards = [];
                    canFlip = true;
                }, 1000);
            }
        }
    }


    document.getElementById('restart-memory').addEventListener('click', initMemoryGame);
}


function loadLevel5(container) {
    container.innerHTML = `
                <h2 style="font-size: 2.5rem; margin-bottom: 20px; color: var(--accent);">Уровень 5: Собрать пазл</h2>
                
                <div class="dialogue">
                    <div class="dialogue-character">
                        <div class="character-avatar">🧩</div>
                        <div class="character-name">Мастер пазлов</div>
                    </div>
                    <div class="dialogue-text">
                        Новогодняя открытка разбита на кусочки! Перетащи каждый кусочек на правильное место, чтобы восстановить изображение. 
                        Когда все кусочки будут на своих местах, ты получишь волшебный ключ.
                    </div>
                </div>
                
                <div style="text-align: center; margin: 30px 0;">
                    <div style="font-size: 1.3rem; color: var(--secondary); margin-bottom: 15px;">
                        Собрано кусочков: <span id="puzzle-counter">0</span>/9
                    </div>
                    <div class="progress-container">
                        <div class="progress-bar" id="level-progress" style="width: 0%"></div>
                    </div>
                </div>
                
                <div class="puzzle-container">
                    <div class="puzzle-board" id="puzzle-board">
                        
                    </div>
                    
                    <div class="puzzle-pool" id="puzzle-pool">
                        
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 30px;">
                    <button class="btn btn-secondary" id="restart-puzzle">
                        <i class="fas fa-redo"></i> Перемешать
                    </button>
                </div>
            `;


    initPuzzleGame();
}


function initPuzzleGame() {
    const puzzleBoard = document.getElementById('puzzle-board');
    const puzzlePool = document.getElementById('puzzle-pool');


    puzzleBoard.innerHTML = '';
    puzzlePool.innerHTML = '';


    const puzzlePieces = [
        '🎅', '🎄', '🎁',
        '❄', '⭐', '🔔',
        '🦌', '⛄', '🎉'
    ];


    const shuffledPieces = [...puzzlePieces].sort(() => Math.random() - 0.5);
    let placedPieces = 0;


    for (let i = 0; i < puzzlePieces.length; i++) {
        const slot = document.createElement('div');
        slot.className = 'puzzle-piece';
        slot.dataset.correct = puzzlePieces[i];
        slot.dataset.index = i;
        slot.dataset.empty = 'true';
        slot.textContent = '?';
        puzzleBoard.appendChild(slot);
    }


    shuffledPieces.forEach((piece, index) => {
        const pieceElement = document.createElement('div');
        pieceElement.className = 'puzzle-piece';
        pieceElement.dataset.value = piece;
        pieceElement.dataset.index = index;
        pieceElement.textContent = piece;
        pieceElement.style.cursor = 'grab';
        pieceElement.draggable = true;


        pieceElement.addEventListener('dragstart', function (e) {
            e.dataTransfer.setData('text/plain', piece);
            e.dataTransfer.setData('index', index);
        });

        puzzlePool.appendChild(pieceElement);
    });


    document.querySelectorAll('#puzzle-board .puzzle-piece').forEach(slot => {
        slot.addEventListener('dragover', function (e) {
            e.preventDefault();
        });

        slot.addEventListener('drop', function (e) {
            e.preventDefault();


            if (this.dataset.empty === 'false') return;

            const piece = e.dataTransfer.getData('text/plain');
            const pieceIndex = e.dataTransfer.getData('index');


            if (piece === this.dataset.correct) {

                this.textContent = piece;
                this.dataset.empty = 'false';
                this.classList.add('correct');


                const pieceElement = document.querySelector(`#puzzle-pool .puzzle-piece[data-index="${pieceIndex}"]`);
                if (pieceElement) {
                    pieceElement.style.visibility = 'hidden';
                }

                placedPieces++;
                document.getElementById('puzzle-counter').textContent = placedPieces;


                const progressPercent = (placedPieces / puzzlePieces.length) * 100;
                document.getElementById('level-progress').style.width = `${progressPercent}%`;

                playSound('success');


                if (placedPieces === puzzlePieces.length) {

                    gameState.achievements.puzzleMaster = true;
                    showAchievementNotification("Мастер головоломок", "Соберите новогодний пазл");


                    addToInventory("🔑", "Волшебный ключ");


                    setTimeout(() => {
                        completeLevel();
                    }, 1500);
                }
            } else {

                playSound('failure');


                this.style.backgroundColor = 'rgba(255, 51, 102, 0.3)';
                setTimeout(() => {
                    this.style.backgroundColor = '';
                }, 500);
            }
        });
    });


    document.getElementById('restart-puzzle').addEventListener('click', initPuzzleGame);
}


function loadLevel6(container) {
    container.innerHTML = `
                <h2 style="font-size: 2.5rem; margin-bottom: 20px; color: var(--accent);">Уровень 6: Шифр Деда Мороза</h2>
                
                <div class="dialogue">
                    <div class="dialogue-character">
                        <div class="character-avatar">🎅</div>
                        <div class="character-name">Дед Мороз</div>
                    </div>
                    <div class="dialogue-text">
                        Я оставил тебе зашифрованное послание, но Снежная Королева украла ключ к шифру! 
                        Тебе нужно разгадать шифр самостоятельно. Подсказка: это шифр Цезаря со сдвигом 3.
                    </div>
                </div>
                
                <div class="cipher-container">
                    <div class="cipher-text" id="cipher-text">Фхлгхфрюжх ещзщкюфд!</div>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <div style="font-size: 1.3rem; color: var(--secondary); margin-bottom: 15px;">
                            Введите расшифрованный текст:
                        </div>
                        <div class="cipher-controls">
                            <input type="text" class="cipher-input" id="cipher-input" placeholder="Расшифрованное послание...">
                            <button class="btn btn-primary" id="check-cipher">
                                <i class="fas fa-check"></i> Проверить
                            </button>
                        </div>
                    </div>
                    
                    <div style="text-align: center; margin-top: 30px;">
                        <button class="btn btn-secondary" id="cipher-hint">
                            <i class="fas fa-lightbulb"></i> Подсказка
                        </button>
                    </div>
                </div>
            `;


    initCipherGame();
}


function initCipherGame() {

    const cipherText = "Фозжцбьлм цусезря!";
    const decodedText = "Следующий уровень!";


    document.getElementById('check-cipher').addEventListener('click', function () {
        const userInput = document.getElementById('cipher-input').value.trim();

        if (userInput.toLowerCase() === decodedText.toLowerCase()) {

            playSound('success');


            document.getElementById('cipher-text').style.color = 'var(--accent)';
            document.getElementById('cipher-text').textContent = decodedText;


            addToInventory("📜", "Древний свиток");


            setTimeout(() => {
                completeLevel();
            }, 1500);
        } else {

            playSound('failure');


            const input = document.getElementById('cipher-input');
            input.style.borderColor = 'var(--primary)';
            input.style.backgroundColor = 'rgba(255, 51, 102, 0.1)';

            setTimeout(() => {
                input.style.borderColor = 'var(--secondary)';
                input.style.backgroundColor = '';
            }, 1000);
        }
    });


    document.getElementById('cipher-hint').addEventListener('click', function () {

        const hint = document.createElement('div');
        hint.style.marginTop = '20px';
        hint.style.padding = '15px';
        hint.style.backgroundColor = 'rgba(51, 204, 255, 0.1)';
        hint.style.borderRadius = '10px';
        hint.style.color = 'var(--secondary)';
        hint.innerHTML = `
                    <strong>Подсказка:</strong> Шифр Цезаря сдвигает каждую букву на 3 позиции вперед в алфавите. 
                    Например, буква "А" становится "Г", "Б" становится "Д" и так далее.
                `;


        this.parentNode.appendChild(hint);


        this.disabled = true;
        this.innerHTML = '<i class="fas fa-lightbulb"></i> Подсказка использована';
    });


    document.getElementById('cipher-input').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            document.getElementById('check-cipher').click();
        }
    });
}


function loadLevel7(container) {
    container.innerHTML = `
                <h2 style="font-size: 2.5rem; margin-bottom: 20px; color: var(--accent);">Уровень 7: Финальная битва</h2>
                
                <div class="dialogue">
                    <div class="dialogue-character">
                        <div class="character-avatar">👑</div>
                        <div class="character-name">Снежная Королева</div>
                    </div>
                    <div class="dialogue-text">
                        Так ты добрался до меня, маленький герой! Но ты не остановишь меня! 
                        Я заморожу Новый год навсегда, и никто не получит подарков!
                    </div>
                </div>
                
                <div class="boss-battle">
                    <div class="boss-health">
                        <div style="font-size: 1.3rem; color: var(--secondary); margin-bottom: 10px; text-align: center;">
                            Здоровье Снежной Королевы: <span id="boss-health">100</span>%
                        </div>
                        <div class="health-bar">
                            <div class="health-fill" id="boss-health-bar" style="width: 100%"></div>
                        </div>
                    </div>
                    
                    <div class="boss-avatar" id="boss-avatar">👑</div>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <div style="font-size: 1.5rem; color: var(--gold); margin-bottom: 20px;">
                            Выберите атаку:
                        </div>
                        <div class="attack-buttons" id="attack-buttons">
                            
                        </div>
                    </div>
                    
                    <div id="battle-log" style="width: 100%; max-width: 600px; margin: 30px auto; min-height: 100px; background: rgba(0, 0, 0, 0.3); border-radius: 15px; padding: 20px;">
                        <div style="color: var(--secondary); font-weight: bold; margin-bottom: 10px;">Боевой журнал:</div>
                        <div id="battle-messages">
                            
                        </div>
                    </div>
                </div>
            `;


    initBossBattle();
}


function initBossBattle() {
    gameState.bossHealth = 100;
    let playerTurn = true;


    function updateBossHealth() {
        document.getElementById('boss-health').textContent = gameState.bossHealth;
        document.getElementById('boss-health-bar').style.width = `${gameState.bossHealth}%`;


        const healthBar = document.getElementById('boss-health-bar');
        if (gameState.bossHealth > 50) {
            healthBar.style.background = 'linear-gradient(90deg, #ff3366, #ff9933)';
        } else if (gameState.bossHealth > 20) {
            healthBar.style.background = 'linear-gradient(90deg, #ff9933, #ffcc00)';
        } else {
            healthBar.style.background = 'linear-gradient(90deg, #ffcc00, #66ff99)';
        }
    }


    function addBattleMessage(message, color = 'white') {
        const messages = document.getElementById('battle-messages');
        const messageElement = document.createElement('div');
        messageElement.style.marginBottom = '5px';
        messageElement.style.color = color;
        messageElement.textContent = `> ${message}`;
        messages.appendChild(messageElement);


        messages.scrollTop = messages.scrollHeight;
    }


    const attacks = [
        { name: "Новогодний шар", damage: 15, icon: "🎄", description: "Мощный удар новогодним шаром" },
        { name: "Ледяной луч", damage: 10, icon: "❄", description: "Замораживающий луч холода" },
        { name: "Волшебный посох", damage: 20, icon: "🪄", description: "Удар волшебным посохом (перезарядка 2 хода)" },
        { name: "Подарок-сюрприз", damage: 25, icon: "🎁", description: "Случайный удар (может промахнуться)" }
    ];


    const attackButtons = document.getElementById('attack-buttons');
    attackButtons.innerHTML = '';

    attacks.forEach((attack, index) => {
        const button = document.createElement('button');
        button.className = 'attack-btn';
        button.innerHTML = `
                    <div style="font-size: 2rem;">${attack.icon}</div>
                    <div>${attack.name}</div>
                    <div style="font-size: 0.9rem; opacity: 0.8;">Урон: ${attack.damage}</div>
                `;

        button.addEventListener('click', () => {
            if (!playerTurn) return;


            performPlayerAttack(attack, index);
        });

        attackButtons.appendChild(button);
    });


    function performPlayerAttack(attack, index) {
        if (!playerTurn) return;

        playerTurn = false;


        let damage = attack.damage;
        if (attack.name === "Подарок-сюрприз") {

            if (Math.random() < 0.3) {
                damage = 0;
                addBattleMessage(`Вы использовали ${attack.name}... но промахнулись!`, '#ff3366');
            } else {

                damage = Math.floor(damage * (0.7 + Math.random() * 0.6));
                addBattleMessage(`Вы использовали ${attack.name} и нанесли ${damage} урона!`, '#33ccff');
            }
        } else {

            damage = Math.floor(damage * (0.9 + Math.random() * 0.2));
            addBattleMessage(`Вы атаковали ${attack.name} и нанесли ${damage} урона!`, '#33ccff');
        }


        if (damage > 0) {
            gameState.bossHealth -= damage;
            if (gameState.bossHealth < 0) gameState.bossHealth = 0;
            updateBossHealth();


            const bossAvatar = document.getElementById('boss-avatar');
            bossAvatar.style.transform = 'scale(1.2)';
            bossAvatar.style.color = '#ff3366';

            setTimeout(() => {
                bossAvatar.style.transform = 'scale(1)';
                bossAvatar.style.color = '';
            }, 300);

            playSound('success');
        } else {
            playSound('failure');
        }


        if (gameState.bossHealth <= 0) {

            addBattleMessage('Снежная Королева побеждена! Новый год спасен!', '#66ff99');


            gameState.achievements.questCompleted = true;


            addToInventory("🏆", "Кубок победителя");


            setTimeout(() => {
                completeGame();
            }, 3000);

            return;
        }


        setTimeout(() => {
            performBossAttack();
        }, 1500);
    }


    function performBossAttack() {

        const bossAttacks = [
            { name: "Ледяная буря", damage: 10, message: "Снежная Королева вызвала ледяную бурю!" },
            { name: "Морозный луч", damage: 15, message: "Снежная Королева выпустила морозный луч!" },
            { name: "Ледяные осколки", damage: 20, message: "Снежная Королева атаковала ледяными осколками!" }
        ];


        const attack = bossAttacks[Math.floor(Math.random() * bossAttacks.length)];


        let damage = Math.floor(attack.damage * (0.8 + Math.random() * 0.4));


        addBattleMessage(`${attack.message} Вы получили ${damage} урона!`, '#ff3366');


        const bossAvatar = document.getElementById('boss-avatar');
        bossAvatar.style.transform = 'scale(1.3)';

        setTimeout(() => {
            bossAvatar.style.transform = 'scale(1)';
        }, 500);

        playSound('failure');


        playerTurn = true;
    }


    updateBossHealth();
    addBattleMessage('Битва начинается! Выберите атаку!', '#ffcc00');
}


function completeGame() {

    gameState.achievements.questCompleted = true;
    showAchievementNotification("Спаситель Нового года", "Завершите весь квест");


    gameState.score += 2000;
    gameState.giftsFound = gameState.totalGifts;


    updateStatsDisplay();


    const gameContent = document.getElementById('game-content');
    gameContent.innerHTML = `
                <div style="text-align: center; padding: 40px 20px;">
                    <h2 style="font-size: 3rem; margin-bottom: 30px; color: var(--gold);">ПОБЕДА!</h2>
                    
                    <div style="font-size: 8rem; margin: 40px 0; animation: bounce 2s infinite;">🏆</div>
                    
                    <div class="dialogue">
                        <div class="dialogue-character">
                            <div class="character-avatar">🎅</div>
                            <div class="character-name">Дед Мороз</div>
                        </div>
                        <div class="dialogue-text">
                            <p>Ты сделал это! Ты победил Снежную Королеву и спас Новый год!</p>
                            <p>Благодаря тебе праздник наступит вовремя, и все дети получат свои подарки.</p>
                            <p>От всего снежного королевства благодарим тебя, герой!</p>
                        </div>
                    </div>
                    
                    <div style="margin: 40px 0; font-size: 1.5rem; color: #ffcc66;">
                        <div>Ваш финальный счет: <strong>${gameState.score}</strong> очков</div>
                        <div>Собрано подарков: <strong>${gameState.giftsFound}/${gameState.totalGifts}</strong></div>
                        <div>Пройдено уровней: <strong>${gameState.maxLevel}/${gameState.maxLevel}</strong></div>
                    </div>
                    
                    <div style="margin-top: 50px;">
                        <button class="btn btn-primary btn-large" id="restart-game">
                            <i class="fas fa-redo"></i> Начать заново
                        </button>
                    </div>
                </div>
            `;


    document.getElementById('restart-game').addEventListener('click', function () {

        resetGame();


        document.getElementById('game-zone').classList.remove('active');
        document.getElementById('main-screen').classList.add('active');
    });


    saveGame();
}


function resetGame() {

    gameState.currentLevel = 1;
    gameState.score = 0;
    gameState.timeLeft = 1500;
    gameState.giftsFound = 0;
    gameState.inventory = Array(12).fill(null);
    gameState.levelStatus = Array(7).fill('locked');
    gameState.levelStatus[0] = 'available';
    gameState.gameStarted = false;


    updateStatsDisplay();
    updateInventoryDisplay();
    generateLevelsMap();


    document.getElementById('continue-quest').style.display = 'none';


    saveGame();
}


function completeLevel() {

    gameState.levelStatus[gameState.currentLevel - 1] = 'completed';


    if (gameState.currentLevel < gameState.maxLevel) {
        gameState.levelStatus[gameState.currentLevel] = 'available';
    }


    gameState.score += 500;
    gameState.giftsFound += 1;


    updateStatsDisplay();


    const gameContent = document.getElementById('game-content');
    const successMsg = document.createElement('div');
    successMsg.className = 'dialogue';
    successMsg.innerHTML = `
                <div class="dialogue-character">
                    <div class="character-avatar">🎉</div>
                    <div class="character-name">Уровень пройден!</div>
                </div>
                <div class="dialogue-text">
                    <p>Отлично! Вы успешно прошли уровень ${gameState.currentLevel}.</p>
                    <p>Получено: <strong>500 очков</strong> и <strong>1 подарок</strong>.</p>
                    ${gameState.currentLevel < gameState.maxLevel ?
            '<p>Следующий уровень разблокирован!</p>' :
            '<p>Это был последний уровень! Готовьтесь к финальной битве!</p>'}
                </div>
            `;

    gameContent.appendChild(successMsg);


    document.getElementById('next-level').style.display = 'inline-flex';
    document.getElementById('next-level').onclick = () => {
        if (gameState.currentLevel < gameState.maxLevel) {
            loadLevel(gameState.currentLevel + 1);
        }
    };


    saveGame();


    checkAchievements();
}


function addToInventory(icon, name) {

    const freeSlotIndex = gameState.inventory.findIndex(item => item === null);

    if (freeSlotIndex !== -1) {
        gameState.inventory[freeSlotIndex] = { icon, name };
        updateInventoryDisplay();


        showItemNotification(icon, name);
    }
}


function showItemNotification(icon, name) {
    const notification = document.createElement('div');
    notification.style.position = 'fixed';
    notification.style.top = '80px';
    notification.style.right = '20px';
    notification.style.background = 'linear-gradient(45deg, #1a3a5f, #2a5a9f)';
    notification.style.color = 'white';
    notification.style.padding = '15px';
    notification.style.borderRadius = '10px';
    notification.style.borderLeft = '5px solid var(--accent)';
    notification.style.zIndex = '1000';
    notification.style.boxShadow = '0 5px 15px rgba(0,0,0,0.3)';
    notification.style.maxWidth = '250px';
    notification.style.display = 'flex';
    notification.style.alignItems = 'center';
    notification.style.gap = '15px';
    notification.style.animation = 'slideInRight 0.5s ease, fadeOut 0.5s ease 4.5s forwards';

    notification.innerHTML = `
                <div style="font-size: 2rem;">${icon}</div>
                <div>
                    <div style="font-weight: bold; color: var(--accent);">Получен предмет!</div>
                    <div>${name}</div>
                </div>
            `;

    document.body.appendChild(notification);


    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 5000);
}


function updateInventoryDisplay() {
    const inventoryItems = document.getElementById('inventory-items');
    inventoryItems.innerHTML = '';

    gameState.inventory.forEach((item, index) => {
        const itemElement = document.createElement('div');
        itemElement.className = `inventory-item ${item ? 'filled' : 'empty'}`;
        itemElement.title = item ? item.name : 'Пустой слот';

        if (item) {
            itemElement.innerHTML = item.icon;
        }

        inventoryItems.appendChild(itemElement);
    });
}


function checkAchievements() {

    if (gameState.currentLevel >= 1 && !gameState.achievements.firstStep) {
        gameState.achievements.firstStep = true;
        showAchievementNotification("Первый шаг", "Пройдите первый уровень");
    }


    if (gameState.giftsFound >= 5 && !gameState.achievements.giftCollector) {
        gameState.achievements.giftCollector = true;
        showAchievementNotification("Собиратель подарков", "Соберите 5 подарков");
    }


    if (gameState.timeLeft > 600 && gameState.currentLevel >= 3 && !gameState.achievements.speedRunner) {
        gameState.achievements.speedRunner = true;
        showAchievementNotification("Скоростной бегун", "Пройдите 3 уровня за первые 15 минут");
    }


    updateAchievementsDisplay();
}


function showAchievementNotification(title, description) {

    const notification = document.createElement('div');
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.background = 'linear-gradient(45deg, #1a3a5f, #2a5a9f)';
    notification.style.color = 'white';
    notification.style.padding = '20px';
    notification.style.borderRadius = '15px';
    notification.style.borderLeft = '5px solid var(--gold)';
    notification.style.zIndex = '1000';
    notification.style.boxShadow = '0 10px 25px rgba(0,0,0,0.3)';
    notification.style.maxWidth = '300px';
    notification.style.animation = 'slideInRight 0.5s ease, fadeOut 0.5s ease 4.5s forwards';

    notification.innerHTML = `
                <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 10px;">
                    <div style="font-size: 2rem; color: var(--gold);">
                        <i class="fas fa-trophy"></i>
                    </div>
                    <div>
                        <h4 style="margin: 0; color: var(--gold);">Достижение разблокировано!</h4>
                        <h3 style="margin: 5px 0; color: white;">${title}</h3>
                    </div>
                </div>
                <p style="margin: 0; color: #c2e7ff;">${description}</p>
            `;

    document.body.appendChild(notification);


    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 5000);
}


function updateStatsDisplay() {
    document.getElementById('level').textContent = gameState.currentLevel;
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('gifts').textContent = `${gameState.giftsFound}/${gameState.totalGifts}`;
}


function setupEventListeners() {

    document.getElementById('start-quest').addEventListener('click', function () {
        document.getElementById('main-screen').classList.remove('active');
        document.getElementById('levels-map').classList.add('active');
    });


    document.getElementById('continue-quest').addEventListener('click', function () {
        document.getElementById('main-screen').classList.remove('active');
        document.getElementById('levels-map').classList.add('active');
    });


    document.getElementById('back-to-main').addEventListener('click', function () {
        document.getElementById('levels-map').classList.remove('active');
        document.getElementById('main-screen').classList.add('active');
    });


    document.getElementById('back-to-map').addEventListener('click', function () {
        document.getElementById('game-zone').classList.remove('active');
        document.getElementById('levels-map').classList.add('active');
        generateLevelsMap();
    });


    document.getElementById('inventory-btn').addEventListener('click', function () {
        document.getElementById('inventory').classList.toggle('active');
        updateInventoryDisplay();
    });


    document.getElementById('close-inventory').addEventListener('click', function () {
        document.getElementById('inventory').classList.remove('active');
    });


    document.getElementById('achievements-btn').addEventListener('click', function () {
        document.getElementById('achievements-modal').classList.add('active');
        updateAchievementsDisplay();
    });


    document.getElementById('close-achievements').addEventListener('click', function () {
        document.getElementById('achievements-modal').classList.remove('active');
    });


    document.getElementById('instructions-btn').addEventListener('click', function () {
        document.getElementById('instructions-modal').classList.add('active');
    });


    document.getElementById('close-instructions').addEventListener('click', function () {
        document.getElementById('instructions-modal').classList.remove('active');
    });

}


function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.left = '50%';
    notification.style.transform = 'translateX(-50%)';
    notification.style.background = 'var(--accent)';
    notification.style.color = 'white';
    notification.style.padding = '15px 30px';
    notification.style.borderRadius = '10px';
    notification.style.zIndex = '1000';
    document.body.appendChild(notification);

    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
}


function saveGame() {
    try {
        localStorage.setItem('newYearQuest', JSON.stringify(gameState));
    } catch (e) {
        console.log('Не удалось сохранить игру:', e);
    }
}


function loadGame() {
    try {
        const savedGame = localStorage.getItem('newYearQuest');
        if (savedGame) {
            const parsedGame = JSON.parse(savedGame);
            Object.assign(gameState, parsedGame);
        }
    } catch (e) {
        console.log('Не удалось загрузить игру:', e);
    }
}

function updateAchievementsDisplay() {
    const achievementsList = document.getElementById('achievements-list');
    const achievementsData = [
        { id: 'firstStep', title: 'Первый шаг', desc: 'Пройдите первый уровень', icon: '🚶' },
        { id: 'puzzleMaster', title: 'Мастер головоломок', desc: 'Соберите новогодний пазл', icon: '🧩' },
        { id: 'memoryKing', title: 'Король памяти', desc: 'Найдите все пары снежинок', icon: '🧠' },
        { id: 'speedRunner', title: 'Скоростной бегун', desc: 'Пройдите 3 уровня за первые 15 минут', icon: '⚡' },
        { id: 'giftCollector', title: 'Собиратель подарков', desc: 'Соберите 5 подарков', icon: '🎁' },
        { id: 'mazeExplorer', title: 'Исследователь лабиринтов', desc: 'Пройдите лабиринт менее чем за 25 ходов', icon: '🧭' },
        { id: 'questCompleted', title: 'Спаситель Нового года', desc: 'Завершите весь квест', icon: '🏆' }
    ];

    achievementsList.innerHTML = '';

    achievementsData.forEach(achievement => {
        const isUnlocked = gameState.achievements[achievement.id];
        const achievementElement = document.createElement('div');
        achievementElement.className = `achievement ${isUnlocked ? 'unlocked' : 'locked'}`;

        achievementElement.innerHTML = `
                    <div class="achievement-icon">${achievement.icon}</div>
                    <div>
                        <h3 style="margin-bottom: 5px; color: ${isUnlocked ? 'var(--gold)' : '#999'}">${achievement.title}</h3>
                        <p style="margin: 0; color: ${isUnlocked ? '#c2e7ff' : '#666'}">${achievement.desc}</p>
                        ${isUnlocked ?
                '<div style="margin-top: 10px; color: var(--accent);"><i class="fas fa-unlock"></i> Разблокировано</div>' :
                '<div style="margin-top: 10px; color: #666;"><i class="fas fa-lock"></i> Заблокировано</div>'}
                    </div>
                `;

        achievementsList.appendChild(achievementElement);
    });
}


function playSound(type) {
    try {
        const sound = document.getElementById(`${type}-sound`);
        if (sound) {
            sound.currentTime = 0;
            sound.play();
        }
    } catch (e) {

    }
}


function gameOver() {
    const mainScreen = document.getElementById('main-screen');
    mainScreen.innerHTML = `
                <h1 class="main-title" style="color: var(--primary);">Время вышло!</h1>
                <p class="main-subtitle">К сожалению, вы не успели спасти Новый год до наступления полуночи. Снежная Королева победила, и праздник не наступит.</p>
                <div style="font-size: 3rem; margin: 40px 0;">😔</div>
                <p style="font-size: 1.3rem; margin-bottom: 30px;">Но не отчаивайтесь! Попробуйте еще раз и будьте быстрее!</p>
                <div>
                    <button class="btn btn-primary btn-large" id="restart-game">
                        <i class="fas fa-redo"></i> Начать заново
                    </button>
                </div>
            `;

    mainScreen.classList.add('active');
    document.getElementById('levels-map').classList.remove('active');
    document.getElementById('game-zone').classList.remove('active');


    document.getElementById('restart-game').addEventListener('click', function () {
        resetGame();
        mainScreen.classList.remove('active');
        document.getElementById('main-screen').classList.add('active');
    });
}


window.onload = function () {

    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 1s ease';

    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
};
