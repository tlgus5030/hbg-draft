const links = {
    lol: "https://hambugi-lol.netlify.app/",
    match: "https://hambugi-match.netlify.app/",
    auction: "https://hambugi-auction.netlify.app/"
};

function openSite(type){
    window.location.href = links[type];
}

function openMiniGame(){

    const result = prompt(
        "실행할 미니게임\n\n1 = 룰렛\n2 = 팀장 뽑기"
    );

    if(result === "1"){
        alert("룰렛 페이지 제작 후 연결하세요.");
    }

    if(result === "2"){
        alert("팀장 뽑기 페이지 제작 후 연결하세요.");
    }

}