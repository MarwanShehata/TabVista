/* eslint max-classes-per-file: "off" */
/* eslint-disable */
/* ------------------------------------------------------------------
   Clock and greeting
   The greeting is the field: at rest it reads "Good Evening" on its own,
   with no border, no box, no placeholder and no button. Clicking it lets
   you type your name straight into the line; Enter commits it, Escape drops
   it. The email line then fades in below and can be skipped for good.
------------------------------------------------------------------- */
const NAME_KEY = 'firstName';
const EMAIL_KEY = 'email';
const EMAIL_SKIPPED_KEY = 'tabvistaEmailSkipped';

const NAME_MAX_LENGTH = 16;
const NAME_PATTERN = /^[\p{L}][\p{L}'’ -]*$/u;
const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function timeGreeting(hours) {
  if (hours >= 5 && hours < 12) {
    return 'Good Morning';
  }
  if (hours >= 12 && hours < 17) {
    return 'Good Afternoon';
  }
  if (hours >= 17 && hours < 20) {
    return 'Good Evening';
  }
  return 'Good Night';
}

class GreetingFlow {
  #mantra = document.querySelector('.mantra');
  #greeting = document.querySelector('#greeting');
  #nameInput = document.querySelector('#firstName');
  #nameMeasure = document.querySelector('.nameMeasure');
  #emailStep = document.querySelector('.emailStep');
  #emailInput = document.querySelector('#email');
  #skipButton = document.querySelector('.skipEmail');
  #savedName = '';
  #emailAsked = false;

  constructor() {
    this.#savedName = (localStorage.getItem(NAME_KEY) || '').trim();
    this.renderGreeting();
    this.#nameInput.value = this.#savedName;
    this.#fitName();
    this.#wireName();
    this.#wireEmail();
    if (this.#savedName) {
      this.#revealEmailStep();
    }
  }

  // The greeting itself follows the clock, with or without a name.
  renderGreeting() {
    this.#greeting.textContent = timeGreeting(new Date().getHours());
  }

  #emailAnswered() {
    return (
      Boolean((localStorage.getItem(EMAIL_KEY) || '').trim()) ||
      localStorage.getItem(EMAIL_SKIPPED_KEY) === '1'
    );
  }

  #revealEmailStep() {
    if (this.#emailAsked || this.#emailAnswered()) {
      return;
    }
    this.#emailAsked = true;
    this.#emailStep.classList.add('is-active');
  }

  #hideEmailStep() {
    this.#emailStep.classList.remove('is-active');
  }

  // Width follows the typed text so the name sits inside the sentence.
  #fitName() {
    const value = this.#nameInput.value;
    this.#nameMeasure.textContent = value;
    const measured = this.#nameMeasure.getBoundingClientRect().width;
    const fontSize = parseFloat(getComputedStyle(this.#nameInput).fontSize);
    this.#nameInput.style.width = `${Math.max(measured, fontSize * 0.35)}px`;
    this.#mantra.classList.toggle('has-name', value.trim().length > 0);
  }

  #wireName() {
    this.#mantra.addEventListener('click', (event) => {
      if (event.target === this.#nameInput) {
        return;
      }
      const { length } = this.#nameInput.value;
      this.#nameInput.focus();
      this.#nameInput.setSelectionRange(length, length);
    });

    this.#nameInput.addEventListener('focus', () => {
      this.#mantra.classList.add('is-editing');
    });

    this.#nameInput.addEventListener('input', () => {
      this.#nameInput.removeAttribute('aria-invalid');
      this.#fitName();
    });

    this.#nameInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.#commitTypedName();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        this.#restoreName();
      }
    });

    this.#nameInput.addEventListener('blur', () => {
      this.#mantra.classList.remove('is-editing');
      const typed = this.#nameInput.value.trim();
      if (!typed || typed === this.#savedName) {
        this.#restoreName();
        return;
      }
      if (!this.#saveName(typed)) {
        this.#restoreName();
      }
    });
  }

  #commitTypedName() {
    const typed = this.#nameInput.value.trim();
    if (!typed) {
      this.#restoreName();
      return;
    }
    if (!this.#saveName(typed)) {
      this.#nameInput.setAttribute('aria-invalid', 'true');
      return;
    }
    this.#nameInput.removeAttribute('aria-invalid');
    if (this.#emailStep.classList.contains('is-active')) {
      // The step has to be visible before it can take focus
      void this.#emailStep.offsetHeight;
      requestAnimationFrame(() => this.#emailInput.focus());
    } else {
      this.#nameInput.blur();
    }
  }

  #saveName(value) {
    if (value.length > NAME_MAX_LENGTH || !NAME_PATTERN.test(value)) {
      return false;
    }
    this.#savedName = value;
    localStorage.setItem(NAME_KEY, value);
    this.#nameInput.value = value;
    this.#fitName();
    this.#revealEmailStep();
    return true;
  }

  #restoreName() {
    this.#nameInput.value = this.#savedName;
    this.#nameInput.removeAttribute('aria-invalid');
    this.#fitName();
    if (this.#nameInput === document.activeElement) {
      this.#nameInput.blur();
    }
  }

  #wireEmail() {
    this.#emailInput.addEventListener('input', () => {
      this.#emailInput.removeAttribute('aria-invalid');
    });

    this.#emailInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.#commitEmail();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        this.#skipEmail();
      }
    });

    this.#emailInput.addEventListener('blur', () => {
      if (!this.#emailStep.classList.contains('is-active')) {
        return;
      }
      const value = this.#emailInput.value.trim();
      if (EMAIL_PATTERN.test(value)) {
        localStorage.setItem(EMAIL_KEY, value);
        this.#hideEmailStep();
      }
    });

    this.#skipButton.addEventListener('click', () => this.#skipEmail());
  }

  #commitEmail() {
    const value = this.#emailInput.value.trim();
    if (!EMAIL_PATTERN.test(value)) {
      this.#emailInput.setAttribute('aria-invalid', 'true');
      return;
    }
    localStorage.setItem(EMAIL_KEY, value);
    this.#emailInput.removeAttribute('aria-invalid');
    this.#hideEmailStep();
    this.#emailInput.blur();
  }

  #skipEmail() {
    localStorage.setItem(EMAIL_SKIPPED_KEY, '1');
    this.#emailInput.value = '';
    this.#emailInput.removeAttribute('aria-invalid');
    this.#hideEmailStep();
    this.#emailInput.blur();
  }
}

class Clock {
  constructor(clockElement, greetingFlow) {
    this.clockElement = clockElement;
    this.greetingFlow = greetingFlow;
    this.updateTime();
    this.startClockTicking();
  }

  startClockTicking() {
    setInterval(() => this.updateTime(), 60000);
  }

  updateTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    this.clockElement.textContent = `${hours}:${minutes}`;
    this.greetingFlow.renderGreeting();
  }
}

const greetingFlow = new GreetingFlow();
const clockElement = document.querySelector('.clock');
// eslint-disable-next-line no-unused-vars
const clock = new Clock(clockElement, greetingFlow);

//////////////////////////////////////
function fadeIn(element) {
  element.style.opacity = 0;
  element.classList.remove('hidden');

  let opacity = 0;
  let interval = setInterval(() => {
    opacity += 0.02;
    element.style.opacity = opacity;
    if (opacity >= 1) {
      clearInterval(interval);
    }
  }, 5);
}

document.addEventListener('DOMContentLoaded', function () {
  fadeIn(document.querySelector('.fade-in'));
});
/////
/// ///////////////////
class WeatherApp {
  #API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
  #city = document.querySelector('.city');
  #weather = document.querySelector('.weather');
  #feelsLikeElement = document.querySelector('.feelsLikeValue');
  #humidityElement = document.querySelector('.humidityValue');
  #weatherIcon = document.querySelector('#weatherIcon');
  #weatherTemp = document.querySelector('.weatherTemp');
  #weatherDescription = document.querySelector('.weatherDescription');

  static #getCoordinates() {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
        },
        (error) => {
          reject(error);
        },
        { timeout: 10000 },
      );
    });
  }

  static #handleGeolocationError(error) {
    console.log(error);
    switch (error.code) {
      case error.PERMISSION_DENIED:
        console.log('User denied the request for Geolocation.');
        break;
      case error.POSITION_UNAVAILABLE:
        console.log('Location information is unavailable.');
        break;
      case error.TIMEOUT:
        console.log('The request to get user location timed out.');
        break;
      default:
        console.log('An error occurred while getting the location.');
    }
  }

  async #fetchWeatherData(lat, lon) {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${this.#API_KEY}&units=metric`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
          },
        },
      );
      const data = await response.json();
      localStorage.setItem('openweathermapResponseJSON', JSON.stringify(data));
      this.#updateUI(data);
      this.#removeWeatherDataFromLocalStorage();
    } catch (error) {
      console.error(error);
    }
  }

  #updateUI(data) {
    const temp = Math.floor(data.main.temp);
    const weatherDescription = data.weather[0].description;
    const cityName = data.name;
    const countryName = data.sys.country;
    const feelsLike = Math.floor(data.main.feels_like);
    const iconCode = data.weather[0].icon;
    console.log(iconCode);

    const humidity = Math.floor(data.main.humidity);
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    const capitalizedWeatherDescription = weatherDescription.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase(),
    );

    this.#weatherTemp.textContent = `${temp}°C, `;
    this.#weatherDescription.textContent = `${capitalizedWeatherDescription}`;
    this.#city.textContent = `${cityName}, ${countryName}`;
    this.#feelsLikeElement.textContent = `${feelsLike}°C`;
    this.#humidityElement.textContent = `${humidity}%`;

    this.#feelsLikeElement.closest('li').classList.remove('hidden');
    this.#humidityElement.closest('li').classList.remove('hidden');

    this.#weatherIcon.src = iconUrl;
    this.#weatherIcon.alt = weatherDescription;
    this.#weatherIcon.classList.remove('hidden');
  }
  #removeWeatherDataFromLocalStorage() {
    setTimeout(
      () => {
        localStorage.removeItem('openweathermapResponseJSON');
      },
      1 * 60 * 60 * 1000,
    );
  }

  async getWeather() {
    const storedData = localStorage.getItem('openweathermapResponseJSON');

    if (storedData) {
      this.#updateUI(JSON.parse(storedData));
    } else {
      try {
        const coordinates = await WeatherApp.#getCoordinates();
        this.#fetchWeatherData(coordinates.lat, coordinates.lon);
      } catch (error) {
        WeatherApp.#handleGeolocationError(error);
      }
    }
  }
}

const app = new WeatherApp();
app.getWeather();

/////////////
/* Quotes
   The old source (api.quotable.io) went offline: the host no longer resolves,
   so every request failed and the block rendered as an empty pair of quote
   marks. Quotes now come from a keyless source, then the last quote that
   worked, then this built-in list, so the block is never empty. */
const QUOTE_BUILT_INS = [
  { content: 'Simplicity is the soul of efficiency.', author: 'Austin Freeman' },
  { content: 'Well done is better than well said.', author: 'Benjamin Franklin' },
  { content: 'The best way out is always through.', author: 'Robert Frost' },
  { content: 'It always seems impossible until it is done.', author: 'Nelson Mandela' },
  { content: 'Talk is cheap. Show me the code.', author: 'Linus Torvalds' },
  { content: 'Premature optimization is the root of all evil.', author: 'Donald Knuth' },
  { content: 'Measure twice, cut once.', author: 'Proverb' },
  { content: 'Fortune favors the bold.', author: 'Virgil' },
  { content: 'Fall seven times, stand up eight.', author: 'Japanese Proverb' },
  { content: 'Smooth seas do not make skillful sailors.', author: 'African Proverb' },
  { content: 'A goal without a plan is just a wish.', author: 'Antoine de Saint-Exupery' },
  { content: 'Discipline is the bridge between goals and accomplishment.', author: 'Jim Rohn' },
  { content: 'The journey of a thousand miles begins with one step.', author: 'Lao Tzu' },
  { content: 'Knowing is not enough; we must apply.', author: 'Johann Wolfgang von Goethe' },
  { content: 'Very little is needed to make a happy life.', author: 'Marcus Aurelius' },
  { content: 'Waste no more time arguing what a good man should be. Be one.', author: 'Marcus Aurelius' },
  { content: 'Genius is one percent inspiration, ninety-nine percent perspiration.', author: 'Thomas Edison' },
  { content: 'Small deeds done are better than great deeds planned.', author: 'Peter Marshall' },
  { content: 'First, solve the problem. Then, write the code.', author: 'John Johnson' },
  { content: 'Make it work, make it right, make it fast.', author: 'Kent Beck' },
  { content: 'Programs must be written for people to read.', author: 'Harold Abelson' },
  { content: 'Done is better than perfect.', author: 'Sheryl Sandberg' },
  { content: 'Whether you think you can or you think you cannot, you are right.', author: 'Henry Ford' },
  { content: 'You cannot build a reputation on what you are going to do.', author: 'Henry Ford' },
];

class QuoteFetcher {
  // Private properties
  #quoteLength = 100;
  #cacheKey = 'tabvistaQuote';
  #timeoutMs = 6000;
  #fallbackDelayMs = 1200;
  #lastBuiltInIndex = -1;
  #rendered = false;
  #quoteElement = document.querySelector('#quote');
  #authorElement = document.querySelector('.quoteAuthor');
  #quoteContainer = document.querySelector('.quoteContainer');

  constructor() {
    this.#loadQuote();
  }

  async #loadQuote() {
    // Show a saved quote quickly, then swap in the live one when it lands.
    const fallbackTimer = setTimeout(
      () => this.#showSavedQuote(),
      this.#fallbackDelayMs,
    );

    try {
      const quote = await this.#fetchRandomQuote();
      clearTimeout(fallbackTimer);
      this.#cacheQuote(quote);
      this.#render(quote, 'live');
    } catch (error) {
      clearTimeout(fallbackTimer);
      this.#showSavedQuote();
      console.warn(
        `Quote source unavailable (${error.message}). Showing a saved quote instead.`,
      );
    }
  }

  async #fetchRandomQuote() {
    const sources = [
      () => this.#fetchFromQuotable(),
      () => this.#fetchFromDummyJson(),
    ];
    let lastError = new Error('no quote source answered');

    for (let i = 0; i < sources.length; i += 1) {
      try {
        return await sources[i]();
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError;
  }

  async #fetchFromQuotable() {
    const data = await this.#fetchJson(
      `https://api.quotable.kurokeita.dev/api/quotes/random?maxLength=${
        this.#quoteLength
      }`,
    );
    const content = data?.quote?.content;
    if (!content) {
      throw new Error('unexpected response shape');
    }

    return {
      content: this.#clean(content),
      author: (data.quote.author?.name || 'Unknown').trim(),
    };
  }

  async #fetchFromDummyJson() {
    const skip = Math.floor(Math.random() * 100);
    const data = await this.#fetchJson(
      `https://dummyjson.com/quotes?limit=30&skip=${skip}`,
    );
    const quotes = Array.isArray(data?.quotes) ? data.quotes : [];
    const usable = quotes.filter(
      (item) =>
        typeof item.quote === 'string' &&
        item.quote.trim() &&
        item.quote.trim().length <= this.#quoteLength &&
        !this.#isTitleCased(item.quote),
    );
    if (usable.length === 0) {
      throw new Error('no usable quote in response');
    }

    const picked = usable[Math.floor(Math.random() * usable.length)];
    return {
      content: this.#clean(picked.quote),
      author: (picked.author || 'Unknown').trim(),
    };
  }

  async #fetchJson(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.#timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  #clean(text) {
    return text.trim().replace(/\s+/g, ' ');
  }

  // One source ships quotes in Title Case, which reads badly in this block.
  #isTitleCased(text) {
    const words = text.split(/\s+/).filter((word) => /[a-z]/i.test(word));
    if (words.length < 4) {
      return false;
    }

    const capitalised = words.filter((word) => /^[A-Z]/.test(word)).length;
    return capitalised / words.length > 0.75;
  }

  #showSavedQuote() {
    if (this.#rendered) {
      return;
    }

    const cachedQuote = this.#readCachedQuote();
    this.#render(
      cachedQuote || this.#pickBuiltInQuote(),
      cachedQuote ? 'saved' : 'built-in',
    );
    this.#quoteContainer.title =
      'Live quote source unavailable, showing a saved quote';
  }

  #render(quote, source) {
    this.#quoteElement.textContent = quote.content;
    this.#authorElement.textContent = quote.author;
    this.#quoteContainer.dataset.quoteSource = source;
    this.#rendered = true;
    if (source === 'live') {
      this.#quoteContainer.removeAttribute('title');
    }
  }

  #cacheQuote(quote) {
    try {
      localStorage.setItem(this.#cacheKey, JSON.stringify(quote));
    } catch (error) {
      console.warn('Could not save the quote for later.', error);
    }
  }

  #readCachedQuote() {
    try {
      const cached = JSON.parse(localStorage.getItem(this.#cacheKey));
      return cached && cached.content ? cached : null;
    } catch (error) {
      return null;
    }
  }

  #pickBuiltInQuote() {
    let index = Math.floor(Math.random() * QUOTE_BUILT_INS.length);
    if (index === this.#lastBuiltInIndex) {
      index = (index + 1) % QUOTE_BUILT_INS.length;
    }
    this.#lastBuiltInIndex = index;
    return QUOTE_BUILT_INS[index];
  }

  static init() {
    new QuoteFetcher();
  }
}

QuoteFetcher.init();
////////

const UNSPLASH_API_ENDPOINT = `https://api.unsplash.com/photos/random/?query=nature&client_id=${import.meta.env.VITE_UNSPLASH_ACCESS_KEY}&fm=jpg&fit=crop&w=1080&q=80&fit=max`;
const backgroundImage = document.querySelector('.container');
/////////////
const displayPhotoDetails = () => {
  const storedPhotoInfo = localStorage.getItem('unsplashResponseObject');
  if (!storedPhotoInfo) {
    console.log('No photo details found in localStorage.');
    return;
  }
  const photoInformation = JSON.parse(storedPhotoInfo);
  const photographer = document.querySelector('.photographer');
  const photoLink = document.querySelector('.photoLink');
  console.log(photoInformation);
  photoLink.href = photoInformation.imageURL;
  photographer.textContent = photoInformation.photographer;
  photographer.href = photoInformation.photographerLink;
};
/////////////
const unsplashFetch = async () => {
  try {
    const response = await fetch(UNSPLASH_API_ENDPOINT, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });
    const data = await response.json();
    console.log(data);

    const photoInfo = {
      title: data.alt_description,
      photographer: data.user.name,
      imageURL: data.urls.regular,
      photographerLink: data.user.links.html,
      likes: data.likes,
    };
    localStorage.setItem('unsplashResponseObject', JSON.stringify(photoInfo));
    setBackgroundImage(photoInfo.imageURL);
    displayPhotoDetails();
  } catch (error) {
    console.error(error);
  }
};

const setBackgroundImage = (imageUrl) => {
  backgroundImage.style.backgroundImage = `url("${imageUrl}")`;
};

const storedPhotoInfo = localStorage.getItem('unsplashResponseObject');

if (!storedPhotoInfo) {
  unsplashFetch();
} else {
  const photoInfo = JSON.parse(storedPhotoInfo);
  setBackgroundImage(photoInfo.imageURL);
  displayPhotoDetails();
}
//////////////

const city = document.querySelector('.city');
const weatherContainer = document.querySelector('.weatherContainer');
const feelsLike = document.querySelector('.feelsLike');
const feelsLikeValue = document.querySelector('.feelsLikeValue');
const humidity = document.querySelector('.humidity');
const humidityValue = document.querySelector('.humidityValue');

let isVisible = false;

city.addEventListener('click', toggleVisibility);
weatherContainer.addEventListener('click', toggleVisibility);

function toggleVisibility() {
  isVisible = !isVisible;

  if (isVisible) {
    feelsLike.style.display = 'block';
    feelsLikeValue.style.display = 'block';
    humidity.style.display = 'block';
    humidityValue.style.display = 'block';
  } else {
    feelsLike.style.display = 'none';
    feelsLikeValue.style.display = 'none';
    humidity.style.display = 'none';
    humidityValue.style.display = 'none';
  }
}
/////////////
class App {
  #tasks;
  #storageKey = 'simpletodo';

  constructor() {
    this.#tasks = document.querySelector('.app-list ul');
    this.init();
  }

  init() {
    this.storage('get');
    document
      .querySelector('.app-insert input')
      .addEventListener('keyup', this.#handleInput.bind(this));
    document
      .querySelector('.app-list')
      .addEventListener('click', this.#handleClick.bind(this));
  }

  #handleInput(e) {
    if (e.which === 13 && e.target.value !== '') {
      this.addTask(e.target.value);
      this.storage('update');
      e.target.value = '';
    }
  }

  #handleClick(e) {
    if (e.target.classList.contains('remove-task')) {
      this.removeTask(e.target.parentNode);
    } else if (e.target.classList.contains('task')) {
      this.completeTask(e.target);
    }
  }

  addTask(task) {
    const newTask = document.createElement('li');
    newTask.setAttribute('class', 'task');
    newTask.innerHTML =
      task +
      '<a href="javascript:;" class="remove-task" id="remove">remove</a>';
    this.#tasks.appendChild(newTask);
  }

  removeTask(task) {
    task.style.opacity = 0;
    setTimeout(() => {
      task.remove();
      this.storage('update');
    }, 400);
  }

  completeTask(task) {
    task.classList.toggle('task-complete');
    this.storage('update');
  }

  storage(type) {
    if (type === 'get') {
      if (localStorage.getItem(this.#storageKey) !== null) {
        this.#tasks.innerHTML = localStorage.getItem(this.#storageKey);
      }
    } else if (type === 'update') {
      const str = this.#tasks.innerHTML;
      localStorage.setItem(this.#storageKey, str);
    }
  }

  static getStorageKey() {
    return new this().#storageKey;
  }
}

new App();

/* 

| Method Type   | Purpose                              | Example                                              |
| ------------- | ------------------------------------ | ---------------------------------------------------- |
| Private (`#`) | Internal tasks, logic implementation | `#handleInput`, `#handleClick`, `#tasks.appendChild` |
| Public        | External interaction, user actions   | `addTask`, `removeTask`, `completeTask`, `storage`   |



    Breakdown:
        setTimeout(() => { ... }, 400): Delays the execution of the code within the arrow function by 400 milliseconds (0.4 seconds).
        this.storage('update'): Calls the storage method with the argument "update" to save data to local storage.

    Purpose: This code creates a visual delay for actions like removing a task from the list. It allows for a smoother user experience by showing a fading animation before updating the data in local storage.
    
        e.which === 13: Checks if the keycode of the key pressed is 13, which corresponds to the Enter key.
        e.target.value !== '': Ensures that the input field is not empty.

    Purpose: This condition typically triggers actions when the user presses Enter and has entered some text, commonly used for actions like submitting forms or adding items in a list.

    ***Output HTML***:
  ```html 
  <nav class="topLeft" role="navigation" aria-label="Settings menu">
    <section class="app-insert">
      <input type="text" name="task" placeholder="Insert your task here..." />
    </section>

    <section class="app-list">
      <ul>
        <li class="task">
          Buy groceries<a href="javascript:;" class="remove-task">remove</a>
        </li>
        <li class="task">
          Rent Airbnb<a href="javascript:;" class="remove-task">remove</a>
        </li>
      </ul>
    </section>
  </nav>
  ```

*/
