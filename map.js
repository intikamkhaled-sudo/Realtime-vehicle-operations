// =====================================================
// Map — single persistent marker for the SELECTED vehicle
// only. Other vehicles are not plotted (per spec).
// =====================================================

const FleetMap = (() => {

    let map;
    let marker = null;   // the one marker for the currently selected vehicle
    let markerId = null; // vehicleID the current marker belongs to

    const COLORS = {
        online: "#23e0a4",
        warning: "#ffb020",
        critical: "#ff4757",
        offline: "#56698a"
    };

    function icon(status) {
        const color = COLORS[status] || COLORS.offline;
        const size = 22;
        return L.divIcon({
            className: "vehicle-marker",
            html: `<span class="marker-dot marker-selected" style="--dot-color:${color}; width:${size}px; height:${size}px;"></span>`,
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2]
        });
    }

    function init() {
        map = L.map("map", { zoomControl: true, attributionControl: false })
            .setView(CONFIG.DEFAULT_CENTER, 13);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "© OpenStreetMap",
            maxZoom: 19
        }).addTo(map);

        L.control.attribution({ position: "bottomright" }).addAttribution("© OpenStreetMap").addTo(map);
    }

    function popupHtml(v) {
        const status = Utils.statusOf(v);
        return `
            <div class="map-popup">
                <strong>${v.vehicleID}</strong>
                <div class="map-popup-status status-${status}">${status.toUpperCase()}</div>
                <div>Speed: ${Utils.fmt(v.speed)} km/h</div>
                <div>Fuel: ${Utils.fmt(v.fuelLevel)}%</div>
            </div>`;
    }

    // Renders (or removes) the marker for whichever vehicle is currently
    // selected. Called on every render pass so position/status stay live.
    function render() {
        const v = Store.getSelected();

        if (!v) {
            if (marker) { map.removeLayer(marker); marker = null; markerId = null; }
            return;
        }

        const [lat, lng] = Utils.resolvePosition(v);
        const status = Utils.statusOf(v);

        if (marker && markerId === v.vehicleID) {
            marker.setLatLng([lat, lng]);
            marker.setIcon(icon(status));
            marker.setPopupContent(popupHtml(v));
        } else {
            if (marker) map.removeLayer(marker);
            marker = L.marker([lat, lng], { icon: icon(status) })
                .addTo(map)
                .bindPopup(popupHtml(v));
            markerId = v.vehicleID;
        }
    }

    // Selection styling is baked into render() now that there's only ever
    // one marker, but this is kept as a no-op-safe alias so main.js's
    // existing call sites don't need to change.
    function refreshSelectionStyles() {
        render();
    }

    function followSelected() {
        const v = Store.getSelected();
        if (!v || !map) return;
        const [lat, lng] = Utils.resolvePosition(v);
        map.flyTo([lat, lng], Math.max(map.getZoom(), 13), { animate: true, duration: 0.8 });
        if (marker) marker.openPopup();
    }

    return { init, render, refreshSelectionStyles, followSelected };
})();
