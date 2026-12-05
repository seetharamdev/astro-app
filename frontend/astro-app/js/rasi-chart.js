
const SIGN_POSITIONS = {
    "Meena":      [1, 1],
    "Mesha":      [1, 2],
    "Rishabha":   [1, 3],
    "Mithuna":    [1, 4],
    "Kumbha":     [2, 1],
    "Kataka":     [2, 4],
    "Makara":     [3, 1],
    "Simha":      [3, 4],
    "Dhanus":     [4, 1],
    "Vrischika":  [4, 2],
    "Tula":       [4, 3],
    "Kanya":      [4, 4]
};

const PLANET_SHORT_NAMES = {
    "Sun": "Su",
    "Moon": "Mo",
    "Mars": "Ma",
    "Mercury": "Me",
    "Jupiter": "Ju",
    "Venus": "Ve",
    "Saturn": "Sa",
    "Rahu": "Ra",
    "Ketu": "Ke",
    "Lagna": "As"
};

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

function renderSouthIndianChart(chartData, planets, targetId, title) {

    const container = document.getElementById(targetId);

    if (!container || !chartData || !Array.isArray(chartData.houses)) {
        return;
    }

    const planetMap = {};

    (planets || []).forEach(function(planet) {
        planetMap[planet.planet] = planet;
    });

    let html = `
        <h3>${escapeHtml(title)}</h3>
        <div class="chart-grid">
    `;

    chartData.houses.forEach(function(house) {

        const position = SIGN_POSITIONS[house.sign];

        if (!position) return;

        const isLagna = house.sign === chartData.ascendant_sign;

        const occupants = (house.occupants || []).map(function(name) {

            const shortName = PLANET_SHORT_NAMES[name] || name;

            const details = planetMap[name];

            let extra = "";

            if (details) {
                const degree = Number(details.degree_in_sign).toFixed(2);
                const retrograde = details.retrograde ? " ℞" : "";
                extra = `<small>${degree}°${retrograde}</small>`;
            }

            return `
                <span class="planet-item">
                    ${escapeHtml(shortName)}
                    ${extra}
                </span>
            `;
        }).join("");

        html += `
            <div class="chart-cell ${isLagna ? "lagna-cell" : ""}"
                 style="grid-row:${position[0]};grid-column:${position[1]}">

                <div class="sign-name">
                    ${escapeHtml(house.sign)}
                </div>

                <div class="house-number">
                    House ${house.house}
                </div>

                <div class="planet-list">
                    ${occupants || '<span class="empty-sign">—</span>'}
                </div>
            </div>
        `;
    });

    html += `
        <div class="chart-center">
            <strong>${escapeHtml(title)}</strong>
            <span>Lagna: ${escapeHtml(chartData.ascendant_sign)}</span>
            <small>Sidereal · Lahiri</small>
        </div>
        </div>
    `;

    container.innerHTML = html;
}

function renderRasiChart(data) {
    renderSouthIndianChart(
        data.rasi_chart,
        data.planets,
        "rasiChart",
        "Rasi Chart (D1)"
    );
}
