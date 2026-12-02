
const API_BASE_URL = "https://astro-app-lc5x.onrender.com";//"http://127.0.0.1:8000";

const form = document.getElementById("astroForm");

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const loading = document.getElementById("loading");
    const output = document.getElementById("output");

    loading.textContent = "Calculating horoscope...";
    output.textContent = "";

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

        output.textContent = JSON.stringify(
            result.data,
            null,
            2
        );

    } catch(error) {

        output.textContent = "Error: " + error.message;

    } finally {

        loading.textContent = "";

    }

});
