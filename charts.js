// =====================================================
// Charts
// Realtime history for the selected vehicle
// =====================================================

const Charts = (() => {
let speedChart;
let rpmChart;
let fuelChart;
let engineTempChart;

    Chart.defaults.color = "#8ba0bd";
    Chart.defaults.font.family = "'JetBrains Mono', monospace";
    Chart.defaults.font.size = 11;

    // ==========================================

    function baseOptions(max = null) {

        return {

            responsive: true,

            maintainAspectRatio: false,

            animation: false,

            interaction: {

                mode: "index",

                intersect: false

            },

            plugins: {

                legend: {

                    display: false

                },

                tooltip: {

                    backgroundColor: "#0e1520",

                    borderColor: "#223047",

                    borderWidth: 1,

                    titleColor: "#ffffff",

                    bodyColor: "#2fd0ff",

                    displayColors: false

                }

            },

            scales: {

                x: {

                    grid: {

                        color: "rgba(34,48,71,.5)"

                    },

                    ticks: {

                        maxRotation: 0,

                        autoSkip: true,

                        maxTicksLimit: 6

                    }

                },

                y: {

                    beginAtZero: true,

                    max,

                    grid: {

                        color: "rgba(34,48,71,.5)"

                    }

                }

            }

        };

    }

    // ==========================================

    function makeGradient(ctx, color) {

        const g = ctx.createLinearGradient(

            0,

            0,

            0,

            220

        );

        g.addColorStop(0, color + "55");

        g.addColorStop(1, color + "00");

        return g;

    }

    // ==========================================

    function createChart(

        canvasId,

        label,

        color,

        max

    ) {

        const ctx =

            document

                .getElementById(canvasId)

                .getContext("2d");

        return new Chart(ctx, {

            type: "line",

            data: {

                labels: [],

                datasets: [{

                    label,

                    data: [],

                    borderColor: color,

                    backgroundColor:

                        makeGradient(ctx, color),

                    fill: true,

                    borderWidth: 2,

                    pointRadius: 0,

                    pointHoverRadius: 4,

                    pointHoverBackgroundColor: color,

                    tension: .35

                }]

            },

            options: baseOptions(max)

        });

    }

    // ==========================================

  function init() {
speedChart = createChart(
    "speedChart",
    "Speed",
    "#2fd0ff",
    180
);

rpmChart = createChart(
    "rpmChart",
    "RPM",
    "#ffb020",
    8000
);

fuelChart = createChart(
    "fuelChart",
    "Fuel",
    "#23e0a4",
    100
);

engineTempChart = createChart(
    "engineTempChart",
    "Engine Temp",
    "#ff4757",
    120
);

}

    // ==========================================

    function updateChart(

        chart,

        labels,

        values

    ) {

        chart.data.labels = labels;

        chart.data.datasets[0].data = values;

        chart.update("none");

    }

    // ==========================================
function render() {

    const h = Store.getSelectedHistory();

    if (!h) return;

    const charts = [

        [speedChart, h.speed],

        [rpmChart, h.rpm],

  [fuelChart, h.fuel],
[engineTempChart, h.engineTemp]

    ];

    charts.forEach(([chart, values]) => {

        if (!chart) return;

        chart.data.labels = h.labels;

        chart.data.datasets[0].data = values;

        chart.update("none");

    });

}   

    // ==========================================

    return {

        init,

        render

    };

})();