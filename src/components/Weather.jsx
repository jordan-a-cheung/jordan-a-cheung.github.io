import { useState } from 'react';

// styles
import '../App.css';

// const url = 'https://api.weather.gov/points/47.6555,-122.303200'
// i think i need to use openweather because this api doesn't provide current conditions
// campus coordinates!
const url = "https://api.open-meteo.com/v1/forecast?latitude=47.6555&longitude=-122.3032&current=temperature_2m,precipitation&timezone=America%2FLos_Angeles&forecast_days=1&wind_speed_unit=mph&temperature_unit=fahrenheit&precipitation_unit=inch";

function Weather() {
    const [temp, setTemp] = useState('');
    const [precip, setPrecip] = useState('');
    async function handleFetch() {
        try {
            const response = await fetch(url); // fetch from API
            // console.log(response);
            if (!response.ok) {
                throw new Error(`Response status: ${response.status}`);
            }

            const result = await response.json();

            // console.log("temp? (deg F)", result["current"]["temperature_2m"]); // log parsed result to console
            setTemp(result["current"]["temperature_2m"]);
            // console.log("precip? (in)", result["current"]["precipitation"]);
            
            if (result["current"]["precipitation"] > 0) {
                setPrecip("raining");
            } else {
                setPrecip("not raining");
            }
        
        // "Check the HTTP status of a response and handle errors such as a 404."
        } catch (error) {
            console.error(error.message);
        }
    }
    handleFetch();
    return (
        <footer>
            I am in Seattle, where it is currently {temp}&deg;F and {precip}.
            <br />
            Weather courtesy of <a href="https://open-meteo.com/en/docs">Open-Meteo API</a>.
        </footer>
    )
}

export default Weather