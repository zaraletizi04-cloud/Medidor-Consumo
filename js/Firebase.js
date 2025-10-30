// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDHE4hCJP3KnjyEMXFidL-f62BGo8nWXzk",
  authDomain: "pia-medidor-consumo-d451f.firebaseapp.com",
  databaseURL: "https://pia-medidor-consumo-d451f-default-rtdb.firebaseio.com",
  projectId: "pia-medidor-consumo-d451f",
  storageBucket: "pia-medidor-consumo-d451f.appspot.com",
  messagingSenderId: "401526425459",
  appId: "1:401526425459:web:b0e0806fa48e6c02012706"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// Funciones auxiliares
const $ = (id) => document.getElementById(id);
const fmt2 = (x) => isFinite(x) ? Number(x).toFixed(4) : "—";
const fmt3 = (x) => isFinite(x) ? Number(x).toFixed(4) : "—";
const toDateTime = (ms) => {
  if (!ms) return "—";
  const d = new Date(ms);
  return d.toLocaleString("es-MX", { hour12: false });
};

// Escuchar datos en tiempo real
db.ref("/consumo").on("value", (snap) => {
  if (!snap.exists()) {
    $("Pnow").textContent     = "—";
    $("Irms").textContent     = "—";
    $("kwhToday").textContent = "—";
    $("kwhBim").textContent   = "—";
    $("costoBim").textContent = "—";
    $("ts").textContent       = "—";
    return;
  }

  const v = snap.val();
  $("Pnow").textContent     = fmt2(v.potencia);
  $("Irms").textContent     = fmt2(v.corriente);
  $("kwhToday").textContent = fmt3(v.kWh_dia);
  $("kwhBim").textContent   = fmt3(v.kWh_bimestre);
  $("costoBim").textContent = fmt2(v.costo_bimestre);
  $("ts").textContent       = toDateTime(v.timestamp);
});

// Cargar datos históricos y graficar
db.ref("/consumo_historico").once("value", snap => {
  if (!snap.exists()) {
    console.warn("No hay datos históricos");
    return;
  }

  const data = snap.val();
  const fechas = Object.keys(data);
  const kWhs = fechas.map(f => data[f].kWh);
  const costos = fechas.map(f => data[f].costo);

  new Chart(document.getElementById("graficaKwh"), {
    type: "line",
    data: {
      labels: fechas,
      datasets: [
        {
          label: "kWh por día",
          data: kWhs,
          borderColor: "rgba(0, 224, 255, 0.8)",
          backgroundColor: "rgba(0, 224, 255, 0.2)",
          fill: true,
          tension: 0.3
        },
        {
          label: "Costo diario (MXN)",
          data: costos,
          borderColor: "rgba(196, 165, 255, 0.8)",
          backgroundColor: "rgba(196, 165, 255, 0.2)",
          fill: true,
          tension: 0.3
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { color: "#ECE7FF" } }
      },
      scales: {
        x: { ticks: { color: "#ECE7FF" } },
        y: { ticks: { color: "#ECE7FF" } }
      }
    }
  });
});