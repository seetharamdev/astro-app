
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Vedic Astrology</title>

    <link rel="stylesheet" href="css/style.css">
</head>

<body>

<div class="container">

    <h1>Vedic Astrology Calculator</h1>

    <p>Enter your birth details to generate your horoscope.</p>

    <form id="astroForm">

        <label>Date of Birth</label>
        <input type="date" id="birth_date" required>

        <label>Time of Birth</label>
        <input type="time" id="birth_time" required>

        <label>Timezone</label>
        <input type="text"
               id="timezone"
               value="Asia/Kolkata"
               required>

        <label>Latitude</label>
        <input type="number"
               id="latitude"
               step="any"
               value="9.9252"
               required>

        <label>Longitude</label>
        <input type="number"
               id="longitude"
               step="any"
               value="78.1198"
               required>

        <button type="submit">
            Generate Horoscope
        </button>

    </form>

    <div id="loading"></div>

    <div id="result">
        <h2>Horoscope Results</h2>
        <pre id="output"></pre>
    </div>

<section id="chartResults">

    <h2>Birth Horoscope</h2>

    <section class="horoscope-section">
        <div id="rasiChart"></div>
    </section>

    <section class="horoscope-section">
        <div id="navamsaChart"></div>
    </section>

    <section class="horoscope-section">
        <div id="dashaDetails"></div>
    </section>

    <details class="json-debug">
        <summary>View API JSON (Debug)</summary>
        <pre id="output"></pre>
    </details>

</section>
</div>
<script src="js/rasi-chart.js"></script>
<script src="js/navamsa-chart.js"></script>
<script src="js/dasha.js"></script>
<script src="js/app.js"></script>

</body>
</html>