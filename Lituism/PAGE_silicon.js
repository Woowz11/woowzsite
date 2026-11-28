/* ═══════════════════════════════════════════════════════════
PAGE_silicon.js — 3D-ЛАБИРИНТ "SILICON CORE" (raycasting CGI)
Ключ: silicon · стиль: ретро-CGI / кремний / красный металл
v0.2: исправлен рендер (ctx теперь привязан к DOM-canvas),
колонны в дизайне страницы, WASD-управление, без сканлайнов
═══════════════════════════════════════════════════════════ */
REGISTER_PAGE("silicon", "⬡ SILICON-3D", function(){
const RW = 640, RH = 400;
const FOV = Math.PI / 3;
const HALF_FOV = FOV / 2;
const MAX_DEPTH = 20;
const MOVE_SPD = 3.4;
const ROT_SPD = 2.6;
const MOUSE_SENS = 0.0022;

/* ═══ ГЕНЕРАТОР ЛАБИРИНТА (recursive backtracker) ═══ */
function generateMaze(w, h) {
    if (w % 2 === 0) w++;
    if (h % 2 === 0) h++;
    const maze = Array.from({length: h}, () => Array(w).fill(1));
    
    // 1) Сначала делаем базовый лабиринт (recursive backtracker)
    const stack = [[1, 1]];
    maze[1][1] = 0;
    const dirs = [[0,-2],[0,2],[-2,0],[2,0]];
    while (stack.length) {
        const [cx, cy] = stack[stack.length - 1];
        const neighbors = [];
        for (const [dx, dy] of dirs) {
            const nx = cx + dx, ny = cy + dy;
            if (nx > 0 && ny > 0 && nx < w - 1 && ny < h - 1 && maze[ny][nx] === 1) {
                neighbors.push([nx, ny, dx / 2, dy / 2]);
            }
        }
        if (neighbors.length) {
            const [nx, ny, mx, my] = neighbors[Math.floor(Math.random() * neighbors.length)];
            maze[cy + my][cx + mx] = 0;
            maze[ny][nx] = 0;
            stack.push([nx, ny]);
        } else {
            stack.pop();
        }
    }
    
    // 2) Добавляем комнаты (2-4 случайные комнаты 3x3 или 4x4)
    const rooms = 2 + Math.floor(Math.random() * 3);
    for (let r = 0; r < rooms; r++) {
        const rw = 3 + Math.floor(Math.random() * 2);
        const rh = 3 + Math.floor(Math.random() * 2);
        const rx = 2 + Math.floor(Math.random() * (w - rw - 3));
        const ry = 2 + Math.floor(Math.random() * (h - rh - 3));
        for (let y = ry; y < ry + rh; y++) {
            for (let x = rx; x < rx + rw; x++) {
                maze[y][x] = 0;
            }
        }
    }
    
    // 3) Добавляем циклы (убираем ~20% стен для нелинейности)
    for (let i = 0; i < w * h * 0.2; i++) {
        const x = 1 + Math.floor(Math.random() * (w - 2));
        const y = 1 + Math.floor(Math.random() * (h - 2));
        if (maze[y][x] === 1) {
            let n = 0;
            if (maze[y-1][x] === 0) n++;
            if (maze[y+1][x] === 0) n++;
            if (maze[y][x-1] === 0) n++;
            if (maze[y][x+1] === 0) n++;
            if (n >= 2) maze[y][x] = 0;
        }
    }
    
    // 4) Выход и старт
    maze[1][1] = 0;
    maze[1][2] = 0;
    maze[2][1] = 0;
    const exitX = w - 2, exitY = h - 2;
    maze[exitY][exitX] = 9;
    if (maze[exitY][exitX-1] === 1) maze[exitY][exitX-1] = 0;
    if (maze[exitY-1][exitX] === 1) maze[exitY-1][exitX] = 0;
    
    return maze;
}

const MAP = generateMaze(21, 21);
const MAP_H = MAP.length, MAP_W = MAP[0].length;
function wallAt(x, y){
    if(x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return 1;
    return MAP[y|0][x|0];
}

const player = { x: 1.5, y: 1.5, a: 0, hp: 100, crystals: 0, dmgFlash: 0 };

/* ═══ ПОИСК ПУСТЫХ КЛЕТОК ДЛЯ СПАВНА ═══ */
function findEmptyCells(maze, count, exclude) {
    const empties = [];
    for (let y = 1; y < maze.length - 1; y++) {
        for (let x = 1; x < maze[0].length - 1; x++) {
            if (maze[y][x] === 0) {
                if (exclude && exclude.x === x && exclude.y === y) continue;
                empties.push({x: x + 0.5, y: y + 0.5});
            }
        }
    }
    // Перемешиваем (Fisher-Yates)
    for (let i = empties.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [empties[i], empties[j]] = [empties[j], empties[i]];
    }
    return empties.slice(0, count);
}

/* ═══ ТИПЫ МОНСТРОВ И СПАВН ═══ */
const MONSTER_TYPES = {
    sentinel: { color: "#ff0044", speed: 0.8, dmg: 20, size: 0.6, hp: 1, name: "СТРАЖ" },
    stalker:  { color: "#aa44ff", speed: 1.8, dmg: 10, size: 0.5, hp: 1, name: "СТАЛКЕР" },
    brute:    { color: "#660022", speed: 0.4, dmg: 40, size: 0.9, hp: 3, name: "БРУТ" },
    phaser:   { color: "#ff44aa", speed: 1.0, dmg: 15, size: 0.55, hp: 1, name: "ФЕЙЗЕР", teleport: true },
};

function spawnMonsters(maze, count) {
    const empties = [];
    for (let y = 2; y < maze.length - 2; y++) {
        for (let x = 2; x < maze[0].length - 2; x++) {
            // Спавним только в пустых клетках и подальше от старта (расстояние > 4)
            if (maze[y][x] === 0 && Math.hypot(x - 1, y - 1) > 4) {
                empties.push({x: x + 0.5, y: y + 0.5});
            }
        }
    }
    // Перемешиваем (Fisher-Yates)
    for (let i = empties.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [empties[i], empties[j]] = [empties[j], empties[i]];
    }
    const types = Object.keys(MONSTER_TYPES);
    return empties.slice(0, count).map((c, i) => {
        const type = types[i % types.length];
        const stats = MONSTER_TYPES[type];
        return {
            x: c.x, y: c.y, alive: true, type,
            hp: stats.hp, maxHp: stats.hp,
            t: 0, teleportTimer: 0,
        };
    });
}

const START = {x: 1, y: 1};
const emptyCells = findEmptyCells(MAP, 8, START); // Только 8 кристаллов
const crystals = emptyCells.map(c => ({x: c.x, y: c.y, got: false}));

// 6 монстров разных типов
const guards = spawnMonsters(MAP, 6);

// Массив для крови и эффектов на полу
const bloodSplatters = []; 
const MAX_BLOOD = 200;

/* ═══ CSS: колонны — часть ДИЗАНА СТРАНИЦЫ, не canvas ═══ */
const CSS = `
#si-root{font:13px 'Courier New',monospace;color:#e8d9b0;padding:14px;box-sizing:border-box}
#si-root *{box-sizing:border-box}
#si-win{position:relative;width:100%;max-width:1200px;margin:0 auto;background:#050003;
    border:2px solid #7a0022;box-shadow:0 0 60px rgba(255,0,68,.4),inset 0 0 80px rgba(255,0,68,.1);
    padding:0 34px}
/* ── колонны по бокам окна ── */
.si-col{position:absolute;top:0;bottom:0;width:34px;z-index:2;pointer-events:none;
    background:repeating-linear-gradient(0deg,#1a0008 0 10px,#3a0014 10px 20px,#0d0005 20px 30px);
    border-left:1px solid #7a0022;border-right:1px solid #7a0022;
    box-shadow:inset 0 0 18px rgba(0,0,0,.85)}
.si-col.left{left:0;border-left:none}
.si-col.right{right:0;border-right:none}
/* капитель и база колонны */
.si-col::before,.si-col::after{content:"";position:absolute;left:-3px;right:-3px;height:14px;
    background:linear-gradient(180deg,#d4af37,#7a5a10,#3a2a08);
    border:1px solid #ffd966;box-shadow:0 0 10px rgba(212,175,55,.5)}
.si-col::before{top:0}
.si-col::after{bottom:0}
/* золотой глиф на колонне */
.si-col .si-glyph{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);
    color:#d4af37;font-size:16px;text-shadow:0 0 8px #ff0044;opacity:.8;letter-spacing:2px;
    writing-mode:vertical-rl}
/* ── игровая рамка ── */
#si-frame{position:relative;border:2px solid #3a1020;outline:1px solid #d4af37;outline-offset:3px;
    background:#000;box-shadow:0 0 24px rgba(255,0,68,.3)}
#si-cv{display:block;width:100%;height:auto;image-rendering:pixelated;image-rendering:crisp-edges;
    cursor:none;background:#000}
/* ── заголовок и подвал окна ── */
.si-head,.si-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;
    padding:5px 10px;background:linear-gradient(90deg,#3a0014,#12060a);border:1px solid #7a0022;
    color:#ffd966;letter-spacing:2px;font-size:11px}
.si-head{border-bottom:none}
.si-foot{border-top:none;color:#8a6a72;font-size:10px}
.si-head b{color:#ff4d7a;font-weight:normal}
#si-hud{position:absolute;inset:0;pointer-events:none;padding:10px;display:flex;flex-direction:column;justify-content:space-between}
.si-top,.si-bot{display:flex;justify-content:space-between;gap:10px}
.si-box{background:rgba(5,0,3,.9);border:1px solid #7a0022;padding:6px 12px;font-size:12px;letter-spacing:1px;color:#ffd966;text-shadow:0 0 8px #ff0044}
.si-box b{color:#ff4d7a;font-weight:normal}
.si-box.red{color:#ff0044;border-color:#ff0044}
.si-box.gold{color:#ffd966}
#si-msg{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font-size:24px;letter-spacing:4px;
    color:#ffd966;text-shadow:0 0 16px #ff0044,0 0 32px #ff0044;text-align:center;pointer-events:none;opacity:0;transition:opacity .4s}
#si-msg.on{opacity:1}
#si-mm{position:absolute;right:8px;bottom:8px;width:140px;height:140px;background:rgba(5,0,3,.9);border:2px solid #7a0022;box-shadow:0 0 20px rgba(255,0,68,.3);z-index:3}
#si-start{position:absolute;inset:0;background:rgba(5,0,3,.97);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;z-index:10;cursor:pointer}
#si-start h1{font-size:32px;letter-spacing:8px;color:#ffd966;text-shadow:0 0 16px #ff0044;margin:0}
#si-start p{color:#8a6a72;font-size:13px;letter-spacing:2px;margin:0}
#si-start .si-keys{display:flex;gap:6px;margin:4px 0}
#si-start .si-keys kbd{background:#12060c;border:1px solid #7a0022;color:#ffd966;font:11px 'Courier New',monospace;padding:3px 7px}
#si-start .si-go{padding:12px 32px;background:#7a0022;border:2px solid #ff0044;color:#fff;font:bold 14px 'Courier New',monospace;letter-spacing:4px;cursor:pointer;transition:all .2s}
#si-start .si-go:hover{background:#c00040;box-shadow:0 0 20px rgba(255,0,68,.6)}
.si-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 55%,rgba(255,0,68,.28) 100%);z-index:1}
.si-cross{position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px 0 0 -10px;pointer-events:none;z-index:6}
.si-cross::before,.si-cross::after{content:"";position:absolute;background:#ff0044;box-shadow:0 0 6px #ff0044}
.si-cross::before{left:9px;top:0;width:2px;height:20px}
.si-cross::after{top:9px;left:0;height:2px;width:20px}
@media(max-width:768px){#si-mm{width:90px;height:90px}#si-start h1{font-size:20px;letter-spacing:4px}#si-win{padding:0 18px}.si-col{width:18px}}
`;

function ensureCss(){
    if(document.getElementById("si-css")) return;
    const s = document.createElement("style");
    s.id = "si-css"; s.textContent = CSS;
    document.head.appendChild(s);
}

/* ═══ RAYCASTING ═══ */
const zBuffer = new Float32Array(RW);

function castRay(px, py, angle){
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let mapX = px|0, mapY = py|0;
    const ddx = Math.abs(1/dx), ddy = Math.abs(1/dy);
    let stepX, stepY, sideX, sideY;
    if(dx < 0){ stepX = -1; sideX = (px - mapX) * ddx; }
    else      { stepX =  1; sideX = (mapX + 1 - px) * ddx; }
    if(dy < 0){ stepY = -1; sideY = (py - mapY) * ddy; }
    else      { stepY =  1; sideY = (mapY + 1 - py) * ddy; }
    let hit = 0, side = 0, depth = 0;
    while(!hit && depth < MAX_DEPTH){
        if(sideX < sideY){ sideX += ddx; mapX += stepX; side = 0; }
        else             { sideY += ddy; mapY += stepY; side = 1; }
        const w = wallAt(mapX, mapY);
        if(w > 0) hit = w;
        depth++;
    }
    let dist;
    if(side === 0) dist = (mapX - px + (1 - stepX) / 2) / dx;
    else           dist = (mapY - py + (1 - stepY) / 2) / dy;
    let wallX;
    if(side === 0) wallX = py + dist * dy;
    else           wallX = px + dist * dx;
    wallX -= Math.floor(wallX);
    return { dist, side, wallX, type: hit };
}

/* ctx и img инициализируются ПОСЛЕ вставки DOM (главный фикс!) */
let ctx = null, img = null, buf = null;

function wallColor(type, side){
    const s = side ? 0.7 : 1;
    switch(type){
        case 1: return [180*s|0, 30*s|0, 50*s|0];
        case 2: return [212*s|0, 175*s|0, 55*s|0];
        case 3: return [100*s|0, 130*s|0, 160*s|0];
        case 4: return [40*s|0, 10*s|0, 20*s|0];
        case 9: return [255, 220, 100];
    }
    return [100,100,100];
}

function renderScene(){
    if(!ctx) return;
    for(let y = 0; y < RH; y++){
        const isFloor = y > RH/2;
        const t = isFloor ? (y - RH/2) / (RH/2) : (RH/2 - y) / (RH/2);
        let r, g, b;
        if(isFloor){ r = 20 * t|0; g = 8 * t|0; b = 14 * t|0; }
        else       { r = 30 * t|0; g = 0; b = 10 * t|0; }
        for(let x = 0; x < RW; x++){
            const i = (y * RW + x) * 4;
            buf[i] = r; buf[i+1] = g; buf[i+2] = b; buf[i+3] = 255;
        }
    }
    // Отрисовка крови и эффектов на полу
    for (let i = bloodSplatters.length - 1; i >= 0; i--) {
        const b = bloodSplatters[i];
        const dx = b.x - player.x, dy = b.y - player.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        if (dist > 0.2 && dist < MAX_DEPTH) {
            const angle = Math.atan2(dy, dx) - player.a;
            let norm = angle;
            while(norm > Math.PI) norm -= Math.PI*2;
            while(norm < -Math.PI) norm += Math.PI*2;
            
            if(Math.abs(norm) < HALF_FOV) {
                const screenX = (0.5 + norm / FOV) * RW;
                const size = (RH / dist) * (b.type === "teleport" ? 0.5 : 0.3);
                const fog = Math.max(0.1, 1 - dist / MAX_DEPTH);
                
                ctx.save();
                ctx.globalAlpha = b.life * fog * 0.7;
                ctx.fillStyle = b.color;
                
                if (b.type === "teleport") {
                    // Круг для эффекта телепортации
                    ctx.beginPath();
                    ctx.arc(screenX, RH/2 + size*0.3, size*0.8, 0, Math.PI*2);
                    ctx.fill();
                } else {
                    // Лужа крови (сплюснутый эллипс для перспективы)
                    ctx.beginPath();
                    ctx.ellipse(screenX, RH/2 + size*0.3, size*0.8, size*0.3, 0, 0, Math.PI*2);
                    ctx.fill();
                }
                ctx.restore();
            }
        }
        
        b.life -= 0.0015; // Медленно исчезает
        if (b.life <= 0) bloodSplatters.splice(i, 1);
    }
    for(let x = 0; x < RW; x++){
        const rayAngle = player.a - HALF_FOV + (x / RW) * FOV;
        const r = castRay(player.x, player.y, rayAngle);
        const corr = r.dist * Math.cos(rayAngle - player.a);
        zBuffer[x] = corr;
        const wallH = (RH / corr)|0;
        const drawStart = Math.max(0, (RH - wallH) / 2 | 0);
        const drawEnd = Math.min(RH, (RH + wallH) / 2 | 0);
        const [cr, cg, cb] = wallColor(r.type, r.side);
        const fog = Math.max(0.15, 1 - corr / MAX_DEPTH);
        const fr = cr * fog|0, fg = cg * fog|0, fb = cb * fog|0;
        const texX = (r.wallX * 8 | 0) % 2;
        const texDark = texX ? 0.85 : 1;
        for(let y = drawStart; y < drawEnd; y++){
            const i = (y * RW + x) * 4;
            buf[i] = fr * texDark|0;
            buf[i+1] = fg * texDark|0;
            buf[i+2] = fb * texDark|0;
            buf[i+3] = 255;
        }
    }
    ctx.putImageData(img, 0, 0);

    const sprites = [];
    crystals.forEach((c, i) => { if(!c.got) sprites.push({x: c.x, y: c.y, kind: "crystal", id: i}); });
    guards.forEach((g, i) => { if(g.alive) sprites.push({x: g.x, y: g.y, kind: "guard", id: i}); });
    sprites.sort((a, b) => ((b.x-player.x)**2+(b.y-player.y)**2) - ((a.x-player.x)**2+(a.y-player.y)**2));
    sprites.forEach(sp => drawSprite(sp));
}

function drawSprite(sp){
    const dx = sp.x - player.x, dy = sp.y - player.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if(dist < 0.3 || dist > MAX_DEPTH) return;
    const angle = Math.atan2(dy, dx) - player.a;
    let norm = angle;
    while(norm > Math.PI) norm -= Math.PI*2;
    while(norm < -Math.PI) norm += Math.PI*2;
    if(Math.abs(norm) > HALF_FOV + 0.1) return;
    const screenX = (0.5 + norm / FOV) * RW;
    const size = (RH / dist) * 0.6;
    const fog = Math.max(0.2, 1 - dist / MAX_DEPTH);
    const sx = screenX - size/2, sy = (RH - size)/2;
    const cx = screenX|0;
    if(cx >= 0 && cx < RW && zBuffer[cx] < dist) return;

    if(sp.kind === "crystal"){
        const pulse = 0.8 + Math.sin(performance.now()/200 + sp.id)*0.2;
        ctx.save();
        ctx.globalAlpha = fog * pulse;
        const grad = ctx.createRadialGradient(screenX, RH/2, 0, screenX, RH/2, size);
        grad.addColorStop(0, "rgba(255,80,120,0.6)");
        grad.addColorStop(1, "rgba(255,0,68,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(sx - size*0.3, sy - size*0.3, size*1.6, size*1.6);
        ctx.fillStyle = "#ff0044";
        ctx.beginPath();
        ctx.moveTo(screenX, sy);
        ctx.lineTo(screenX + size*0.4, RH/2);
        ctx.lineTo(screenX, sy + size);
        ctx.lineTo(screenX - size*0.4, RH/2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffd966";
        ctx.beginPath();
        ctx.moveTo(screenX, sy + size*0.3);
        ctx.lineTo(screenX + size*0.15, RH/2);
        ctx.lineTo(screenX, sy + size*0.7);
        ctx.lineTo(screenX - size*0.15, RH/2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    } else {
        ctx.save();
        ctx.globalAlpha = fog;
        ctx.fillStyle = "#3a0010";
        ctx.fillRect(sx + size*0.2, sy + size*0.3, size*0.6, size*0.7);
        ctx.fillStyle = "#5a0020";
        ctx.beginPath();
        ctx.arc(screenX, sy + size*0.25, size*0.25, 0, Math.PI*2);
        ctx.fill();
        const eyeGlow = 0.7 + Math.sin(performance.now()/150)*0.3;
        ctx.fillStyle = `rgba(255,0,68,${eyeGlow})`;
        ctx.shadowColor = "#ff0044";
        ctx.shadowBlur = 8;
        ctx.fillRect(screenX - size*0.12, sy + size*0.2, size*0.08, size*0.06);
        ctx.fillRect(screenX + size*0.05, sy + size*0.2, size*0.08, size*0.06);
        ctx.restore();
    }
}

function drawMinimap(){
    const mm = document.getElementById("si-mm");
    if(!mm) return;
    const mc = mm.getContext("2d");
    const s = 140 / MAP_W;
    mc.fillStyle = "#050003";
    mc.fillRect(0, 0, 140, 140);
    for(let y = 0; y < MAP_H; y++){
        for(let x = 0; x < MAP_W; x++){
            const w = MAP[y][x];
            if(!w) continue;
            if(w === 1) mc.fillStyle = "#7a0022";
            else if(w === 2) mc.fillStyle = "#d4af37";
            else if(w === 3) mc.fillStyle = "#6482a0";
            else if(w === 9) mc.fillStyle = "#ffd966";
            else mc.fillStyle = "#2a0a14";
            mc.fillRect(x*s, y*s, s, s);
        }
    }
    crystals.forEach(c => { if(!c.got){ mc.fillStyle = "#ff0044"; mc.fillRect(c.x*s-2, c.y*s-2, 4, 4); } });
    guards.forEach(g => { if(g.alive){ mc.fillStyle = "#ff4d7a"; mc.beginPath(); mc.arc(g.x*s, g.y*s, 3, 0, Math.PI*2); mc.fill(); } });
    mc.fillStyle = "#ffd966";
    mc.beginPath(); mc.arc(player.x*s, player.y*s, 3, 0, Math.PI*2); mc.fill();
    mc.strokeStyle = "#ffd966"; mc.lineWidth = 1;
    mc.beginPath(); mc.moveTo(player.x*s, player.y*s);
    mc.lineTo(player.x*s + Math.cos(player.a)*10, player.y*s + Math.sin(player.a)*10); mc.stroke();
}

function tryMove(dx, dy){
    const margin = 0.2;
    const nx = player.x + dx, ny = player.y + dy;
    if(!wallAt(nx + Math.sign(dx)*margin, player.y)) player.x = nx;
    if(!wallAt(player.x, ny + Math.sign(dy)*margin)) player.y = ny;
}

function update(dt){
    // ── WASD: W/S вперёд-назад, A/D стрейф. Поворот: Q/E и стрелки. ──
    if(keys["w"]) tryMove(Math.cos(player.a)*MOVE_SPD*dt, Math.sin(player.a)*MOVE_SPD*dt);
    if(keys["s"]) tryMove(-Math.cos(player.a)*MOVE_SPD*dt, -Math.sin(player.a)*MOVE_SPD*dt);
    if(keys["a"]) tryMove(Math.cos(player.a - Math.PI/2)*MOVE_SPD*dt*0.75, Math.sin(player.a - Math.PI/2)*MOVE_SPD*dt*0.75);
    if(keys["d"]) tryMove(Math.cos(player.a + Math.PI/2)*MOVE_SPD*dt*0.75, Math.sin(player.a + Math.PI/2)*MOVE_SPD*dt*0.75);
    if(keys["q"] || keys["arrowleft"])  player.a -= ROT_SPD * dt;
    if(keys["e"] || keys["arrowright"]) player.a += ROT_SPD * dt;

    crystals.forEach(c => {
        if(c.got) return;
        if(Math.hypot(c.x - player.x, c.y - player.y) < 0.5){
            c.got = true; player.crystals++;
            try{ if(window.GSFX) GSFX.play("coin"); }catch(e){}
            showMsg("КРИСТАЛЛ ЛИТИЯ +1 · G-TOKEN ×100");
        }
    });

    guards.forEach(g => {
        if(!g.alive) return;
        const stats = MONSTER_TYPES[g.type];
        const dx = player.x - g.x, dy = player.y - g.y;
        const d = Math.hypot(dx, dy);
        
        // Телепортация для Фейзера
        if (stats.teleport) {
            g.teleportTimer += dt;
            if (g.teleportTimer > 3 && d < 6) {
                const angle = Math.random() * Math.PI * 2;
                const dist = 2 + Math.random() * 2;
                const nx = player.x + Math.cos(angle) * dist;
                const ny = player.y + Math.sin(angle) * dist;
                if (!wallAt(Math.floor(nx), Math.floor(ny))) {
                    g.x = nx; g.y = ny;
                    g.teleportTimer = 0;
                    // Эффект телепортации
                    bloodSplatters.push({x: g.x, y: g.y, color: stats.color, life: 0.5, type: "teleport"});
                }
            }
        }
        
        // Движение к игроку
        if(d < 10 && d > 0.3){
            const spd = stats.speed * dt;
            const nx = g.x + (dx/d) * spd, ny = g.y + (dy/d) * spd;
            // Простая проверка коллизий со стенами
            if(!wallAt(Math.floor(nx), Math.floor(ny))) { g.x = nx; g.y = ny; }
            else if(!wallAt(Math.floor(nx), Math.floor(g.y))) { g.x = nx; }
            else if(!wallAt(Math.floor(g.x), Math.floor(ny))) { g.y = ny; }
        }
        
        // Атака
        if(d < 0.5){
            player.hp -= stats.dmg;
            player.dmgFlash = 0.5;
            g.hp--;
            
            // Кровь на полу при ударе
            bloodSplatters.push({x: player.x, y: player.y, color: "#ff0044", life: 1.0, type: "blood"});
            
            if (g.hp <= 0) {
                g.alive = false;
                // Всплеск крови при смерти монстра
                for (let i = 0; i < 5; i++) {
                    bloodSplatters.push({
                        x: g.x + (Math.random()-0.5)*0.5,
                        y: g.y + (Math.random()-0.5)*0.5,
                        color: stats.color, life: 1.0, type: "blood"
                    });
                }
            }
            try{ if(window.GSFX) GSFX.play("err"); }catch(e){}
            showMsg(`⚠ ${stats.name} АТАКУЕТ · HP -${stats.dmg}`, true);
        }
        g.t += dt;
    });

    // Проверяем центр игрока для выхода (исправленная коллизия)
    const cx = Math.floor(player.x + 0.5);
    const cy = Math.floor(player.y + 0.5);
    if(wallAt(cx, cy) === 9 && player.crystals >= crystals.length){
        showMsg("★ ВЫХОД ОТКРЫТ · REALITY_2.0 ★");
        try{ if(window.GSFX) GSFX.play("win"); }catch(e){}
    }

    if(player.dmgFlash > 0) player.dmgFlash -= dt;
    if(player.hp <= 0){
        showMsg("☠ СИГНАЛ ПОТЕРЯН · SIGTERM", true);
        try{ if(window.GSFX) GSFX.play("lose"); }catch(e){}
        setTimeout(resetGame, 2500);
        player.hp = 0;
    }
}

function resetGame(){
    player.x = 1.5; player.y = 1.5; player.a = 0;
    player.hp = 100; player.crystals = 0; player.dmgFlash = 0;
    crystals.forEach(c => c.got = false);
    guards.forEach(g => g.alive = true);
}

function updateHUD(){
    const hHp = document.getElementById("si-hp");
    const hCr = document.getElementById("si-cr");
    const hTk = document.getElementById("si-tk");
    const hPos = document.getElementById("si-pos");
    if(hHp){ hHp.innerHTML = "HP <b>" + player.hp + "</b>"; hHp.classList.toggle("red", player.hp < 30); }
    if(hCr) hCr.innerHTML = "КРИСТАЛЛЫ <b>" + player.crystals + "/" + crystals.length + "</b>";
    if(hTk) hTk.innerHTML = "G-TOKEN <b>" + (player.crystals * 100) + "</b>";
    if(hPos) hPos.textContent = `X:${player.x.toFixed(1)} Y:${player.y.toFixed(1)} A:${(player.a*57.3%360).toFixed(0)}°`;
}

let msgTimer = 0;
function showMsg(txt, bad){
    const m = document.getElementById("si-msg");
    if(!m) return;
    m.textContent = txt;
    m.style.color = bad ? "#ff0044" : "#ffd966";
    m.classList.add("on");
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => m.classList.remove("on"), 2200);
}

const keys = {};
let ptrLock = false;

function onKey(e, down){
    // e.code — ФИЗИЧЕСКАЯ клавиша, не зависит от раскладки
    const c = e.code;
    if (c === "KeyW") keys["w"] = down;
    else if (c === "KeyA") keys["a"] = down;
    else if (c === "KeyS") keys["s"] = down;
    else if (c === "KeyD") keys["d"] = down;
    else if (c === "KeyQ") keys["q"] = down;
    else if (c === "KeyE") keys["e"] = down;
    else if (c === "ArrowLeft")  { keys["arrowleft"] = down; if (down) e.preventDefault(); }
    else if (c === "ArrowRight") { keys["arrowright"] = down; if (down) e.preventDefault(); }
    else if (c === "ArrowUp")    { keys["arrowup"] = down; if (down) e.preventDefault(); }
    else if (c === "ArrowDown")  { keys["arrowdown"] = down; if (down) e.preventDefault(); }
    if (down && c === "Escape" && ptrLock) document.exitPointerLock();
}

let lastT = 0, raf = 0;
function loop(t){
    const dt = Math.min(0.05, (t - lastT) / 1000);
    lastT = t;
    if(running){
        update(dt);
        renderScene();
        drawMinimap();
        updateHUD();
        if(player.dmgFlash > 0){
            ctx.fillStyle = `rgba(255,0,68,${player.dmgFlash})`;
            ctx.fillRect(0, 0, RW, RH);
        }
    }
    raf = requestAnimationFrame(loop);
}

let running = false;
function init(attempt){
    attempt = attempt || 0;
    const rootEl = document.getElementById("si-root");
    if(!rootEl){
        if(attempt < 30) return setTimeout(() => init(attempt + 1), 80);
        return console.warn("[SILICON] #si-root не найден");
    }
    if(window.__siClean){ try{ window.__siClean(); }catch(e){} }
    ensureCss();
    rootEl.innerHTML = `
        <div id="si-win">
            <div class="si-col left"><span class="si-glyph">𐌋𐌉𐌕</span></div>
            <div class="si-col right"><span class="si-glyph">𐌕𐌉𐌋</span></div>
            <div class="si-head">⬡ SILICON CORE · <b>КРЕМНИЕВОЕ ЯДРО</b> · v.0.2b</div>
            <div id="si-frame">
                <canvas id="si-cv" width="${RW}" height="${RH}"></canvas>
                <div class="si-vig"></div>
                <div class="si-cross"></div>
                <div id="si-hud">
                    <div class="si-top">
                        <div class="si-box red" id="si-hp">HP <b>100</b></div>
                        <div class="si-box gold" id="si-cr">КРИСТАЛЛЫ <b>0/${crystals.length}</b></div>
                        <div class="si-box" id="si-tk">G-TOKEN <b>0</b></div>
                    </div>
                    <div class="si-bot"></div>
                </div>
                <canvas id="si-mm" width="140" height="140"></canvas>
                <div id="si-msg"></div>
                <div id="si-start">
                    <h1>⬡ SILICON CORE</h1>
                    <p>СОБЕРИ 8 КРИСТАЛЛОВ ЛИТИЯ · НАЙДИ ВЫХОД · ИЗБЕГАЙ СТРАЖЕЙ</p>
                    <div class="si-keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> движение · <kbd>Q</kbd><kbd>E</kbd> поворот · <kbd>МЫШЬ</kbd> обзор</div>
                    <button class="si-go" id="si-go">▶ ЗАПУСТИТЬ ПРОТОКОЛ</button>
                </div>
            </div>
            <div class="si-foot"><span id="si-pos">X:1.5 Y:1.5 A:0°</span><span>GOLU · RED PROTOCOL · SIGTERM = БОЛЬ</span></div>
        </div>
    `;

    // ═══ ГЛАВНЫЙ ФИКС: ctx берётся из РЕАЛЬНОГО DOM-canvas ═══
    const cvEl = document.getElementById("si-cv");
    ctx = cvEl.getContext("2d", { alpha: false });
    img = ctx.createImageData(RW, RH);
    buf = img.data;

    const startEl = document.getElementById("si-start");
    const goBtn = document.getElementById("si-go");

    goBtn.addEventListener("click", () => {
        startEl.style.display = "none";
        running = true;
        try{ cvEl.requestPointerLock(); }catch(e){}
        try{ if(window.GSFX) GSFX.play("boot"); }catch(e){}
        showMsg("ПРОТОКОЛ SILICON АКТИВЕН");
    });

    document.addEventListener("keydown", e => onKey(e, true));
    document.addEventListener("keyup", e => onKey(e, false));
    document.addEventListener("mousemove", e => {
        if(ptrLock && running) player.a += e.movementX * MOUSE_SENS;
    });
    document.addEventListener("pointerlockchange", () => {
        ptrLock = document.pointerLockElement === cvEl;
        if(!ptrLock && running){
            startEl.style.display = "flex";
            startEl.querySelector("h1").textContent = "⏸ ПАУЗА";
            goBtn.textContent = "▶ ПРОДОЛЖИТЬ";
        }
    });
    cvEl.addEventListener("click", () => {
        if(running && !ptrLock){ try{ cvEl.requestPointerLock(); }catch(e){} }
    });

    window.__siClean = () => {
        running = false;
        cancelAnimationFrame(raf);
        if(ptrLock) document.exitPointerLock();
        document.removeEventListener("keydown", onKey);
        document.removeEventListener("keyup", onKey);
        ctx = null; img = null; buf = null;
        window.__siClean = null;
    };

    // первый кадр — чтобы canvas не был пустым до старта
    renderScene(); drawMinimap(); updateHUD();
    lastT = performance.now();
    raf = requestAnimationFrame(loop);
}

const live = function(){ try{ init(); }catch(e){ console.error("[SILICON]", e); } };
return ELEMENT_SITE(`<div id="si-root"></div>`, function(){}, false, live);
});