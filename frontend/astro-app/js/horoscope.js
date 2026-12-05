
/* =========================================
   ASTROLOGY APPLICATION - HOROSCOPE.JS
   Rasi + Navamsa + Vimshottari Dasha
========================================= */

const API_BASE_URL = "https://astro-app-lc5x.onrender.com";


/* =========================================
   SIGN POSITIONS - SOUTH INDIAN CHART
========================================= */

const SIGN_POSITIONS = {
    "Meena":     [1, 1],
    "Mesha":     [1, 2],
    "Rishabha":  [1, 3],
    "Mithuna":   [1, 4],

    "Kumbha":    [2, 1],
    "Kataka":    [2, 4],

    "Makara":    [3, 1],
    "Simha":     [3, 4],

    "Dhanus":    [4, 1],
    "Vrischika": [4, 2],
    "Tula":      [4, 3],
    "Kanya":     [4, 4]
};


/* =========================================
   PLANET ABBREVIATIONS
========================================= */

const PLANET_NAMES = {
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


/* =========================================
   HTML ESCAPE
========================================= */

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


/* =========================================
   DATE FORMATTER
========================================= */

function formatAstroDate(value, timezone = "Asia/Kolkata") {

    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: timezone
    }).format(date);

}


/* =========================================
   SOUTH INDIAN CHART RENDERER
   Used by D1 and D9
========================================= */

function renderSouthIndianChart(chartData, targetId, title, planetDetails = []) {

    const container = document.getElementById(targetId);

    if (!container || !chartData || !Array.isArray(chartData.houses)) {
        return;
    }

    const planetMap = {};

    planetDetails.forEach(function(planet) {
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

        let occupantsHTML = "";

        (house.occupants || []).forEach(function(name) {

            const abbreviation = PLANET_NAMES[name] || name;

            const planet = planetMap[name];

            let degreeHTML = "";

            // Planet degree is shown only for the Rasi chart.
            if (title.includes("Rasi") && planet) {

                const degree = Number(planet.degree_in_sign).toFixed(2);

                const retrograde = planet.retrograde ? " ℞" : "";

                degreeHTML = `
                    <small>${degree}°${retrograde}</small>
                `;
            }

            occupantsHTML += `
                <span class="planet-item">
                    ${escapeHtml(abbreviation)}
                    ${degreeHTML}
                </span>
            `;

        });

        html += `
            <div
                class="chart-cell ${isLagna ? "lagna-cell" : ""}"
                style="
                    grid-row:${position[0]};
                    grid-column:${position[1]};
                "
            >

                <div class="sign-name">
                    ${escapeHtml(house.sign)}
                </div>

                <div class="house-number">
                    House ${escapeHtml(house.house)}
                </div>

                <div class="planet-list">
                    ${occupantsHTML || '<span class="empty-sign">—</span>'}
                </div>

            </div>
        `;

    });

    html += `
            <div class="chart-center">

                <strong>${escapeHtml(title)}</strong>

                <span>
                    Lagna: ${escapeHtml(chartData.ascendant_sign)}
                </span>

                <small>Sidereal - Lahiri</small>

            </div>

        </div>
    `;

    container.innerHTML = html;

}


/* =========================================
   RASI CHART - D1
========================================= */

function renderRasiChart(data) {

    renderSouthIndianChart(
        data.rasi_chart,
        "rasiChart",
        "Rasi Chart (D1)",
        data.planets
    );

}


/* =========================================
   NAVAMSA CHART - D9
========================================= */

function renderNavamsaChart(data) {

    renderSouthIndianChart(
        data.navamsa_chart,
        "navamsaChart",
        "Navamsa Chart (D9)"
    );

}


/* =========================================
   VIMSHOTTARI DASHA
========================================= */

function renderDasha(data) {

    const container = document.getElementById("dashaDetails");

    if (!container || !data.vimshottari_dasha) {
        return;
    }

    const dasha = data.vimshottari_dasha;

    const timezone = data.birth_details?.timezone || "Asia/Kolkata";

    const mahadashas = dasha.mahadashas || [];

    const now = Date.now();

    let currentMaha = null;
    let currentAntar = null;

    /* Find currently running Mahadasha and Antardasha */

    mahadashas.forEach(function(maha) {

        const start = new Date(maha.start).getTime();

        const end = new Date(maha.end).getTime();

        if (now >= start && now < end) {

            currentMaha = maha;

            (maha.antardashas || []).forEach(function(antar) {

                const antarStart = new Date(antar.start).getTime();

                const antarEnd = new Date(antar.end).getTime();

                if (now >= antarStart && now < antarEnd) {
                    currentAntar = antar;
                }

            });

        }

    });


    /* Summary */

    let html = `

        <h3>Vimshottari Dasha</h3>

        <div class="dasha-summary">

            <p>
                <strong>Nakshatra Number:</strong>
                ${escapeHtml(dasha.nakshatra_number ?? dasha.starting_nakshatra_index ?? "-")}
            </p>

            <p>
                <strong>Nakshatra Lord:</strong>
                ${escapeHtml(dasha.nakshatra_lord ?? dasha.starting_nakshatra_lord ?? "-")}
            </p>

            <p>
                <strong>Balance at Birth:</strong>
                ${Number(dasha.balance_at_birth_years || 0).toFixed(3)}
                years
            </p>

        </div>
    `;


    /* Current Dasha */

    if (currentMaha) {

        html += `

            <div class="current-dasha">

                <h4>Currently Running Period</h4>

                <p>
                    <strong>Mahadasha:</strong>
                    ${escapeHtml(currentMaha.lord)}
                </p>

                <p>
                    <strong>Antardasha:</strong>
                    ${escapeHtml(currentAntar?.lord || "Not identified")}
                </p>

            </div>

        `;

    } else {

        html += `
            <p class="dasha-note">
                Current date is outside the generated Mahadasha timeline.
            </p>
        `;

    }


    /* Mahadasha and Antardasha */

    html += `<div class="mahadasha-list">`;

    mahadashas.forEach(function(maha) {

        const isCurrent = currentMaha === maha;

        html += `

            <details class="mahadasha-item" ${isCurrent ? "open" : ""}>

                <summary class="${isCurrent ? "active-mahadasha" : ""}">

                    <strong>
                        ${escapeHtml(maha.lord)} Mahadasha
                    </strong>

                    <span>
                        ${formatAstroDate(maha.start, timezone)}
                        -
                        ${formatAstroDate(maha.end, timezone)}
                    </span>

                </summary>

                <div class="antardasha-list">

                    <table>

                        <thead>
                            <tr>
                                <th>Antardasha</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                            </tr>
                        </thead>

                        <tbody>
        `;

        (maha.antardashas || []).forEach(function(antar) {

            const isCurrentAntar = currentAntar === antar;

            html += `

                <tr class="${isCurrentAntar ? "active-antardasha" : ""}">

                    <td>
                        ${escapeHtml(maha.lord)}/${escapeHtml(antar.lord)}
                    </td>

                    <td>
                        ${formatAstroDate(antar.start, timezone)}
                    </td>

                    <td>
                        ${formatAstroDate(antar.end, timezone)}
                    </td>

                </tr>

            `;

        });

        html += `

                        </tbody>

                    </table>

                </div>

            </details>

        `;

    });

    html += `</div>`;

    container.innerHTML = html;

}


/* =========================================
   MAIN API FORM SUBMISSION
========================================= */

document.addEventListener("DOMContentLoaded", function() {

    const form = document.getElementById("astroForm");

    if (!form) {
        console.error("astroForm element not found");
        return;
    }

    form.addEventListener("submit", async function(event) {

        event.preventDefault();

        const loading = document.getElementById("loading");

        const output = document.getElementById("output");

        const rasiContainer = document.getElementById("rasiChart");

        const navamsaContainer = document.getElementById("navamsaChart");

        const dashaContainer = document.getElementById("dashaDetails");

        loading.textContent = "Calculating horoscope...";

        if (output) output.textContent = "";

        if (rasiContainer) rasiContainer.innerHTML = "";

        if (navamsaContainer) navamsaContainer.innerHTML = "";

        if (dashaContainer) dashaContainer.innerHTML = "";


        /* Birth details */

        const payload = {

            birth_date: document.getElementById("birth_date").value,

            birth_time: document.getElementById("birth_time").value,

            timezone: document.getElementById("timezone").value,

            latitude: Number(document.getElementById("latitude").value),

            longitude: Number(document.getElementById("longitude").value)

        };


        try {

            /* Call Python FastAPI */

            const response = await fetch(
                `${API_BASE_URL}/api/v1/chart`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(payload)
                }
            );


            const result = await response.json();


            if (!response.ok) {

                throw new Error(
                    result.detail || "Horoscope calculation failed"
                );

            }


            if (!result.success || !result.data) {

                throw new Error("Invalid API response");

            }


            const data = result.data;


            /* Validate required sections */

            if (
                !data.rasi_chart ||
                !data.navamsa_chart ||
                !data.vimshottari_dasha
            ) {

                throw new Error(
                    "Rasi, Navamsa or Dasha data is missing from API response"
                );

            }


            /* Render all three sections */

            renderRasiChart(data);

            renderNavamsaChart(data);

            renderDasha(data);


            /* Display JSON for debugging */

            if (output) {

                output.textContent = JSON.stringify(
                    data,
                    null,
                    2
                );

            }


            console.log("Horoscope API response:", data);


        } catch(error) {

            console.error("Horoscope error:", error);

            if (output) {
                output.textContent = "Error: " + error.message;
            }

            loading.textContent = "Unable to calculate horoscope.";

            return;

        }


        loading.textContent = "Horoscope calculated successfully.";

    });

});
