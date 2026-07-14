// =====================================================
// Gauges
// Animated SVG Gauges
// =====================================================

const Gauges = (() => {

    const SVG_NS = "http://www.w3.org/2000/svg";

    const START = -120;

    const END = 120;

    // ==========================================

    function polar(cx, cy, r, angle) {

        const rad = (angle - 90) * Math.PI / 180;

        return {

            x: cx + r * Math.cos(rad),

            y: cy + r * Math.sin(rad)

        };

    }

    function arc(cx, cy, r, start, end) {

        const s = polar(cx, cy, r, end);

        const e = polar(cx, cy, r, start);

        const large = end - start <= 180 ? 0 : 1;

        return `M ${s.x} ${s.y}
                A ${r} ${r} 0 ${large} 0
                ${e.x} ${e.y}`;

    }

    // ==========================================

    class Gauge {

        constructor(id, options) {

            this.max = options.max;

            this.unit = options.unit;

            this.color = options.color;

            this.decimals = options.decimals || 0;

            this.container = document.getElementById(id);

            this.build();

        }

        build() {

            this.container.innerHTML = "";

            const cx = 110;

            const cy = 110;

            const r = 88;

            this.cx = cx;

            this.cy = cy;

            this.r = r;

            const svg = document.createElementNS(SVG_NS, "svg");

            svg.setAttribute("viewBox", "0 0 220 150");

            svg.classList.add("gauge-svg");

            const track = document.createElementNS(SVG_NS, "path");

            track.setAttribute(

                "d",

                arc(cx, cy, r, START, END)

            );

            track.setAttribute(

                "class",

                "gauge-track"

            );

            this.progress = document.createElementNS(

                SVG_NS,

                "path"

            );

            this.progress.setAttribute(

                "d",

                arc(cx, cy, r, START, START)

            );

            this.progress.setAttribute(

                "class",

                "gauge-progress"

            );

            this.progress.style.stroke = this.color;

            svg.appendChild(track);

            svg.appendChild(this.progress);

            this.container.appendChild(svg);

            const readout = document.createElement("div");

            readout.className = "gauge-readout";

            readout.innerHTML = `

<span class="gauge-value">0</span>

<span class="gauge-unit">${this.unit}</span>

`;

            this.container.appendChild(readout);

            this.value = readout.querySelector(

                ".gauge-value"

            );

        }

        set(v) {

            const value =

                Math.max(

                    0,

                    Math.min(

                        this.max,

                        Number(v) || 0

                    )

                );

            const ratio =

                value / this.max;

            const angle =

                START +

                ratio *

                (END - START);

            this.progress.setAttribute(

                "d",

                arc(

                    this.cx,

                    this.cy,

                    this.r,

                    START,

                    angle

                )

            );

            Utils.animateValue(

                this.value,

                value,

                this.decimals

            );

        }

    }

    // ==========================================

let speedGauge;
let rpmGauge;
let fuelGauge;
let engineTempGauge;

    // ==========================================
function init() {

    speedGauge = new Gauge("speedGauge", {
        max: 180,
        unit: "km/h",
        color: "#2fd0ff"
    });

    rpmGauge = new Gauge("rpmGauge", {
        max: 8000,
        unit: "RPM",
        color: "#ffb020"
    });

    fuelGauge = new Gauge("fuelGauge", {
        max: 100,
        unit: "%",
        color: "#23e0a4"
    });

    engineTempGauge = new Gauge("engineTempGauge", {
        max: 120,
        unit: "°C",
        color: "#ff4757"
    });

}

    // ==========================================

    function render() {

    const v = Store.getSelected();

    if (!v) return;

    speedGauge.set(v.speed || 0);

    rpmGauge.set(v.rpm || 0);

    fuelGauge.set(v.fuelLevel || 0);

    engineTempGauge.set(v.engineTemperature || 0);

}

    // ==========================================

    return {

        init,

        render

    };

})();