
function renderDasha(data) {

    const container = document.getElementById("dashaDetails");

    if (!container || !data.vimshottari_dasha) {
        return;
    }

    const dasha = data.vimshottari_dasha;

    const timezone = data.birth_details?.timezone || "Asia/Kolkata";

    function formatDate(value) {

        return new Intl.DateTimeFormat("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            timeZone: timezone
        }).format(new Date(value));
    }

    const now = Date.now();

    let currentMaha = null;
    let currentAntar = null;

    (dasha.mahadashas || []).forEach(function(maha) {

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

    let html = `
        <h3>Vimshottari Dasha</h3>

        <div class="dasha-summary">
            <p>
                <strong>Birth Nakshatra number:</strong>
                ${escapeHtml(dasha.nakshatra_number)}
            </p>

            <p>
                <strong>Birth Nakshatra Lord:</strong>
                ${escapeHtml(dasha.nakshatra_lord)}
            </p>

            <p>
                <strong>Balance at Birth:</strong>
                ${Number(dasha.balance_at_birth_years).toFixed(3)} years
            </p>
        </div>
    `;

    if (currentMaha) {

        html += `
            <div class="current-dasha">
                <strong>Current Mahadasha:</strong>
                ${escapeHtml(currentMaha.lord)}
                <br>
                <strong>Current Antardasha:</strong>
                ${escapeHtml(currentAntar?.lord || "Not identified")}
            </div>
        `;

    } else {

        html += `
            <p class="dasha-note">
                Current date is outside the generated Mahadasha timeline.
            </p>
        `;
    }

    html += `<div class="mahadasha-list">`;

    (dasha.mahadashas || []).forEach(function(maha) {

        const isCurrent = currentMaha === maha;

        html += `
            <details class="mahadasha-item" ${isCurrent ? "open" : ""}>

                <summary class="${isCurrent ? "active-mahadasha" : ""}">
                    <strong>${escapeHtml(maha.lord)} Mahadasha</strong>

                    <span>
                        ${formatDate(maha.start)}
                        –
                        ${formatDate(maha.end)}
                    </span>
                </summary>

                <div class="antardasha-list">

                    <table>
                        <thead>
                            <tr>
                                <th>Antardasha</th>
                                <th>Start</th>
                                <th>End</th>
                            </tr>
                        </thead>

                        <tbody>
        `;

        (maha.antardashas || []).forEach(function(antar) {

            const isCurrentAntar = currentAntar === antar;

            html += `
                <tr class="${isCurrentAntar ? "active-antardasha" : ""}">
                    <td>${escapeHtml(maha.lord)}/${escapeHtml(antar.lord)}</td>
                    <td>${formatDate(antar.start)}</td>
                    <td>${formatDate(antar.end)}</td>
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
