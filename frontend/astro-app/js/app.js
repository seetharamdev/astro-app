
const API_BASE_URL = "https://astro-app-lc5x.onrender.com";

const form = document.getElementById("astroForm");

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const loading = document.getElementById("loading");
    const output = document.getElementById("output");

    loading.textContent = "Calculating horoscope...";

    output.textContent = "";

    document.getElementById("rasiChart").innerHTML = "";
    document.getElementById("navamsaChart").innerHTML = "";
    document.getElementById("dashaDetails").innerHTML = "";

    const payload = {
        birth_date: document.getElementById("birth_date").value,
        birth_time: document.getElementById("birth_time").value,
        timezone: document.getElementById("timezone").value,
        latitude: Number(document.getElementById("latitude").value),
        longitude: Number(document.getElementById("longitude").value)
    };

    try {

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
                result.detail || "Calculation failed"
            );
        }

        const data = result.data;

        if (!data.rasi_chart ||
            !data.navamsa_chart ||
            !data.vimshottari_dasha) {

            throw new Error(
                "API response is missing chart or dasha data."
            );
        }

        // Render Rasi D1
        renderRasiChart(data);

        // Render Navamsa D9
        renderNavamsaChart(data);

        // Render Vimshottari Dasha
        renderDasha(data);

        // Keep JSON available for debugging
        output.textContent = JSON.stringify(
            data,
            null,
            2
        );

    } catch(error) {

        output.textContent = "Error: " + error.message;

    } finally {

        loading.textContent = "";

    }

});
