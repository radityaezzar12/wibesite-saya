const gasBtn = document.getElementById("gasBtn");

gasBtn.addEventListener("click", function() {

    document.getElementById("formPage").style.display = "none";
    document.getElementById("hasilPage").style.display = "block";

    const namaMotor = document.getElementById("namaMotor").value;
    const konsumsiBbm = Number(document.getElementById("konsumsiBbm").value);
    const jarakTempuh = Number(document.getElementById("jarakTempuh").value);
    const pp = document.getElementById("pp").checked;
    const bensin = document.getElementById("bensin").value;

    if (

        isNaN(konsumsiBbm) ||
        isNaN(jarakTempuh) ||
        konsumsiBbm <= 0 ||
        jarakTempuh <= 0

    ) {
        alert("Masuk angka yang valid!");
        return;

    }

    let hargaBensin = 0;
    if (bensin === "Pertalite") {
        hargaBensin = 10000;

    } else if (bensin === "Pertamax") {
        hargaBensin = 16250;

    } else {
        hargaBensin = 20750;

    }

    let estimasiJarak = jarakTempuh;
    if (pp) {
        estimasiJarak = jarakTempuh * 2;

    }

    const liter = estimasiJarak / konsumsiBbm;
    const totalHarga = liter * hargaBensin;
    const estimasiWaktu = estimasiJarak / 50;

    const hasil = document.getElementById("hasil");
    hasil.style.display = "block";
    hasil.innerHTML = `

        <h2>Estimasi Perjalanan</h2>
        
        <p><strong>Motor :</strong> ${namaMotor}</p>
        <p><strong>Jarak :</strong> ${estimasiJarak} KM</p>
        <p><strong>Mode :</strong> ${pp ? "PP" : "Sekali Jalan"}</p>
        <p><strong>BBM Dibutuhkan :</strong> ${liter.toFixed(1)} Liter</p>
        <p><strong>Total Biaya :</strong> Rp ${totalHarga.toLocaleString("id-ID")}</p>
        <p><strong>Estimasi Waktu Yang Tempuh :</strong> ${estimasiWaktu.toFixed(1)} Jam</p>

        <button id="okBtn">OK</button>

    `;

    const okBtn = document.getElementById("okBtn");
    const stopBtn = document.getElementById("stopBtn");
    const lanjutBtn = document.getElementById("lanjutBtn");
    const selesaiBtn = document.getElementById("selesaiBtn");

        okBtn.addEventListener("click", function() {
        
            document.getElementById("hasilPage").style.display = "none";
            document.getElementById("trackingPage").style.display = "block";

            const tracking = document.getElementById("tracking");
            tracking.style.display = "block";

            mulaiTimer();
            mulaiGps();

            stopBtn.addEventListener("click", function() {

                clearInterval(timerInterval);

                navigator.geolocation.clearWatch(gpsId);

                stopBtn.style.display = "none";

                document.getElementById("lanjutBtn").style.display = "block";

                document.getElementById("selesaiBtn").style.display = "block";

        });

    });

    lanjutBtn.addEventListener("click", function() {

        document.getElementById("lanjutBtn").style.display = "none";
        document.getElementById("selesaiBtn").style.display = "none";

        stopBtn.style.display = "block";

        mulaiTimer();
        mulaiGps();

    });

    selesaiBtn.addEventListener("click", function () {

        document.getElementById("summaryMotor").textContent =
            namaMotor;

        document.getElementById("summaryMode").textContent =
            pp ? "PP" : "Sekali Jalan";

        document.getElementById("summaryBensin").textContent =
            bensin;

        document.getElementById("summaryJarak").textContent =
            totalJarak.toFixed(2);

        document.getElementById("summaryWaktu").textContent =
            document.getElementById("timer").textContent;

        document.getElementById("trackingPage").style.display =
            "none";

        document.getElementById("summaryPage").style.display =
            "block";

        document.getElementById("summaryMaxSpeed").textContent =
            maxSpeed.toFixed(1);

        document.getElementById("summaryAvgSpeed").textContent =
            (speedCount > 0
                ? totalSpeed / speedCount
                : 0
            ).toFixed(1);

    });

});

let detik = 0;
let timerInterval;
let gpsId;

let totalJarak = 0;

let lastLatitude = null;
let lastLongitude = null;

let maxSpeed = 0;
let totalSpeed = 0;
let speedCount = 0;

function mulaiTimer() {

    clearInterval(timerInterval);

    timerInterval = setInterval(function() {

        detik++;

        const jam = Math.floor(detik / 3600);
        const menit = Math.floor((detik % 3600) / 60);
        const sisaDetik = detik % 60;

        document.getElementById("timer").textContent =
            String(jam).padStart(2, "0") + ":" +
            String(menit).padStart(2, "0") + ":" +
            String(sisaDetik).padStart(2, "0");

    }, 1000);

}

function updateSpeed(speed) {

    if (speed === null) {

        document.getElementById("kecepatan").textContent = "0";
        return;

    }

    const speedKmh = speed * 3.6;

    document.getElementById("kecepatan").textContent =
        speedKmh.toFixed(1);

    if (speedKmh > maxSpeed) {
        maxSpeed = speedKmh;

    }

    totalSpeed += speedKmh;
    speedCount++;

    const avgSpeed = totalSpeed / speedCount;

    document.getElementById("maxSpeed").textContent =
        maxSpeed.toFixed(1);

    document.getElementById("avgSpeed").textContent =
        avgSpeed.toFixed(1);

}

function updateGpsInfo(position) {

    document.getElementById("accuracy").textContent =
        position.coords.accuracy.toFixed(0);

    const accuracyE1 =
        document.getElementById("accuracy");

    const accuracy =
        position.coords.accuracy;

    accuracyE1.classList.remove(
        "good",
        "medium",
        "bad"
    );

    if (accuracy <= 20) {
        accuracyE1.classList.add("good");

    } else if (accuracy <= 50) {
        accuracyE1.classList.add("medium");

    } else {
        accuracyE1.classList.add("bad");

    }

}

function updateDistance(position) {
                
    const currentLat = position.coords.latitude;
    const currentLot = position.coords.longitude;

    if (lastLatitude !== null) {

        const jarak = hitungJarak(
            lastLatitude,
            lastLongitude,
            currentLat,
            currentLot
        );

        if (
            position.coords.accuracy <= 20 &&
            jarak > 0.01
        ) {

            totalJarak += jarak;

        }

        document.getElementById("jarakDitempuh").textContent =
            totalJarak.toFixed(2);

    }

    lastLatitude = currentLat;
    lastLongitude = currentLot;

}

function mulaiGps() {

    if (gpsId) {
        navigator.geolocation.clearWatch(gpsId);
        
    }

    gpsId = navigator.geolocation.watchPosition(

        function(position) {

            document.getElementById("statusGps").textContent = 
                "🟢 AKTIF";

            updateSpeed(position.coords.speed);

            updateGpsInfo(position);

            updateDistance(position)

        },

        function(error) {
            
            document.getElementById("statusGps").textContent = 
                "Gagal" + error.message;

        }

    );

}

function hitungJarak(lat1, lon1, lat2, lon2) {

    const R = 6371;

    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;

}

const restartBtn = document.getElementById("restartBtn");

restartBtn.addEventListener("click", function() {

    resetTracking();

    document.getElementById("summaryPage").style.display =
        "none";

    document.getElementById("formPage").style.display =
        "block";

    document.getElementById("stopBtn").style.display =
        "block";

    document.getElementById("lanjutBtn").style.display =
        "none";

    document.getElementById("selesaiBtn").style.display =
        "none";

});

function resetTracking() {

    detik = 0;
    totalJarak = 0;

    lastLatitude = null;
    lastLongitude = null;

    document.getElementById("timer").textContent =
        "00:00:00";

    document.getElementById("kecepatan").textContent =
        "0";

    document.getElementById("jarakDitempuh").textContent =
        "0.00";

    document.getElementById("statusGps").textContent =
        "🔴 ERROR";

}