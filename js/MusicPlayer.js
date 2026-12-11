var myAudio = document.getElementById("myAudio");
var btnPlay = document.getElementById("btnPlay");
var volInfo = document.getElementById("volInfo");
var volRangeBar = document.getElementById("volRangeBar");
var infoPanel = document.getElementById("infoPanel");
var progressBar = document.getElementById("progressBar");
var musicList = document.getElementById("musicList");
// 新增左右兩個時間顯示的 DOM 抓取
var currentTimeDisplay = document.getElementById("currentTimeDisplay");
var durationDisplay = document.getElementById("durationDisplay");

var infoText = infoPanel.children[0]; // 狀態文字 (「正在播放」/「已暫停」)
var infoTime = infoPanel.children[0];

var s = 1000;
var timer = null;

// 循環模式狀態：0 = 預設(不循環), 1 = 全部循環, 2 = 單曲循環
var repeatMode = 0;
var btnRepeat = document.getElementById("btnRepeat");

setInitVolume(); // 呼叫設定初始音量函數

// 監聽音樂播放結束事件（整合循環模式）
myAudio.addEventListener("ended", function () {
    if (repeatMode === 2) {
        // 單曲循環：時間歸零並重新播放同一首
        myAudio.currentTime = 0;
        playAudio();
    } else if (musicList.selectedIndex < musicList.options.length - 1) {
        // 還沒到最後一首：自動播放下一首
        nextMusic();
    } else {
        // 已經是最後一首了：
        if (repeatMode === 1) {
            // 全部循環：跳回第一首繼續播放
            musicList.selectedIndex = 0;
            changeMusic();
        } else {
            // 預設不循環：停止播放並恢復初始空白狀態
            stopAudio();
            infoText.innerHTML = "";
        }
    }
});

function changeMusic() {
    myAudio.src = musicList.children[musicList.selectedIndex].value;
    
    // 確保切換時正確抓到新音樂的 duration
    myAudio.onloadedmetadata = function() {
        progressBar.max = myAudio.duration * s;
    };

    playAudio();
}

function setMusicTime() {
    myAudio.currentTime = progressBar.value / s;
}

// 取得時間格式
function getTimeFormat(t) {
    var min = Math.floor(t / 60);
    var sec = Math.floor(t) % 60;

    min = min < 10 ? "0" + min : min;
    sec = sec < 10 ? "0" + sec : sec;

    return min + ":" + sec;
}

// 進度狀態
function timeState() {
    if (timer) clearInterval(timer);

    timer = setInterval(function () {
        if (isNaN(myAudio.duration)) return;

        // 分別更新左側當前時間與右側總長度
        if (currentTimeDisplay && durationDisplay) {
            currentTimeDisplay.innerHTML = getTimeFormat(myAudio.currentTime);
            durationDisplay.innerHTML = getTimeFormat(myAudio.duration);
        }

        progressBar.value = myAudio.currentTime * s;

        var w = (myAudio.currentTime / myAudio.duration) * 100;
        progressBar.style.background = `linear-gradient(to right, rgb(197, 7, 0) ${w}% , rgb(236,235,234) ${w}%)`;
    }, 100);
}

// 設定初始音量
function setInitVolume() {
    volRangeBar.value = volInfo.value;
    setVolumeByRangeBar();
}

// 用 RangeBar 調音量
function setVolumeByRangeBar() {
    myAudio.volume = volRangeBar.value / volRangeBar.max;
    volInfo.value = volRangeBar.value;
    volRangeBar.style.background = `linear-gradient(to right, rgb(100, 100, 100) ${volRangeBar.value}%, rgb(210, 210, 210) ${volRangeBar.value}%)`;
}

// 用按鈕調音量
function setVolume(v) {
    volRangeBar.value = parseInt(volRangeBar.value) + v;
    setVolumeByRangeBar();
}

// 設定靜音
function setMute() {
    myAudio.muted = !myAudio.muted;
}

// 快轉及倒轉功能
function changeTime(s) {
    myAudio.currentTime += s;
}

// 下一首
function nextMusic() {
    if (musicList.selectedIndex < musicList.options.length - 1) {
        musicList.selectedIndex++;
        changeMusic();
    }
}

// 上一首
function prevMusic() {
    if (musicList.selectedIndex > 0) {
        musicList.selectedIndex--;
        changeMusic();
    }
}

// 停止音樂功能
function stopAudio() {
    pauseAudio();
    myAudio.currentTime = 0;
    if (timer) clearInterval(timer);
    infoText.innerHTML = ""; // 狀態文字保持空白
    
    // 停止時將左右時間顯示清空（不顯示 00:00）
    if (currentTimeDisplay && durationDisplay) {
        currentTimeDisplay.innerHTML = "";
        durationDisplay.innerHTML = "";
    }

    progressBar.value = 0;
    progressBar.style.background = `linear-gradient(to right, rgb(236,235,234) 0%, rgb(236,235,234) 100%)`;
}

// 播放音樂功能
function playAudio() {
    myAudio.play();
    btnPlay.innerHTML = ";";
    btnPlay.onclick = pauseAudio;
    infoText.innerHTML = "正在播放";
    timeState();

    if (!isNaN(myAudio.duration)) {
        progressBar.max = myAudio.duration * s;
    }
}

// 暫停音樂功能
function pauseAudio() {
    myAudio.pause();
    btnPlay.innerHTML = "4";
    btnPlay.onclick = playAudio;
    infoText.innerHTML = "已暫停";
    if (timer) clearInterval(timer);
}

// 切換循環模式 (點擊循環：預設 -> 全部循環 -> 單曲循環 -> 回到預設)
function toggleRepeat() {
    repeatMode = (repeatMode + 1) % 3;

    if (repeatMode === 0) {
        // 狀態 0：回到預設（顯示 bi-repeat，移除點亮狀態）
        btnRepeat.innerHTML = '<i class="bi bi-repeat"></i>';
        btnRepeat.classList.remove("active-mode");
        btnRepeat.title = "循環模式：關閉";
    } else if (repeatMode === 1) {
        // 狀態 1：全部循環（顯示 bi-repeat，加上點亮狀態）
        btnRepeat.innerHTML = '<i class="bi bi-repeat"></i>';
        btnRepeat.classList.add("active-mode");
        btnRepeat.title = "循環模式：全部循環";
    } else if (repeatMode === 2) {
        // 狀態 2：單曲循環（顯示 bi-repeat-1，維持點亮狀態）
        btnRepeat.innerHTML = '<i class="bi bi-repeat-1"></i>';
        btnRepeat.classList.add("active-mode");
        btnRepeat.title = "循環模式：單曲循環";
    }
}