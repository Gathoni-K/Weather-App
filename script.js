/*user journey:
Open app, enter city in our input field, fetch the data from our API and display the data
1.Enter city:
-fetch our input field value and store it in a variable
-on submitting the city, need to fetch our button and add an event listener
-Clicking button, submit our city and fetch data.

2.Fetch data from our API:
-store our API key.
-store our key in the URL we will need to access in order to get information for whatever city.
-


3.Display data:
-await our data to be fetched from our API, so this will be an async function.



-Choose what section depending on whether the city is found, function for this.
-This function is called everytime we click our submit button
-It will store function for displaying all the other sections?

*/


/*
DOM SELECTION
-input fields, button, other fields we will need
 */
const input = document.querySelector(".input-city");
//selects our input field and stores it in that variable
const searchBtn = document.querySelector(".search-btn");
//selects our search button
const apiKey = "ee582b7b43e1fe21a4a93a82b34317cf";
//store our API key in this variable

//****select the sections of our app
const notFoundSection = document.querySelector(".error");
//stores our error section in this variable.
const weatherInfoSection = document.querySelector(".weather-info-container");
const searchCitySection = document.querySelector(".search-city");


const cityTxt = document.querySelector(".city-name");
//selects our city name from our HTML
const tempTxt = document.querySelector(".temp-txt");
//selects out temp data
const humidityTxt = document.querySelector(".humidity-txt");
//selects our humidity text
const windSpeedTxt = document.querySelector(".wind-speed-txt");
//selects our wind speed text
const currentDate = document.querySelector(".current-date");
const conditionTxt = document.querySelector(".condition-txt");
const weatherSummaryImg = document.querySelector(".weather-summary-img");
const forecastItemsContainer = document.querySelector(".forecast-conditions-summary");


//Adding an event listener to our search button
searchBtn.addEventListener("click", ()=> {
    const cityName = input.value.trim();
//stores whatever value is in our input field in this variable.

    if (cityName != "") {
        //checks if our input is not empty, if not, the following block of code runs
        console.log("Searching for:", cityName);
        updateWeatherInfo(cityName);
        //calls the function that shows our weather information and pass our city name as an argument
        input.value = "";
        //clears our input
        input.blur();
        //removes focus from our input field
    }
});

//This block of code runs whenever the user presses keys in the input field
input.addEventListener("keydown", (event)=>{
     const cityName = input.value.trim();
    if (event.key == "Enter" && cityName != "") {
        //checks if the key pressed is enter and if our city is not empty, then the following block of code runs
        updateWeatherInfo(cityName);
        input.value = "";
        //clears our input
        console.log(cityName);
        input.blur();
    }
});

async function getFetchData(endPoint, city){
//the two paramters help us with fetching data for both the weather and the forecast

    const apiUrl = `https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${apiKey}&units=metric`;

    try{
        const response = await fetch(apiUrl);
        //tells our function to wait for the data to be fetched from the url which is then stored in that variable.
        return response.json();
        //tells our function to return this information in json format
        console.log(response);
        
    } catch(error) {
        console.error("Error fetching data:", error);
        //logs our error to the console.
        return null;
    }
}

//this function is what we will use to fetch our data from the API.

//function defined to get our current date
function getCurrentDate() {
    const today = new Date();
    return today.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "2-digit",
        month: "short"
    });
}
//formarts our date nicely for it to look something like "Mon 04 Aug"

//Function to match our weather icons to the weather, fetch the id codes from 'openWatherMap'
function getWeatherImage(id) {
    if (id <= 232) return "thunderstorm.png";
    if (id <= 321) return "lighshowersandsun.png";
    if (id <= 531) return "rain.png";
    if (id <= 622) return "snow.png";
    if (id <= 781) return "atmosphere.png";
    if (id == 800) return "clear-skies.png";
    else return "cloudy.png";
}


//Our display weather function
//an async function
async function updateWeatherInfo(city){
    const weatherData = await getFetchData("weather", city);

    //check if our city was found
    if(weatherData.cod != 200 || !weatherData){
        showDisplayFuntion(notFoundSection);
        return;
    }
    //this block of code will display 
    console.log("Weather data received", weatherData);

    //Fetch data from our console
    //destructure our data
    const {
        name : country,
        main: {temp, humidity},
        weather: [{id, main}],
        wind: {speed}
    } = weatherData;
/* 
data is printed on our console, the names before the colon is as the data is presented
in the console
 */

    //Update our HTML elements with the data we have fetched
    cityTxt.textContent = country;
    tempTxt.textContent = Math.round(temp) + " °C";
    humidityTxt.textContent = humidity + " %";
    conditionTxt.textContent = main;
    windSpeedTxt.textContent = speed + " m/s";
    currentDate.textContent = getCurrentDate();
    //sets our date to a function defined earlier
    weatherSummaryImg.src = `images/${getWeatherImage(id)}`;

    await updateForecastInfo(city);
//tells our function to await the execution of the updateForecast function so that both
//can be displayed on the screen at the same time
    showDisplayFunction(weatherInfoSection);
//calls our function to display our weatherInfoSection

}

async function updateForecastInfo(city) {
    const forecastData = await getFetchData("forecast", city);

    if (!forecastData) return;

    const timeTaken = "12:00:00";
    //only selects noon forecasts
    const todayDate = new Date().toISOString().split("T")[0];
    //the code above gets the date and time in the format mentioned earlier, it does for 5 consecutive days

    forecastItemsContainer.innerHTML = "";
    //clears existing forecast items

    forecastData.list.forEach(forecastWeather => {
        if (forecastWeather.dt_txt.includes(timeTaken)&&
    !forecastWeather.dt_txt.includes(todayDate)) {
        updateForecastItems(forecastWeather);
    }
    });

    /*
    what our 'if statement' is saying is that if it has noonTime and it is not today, the function is called
        '.dt_txt' - is simply from our API key that prints date as a readable text, it is simply a label, the same way 'name' is a label
        '.list' - is basically still another property, but this one has nested 'attributes'
        */

}

//Create our forecast items
function updateForecastItems(weatherData) {
    const {
        dt_txt: date,
        weather: [{id}],
        main: {temp},
    } = weatherData;

    const dateTaken = new Date(date);
    const dateOption = {
        day: "2-digit",
        month: "short"
    };

    const dateResult = dateTaken.toLocaleDateString("en-US", dateOption);

    const forecastItem = `
     <div class="forecast-item">
            <h5 class="forecast-item-date regular-txt">${dateResult}</h5>
            <img src="images/${getWeatherImage(id)}">
            <h5 class="forecast-item-temp">${Math.round(temp)}°C</h5>
        </div>
    `
forecastItemsContainer.insertAdjacentHTML("beforeend", forecastItem);
//inserts our items at the end of the container

}







//define our display section function
function showDisplayFunction(section){
//hide all section
    [weatherInfoSection, searchCitySection, notFoundSection]
    .forEach(section=> section.style.display = "none");

    section.style.display = "flex";
    //will show the required section
}