const links = {
    lol: "https://hambugi-lol.netlify.app/",
    match: "https://hambugi-match.netlify.app/",
    auction: "https://hambugi-auction.netlify.app/"
};

function openSite(type){ window.location.href = links[type]; }
function openMiniGame(){ document.getElementById("miniGameModal").style.display = "flex"; }
function closeMiniGame(){ document.getElementById("miniGameModal").style.display = "none"; }
function showMiniMenu(){
    document.getElementById("miniMenu").style.display = "block";
    document.getElementById("ladderPage").style.display = "none";

    const pinball = document.getElementById("pinballPage");
    if(pinball){
        pinball.style.display = "none";
    }

}
function showLadderPage(){
    document.getElementById("miniMenu").style.display = "none";
    document.getElementById("ladderPage").style.display = "block";
    generateInputs();
}

function showPinballPage(){
    document.getElementById("miniMenu").style.display = "none";
    document.getElementById("ladderPage").style.display = "none";
    document.getElementById("pinballPage").style.display = "block";
}

// 글로벌 상태 저장 변수들
let ladderData = {
    count: 0,
    spacing: 0,
    linesY: [],
    bridges: [],
    players: [],
    results: [],
    finalMatches: [],
    paths: {} // 각 유저별 이동 경로 좌표 기록
};

/* =====================
   입력 제어 및 일괄 처리
===================== */
function generateInputs(){
    const count = Number(document.getElementById("playerCount").value);
    const playerBox = document.getElementById("playerInputs");
    const resultBox = document.getElementById("resultInputs");

    playerBox.innerHTML = "";
    resultBox.innerHTML = "";

    for(let i=0; i<count; i++){
        playerBox.innerHTML += `<input type="text" class="p-in" placeholder="참가자 ${i+1}" value="유저 ${i+1}">`;
        resultBox.innerHTML += `<input type="text" class="r-in" placeholder="결과 ${i+1}" value="결과 ${i+1}">`;
    }
    document.getElementById("ladderSvg").innerHTML = "";
    document.getElementById("ladderResult").innerHTML = "";
    document.getElementById("bulkPlayerInput").value = "";
    document.getElementById("bulkResultInput").value = "";
}

function handleBulkInput(type) {
    const val = document.getElementById(type === 'player' ? 'bulkPlayerInput' : 'bulkResultInput').value;
    const items = val.split(/[,?\s\n]+/).filter(v => v.trim() !== "");
    const inputs = document.querySelectorAll(type === 'player' ? '.p-in' : '.r-in');
    
    inputs.forEach((input, idx) => {
        if(items[idx]) input.value = items[idx];
    });
}

/* =====================
   사다리 알고리즘 및 경로 생성
===================== */
function createLadder() {
    ladderData.players = [...document.querySelectorAll("#playerInputs input")].map(v => v.value.trim());
    ladderData.results = [...document.querySelectorAll("#resultInputs input")].map(v => v.value.trim());

    if (ladderData.players.some(v => !v) || ladderData.results.some(v => !v)) {
        alert("모든 빈칸을 채워주세요.");
        return;
    }

    const count = ladderData.players.length;
    ladderData.count = count;
    const svg = document.getElementById("ladderSvg");
    const width = Math.max(800, count * 130);
    const height = 550;
    const paddingY = 60;
    const spacing = width / (count + 1);
    ladderData.spacing = spacing;

    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.innerHTML = "";

    // 가로선 레이어 세팅
    ladderData.linesY = [];
    for (let y = 110; y <= 440; y += 30) { ladderData.linesY.push(y); }
    ladderData.bridges = ladderData.linesY.map(() => Array(count - 1).fill(false));

    ladderData.linesY.forEach((y, yIdx) => {
        for (let i = 0; i < count - 1; i++) {
            if (i > 0 && ladderData.bridges[yIdx][i - 1]) continue;
            if (Math.random() < 0.45) {
                ladderData.bridges[yIdx][i] = true;
            }
        }
    });

    // 경로 추적 매핑 알고리즘
    ladderData.finalMatches = Array(count).fill(0);
    for (let startIdx = 0; startIdx < count; startIdx++) {
        let currentX = startIdx;
        let pathPoints = [{x: spacing * (currentX + 1), y: paddingY}];

        ladderData.linesY.forEach((y, yIdx) => {
            pathPoints.push({x: spacing * (currentX + 1), y: y});
            if (currentX < count - 1 && ladderData.bridges[yIdx][currentX]) {
                currentX++;
                pathPoints.push({x: spacing * (currentX + 1), y: y});
            } else if (currentX > 0 && ladderData.bridges[yIdx][currentX - 1]) {
                currentX--;
                pathPoints.push({x: spacing * (currentX + 1), y: y});
            }
        });
        pathPoints.push({x: spacing * (currentX + 1), y: height - paddingY});
        ladderData.finalMatches[startIdx] = currentX;
        ladderData.paths[startIdx] = pathPoints; 
    }

    // 기본 정적 사다리 그리기
    renderStaticLadder(width, height, paddingY);
    
    // 결과창 초기 배치 (결과는 숨김 처리 혹은 대기상태 처리 가능하지만 직관성을 위해 가이드 노출)
    document.getElementById("ladderResult").innerHTML = `<p class="alert-info">위 사다리판의 참가자 이름을 클릭하면 추적선과 최종 스코어보드가 활성화됩니다.</p>`;
}

function renderStaticLadder(width, height, paddingY) {
    const svg = document.getElementById("ladderSvg");
    
    // 세로선 및 라벨
    for (let i = 0; i < ladderData.count; i++) {
        const x = ladderData.spacing * (i + 1);
        svg.innerHTML += `<line x1="${x}" y1="${paddingY}" x2="${x}" y2="${height - paddingY}" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>`;
        svg.innerHTML += `
            <g class="player-trigger" onclick="animatePath(${i})" style="cursor:pointer;">
                <rect x="${x-50}" y="${paddingY-40}" width="100" height="30" rx="6" fill="#1b2338" stroke="rgba(255,255,255,0.2)"/>
                <text x="${x}" y="${paddingY-20}" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="600">${ladderData.players[i]}</text>
            </g>
        `;
        svg.innerHTML += `
            <g id="res-box-${i}">
                <text x="${x}" y="${height - paddingY + 30}" text-anchor="middle" fill="#94a3b8" font-size="14" font-weight="600">${ladderData.results[i]}</text>
            </g>
        `;
    }

    // 가로줄 다리
    ladderData.linesY.forEach((y, yIdx) => {
        for (let i = 0; i < ladderData.count - 1; i++) {
            if (ladderData.bridges[yIdx][i]) {
                const x1 = ladderData.spacing * (i + 1);
                const x2 = ladderData.spacing * (i + 2);
                svg.innerHTML += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="rgba(255,255,255,0.3)" stroke-width="3" stroke-linecap="round"/>`;
            }
        }
    });
}

/* =====================
   실시간 추적 애니메이션 효과
===================== */
function animatePath(userIdx) {
    // 기존에 그리던 애니메이션 라인이 있다면 제거
    const oldPath = document.getElementById(`active-path-${userIdx}`);
    if (oldPath) oldPath.remove();

    const points = ladderData.paths[userIdx];
    const svg = document.getElementById("ladderSvg");

    let pathString = `M ${points[0].x} ${points[0].y} `;
    for(let i=1; i<points.length; i++) {
        pathString += `L ${points[i].x} ${points[i].y} `;
    }

    // 무작위 네온 컬러 배정
    const colors = ['#4dd8ff', '#ff4d5e', '#8b7dff', '#00ffcc', '#ffcc00'];
    const chosenColor = colors[userIdx % colors.length];

    const pathElement = document.createElementNS("http://www.w3.org/2000/svg", "path");
    pathElement.setAttribute("id", `active-path-${userIdx}`);
    pathElement.setAttribute("d", pathString);
    pathElement.setAttribute("stroke", chosenColor);
    pathElement.setAttribute("stroke-width", "5");
    pathElement.setAttribute("fill", "none");
    pathElement.setAttribute("stroke-linecap", "round");
    pathElement.setAttribute("stroke-linejoin", "round");

    // SVG 애니메이션 핵심 대시 효과
    svg.appendChild(pathElement);
    const length = pathElement.getTotalLength();
    pathElement.style.strokeDasharray = length;
    pathElement.style.strokeDashoffset = length;
    
    pathElement.getBoundingClientRect(); // 브라우저 리플로우 트리거
    pathElement.style.transition = "stroke-dashoffset 1.5s ease-in-out";
    pathElement.style.strokeDashoffset = "0";

    // 애니메이션이 끝나면 하단 스코어 보드 업데이트 및 텍스트 강조
    setTimeout(() => {
        const destIdx = ladderData.finalMatches[userIdx];
        const resBox = document.getElementById(`res-box-${destIdx}`);
        if(resBox) {
            resBox.querySelector('text').setAttribute('fill', chosenColor);
            resBox.querySelector('text').setAttribute('font-size', '16');
        }
        showSummaryResult();
    }, 1500);
}

/* =====================
   결과 도출 및 텍스트 복사 기능
===================== */
function showSummaryResult() {
    const resultDiv = document.getElementById("ladderResult");
    
    let html = `
        <div class="result-header-wrap">
            <h3>📊 매칭 매니페스트</h3>
            <button class="copy-all-btn" onclick="copyResultText()">📋 결과 전체 복사</button>
        </div>
        <div class="result-grid">
    `;

    ladderData.players.forEach((player, index) => {
        const destIdx = ladderData.finalMatches[index];
        html += `
            <div class="result-card">
                <span class="p-name">👤 ${player}</span>
                <span class="arrow">➔</span>
                <span class="r-name">🎯 ${ladderData.results[destIdx]}</span>
            </div>
        `;
    });
    html += `</div>`;
    resultDiv.innerHTML = html;
}

function copyResultText() {
    let text = "[⚔️ HBG DRAFT 사다리타기 결과]\n";
    ladderData.players.forEach((player, index) => {
        const destIdx = ladderData.finalMatches[index];
        text += `${player} ➔ ${ladderData.results[destIdx]}\n`;
    });

    navigator.clipboard.writeText(text).then(() => {
        alert("결과가 클립보드에 복사되었습니다! 디스코드에 붙여넣으세요.");
    }).catch(() => {
        alert("복사에 실패했습니다. 수동으로 복사해주세요.");
    });
}

window.onload = () => {
    if(document.getElementById("playerCount")){ generateInputs(); }
};

function openPinball() {
    window.open(
        "https://lazygyu.github.io/roulette/",
        "_blank"
    );
}
