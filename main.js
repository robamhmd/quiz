var xhr = new XMLHttpRequest();

// xhr.open('GET', 'https://www.themealdb.com/api/json/v1/1/list.php?i=list');
// xhr.send();

// xhr.addEventListener('load', function() {
//     let result = JSON.parse(xhr.response);
//     let recipes = result.meals;
//     displayRecipes(recipes);
//     console.log(recipes);
// });

document.addEventListener("DOMContentLoaded", () => {
    document.querySelector('.headd').classList.remove('d-none');
    getRandomMeals();
});


async function getRandomMeals(count = 20) {
    rowData.innerHTML = "";

    let meals = [];

    for (let i = 0; i < count; i++) {
        const res = await fetch("https://www.themealdb.com/api/json/v1/1/random.php");
        const data = await res.json();
        if (data.meals && data.meals[0]) {
            meals.push(data.meals[0]);
        }
    }

    displayMeals(meals);
}

const rowData = document.querySelector("#rowData");
const searchContainer = document.querySelector("#searchContainer");

function showSearch() {
    rowData.innerHTML = `<h3 class="text-center">Search UI coming soon...</h3>`;
}

function showContact() {
    rowData.innerHTML = `<h3 class="text-center">Contact page coming soon...</h3>`;
}

function displayMeals(arr) {
    if (!arr || arr.length === 0) {
        rowData.innerHTML = `<div class="col-12"><p class="text-muted">No results found.</p></div>`;
        return;
    }
    document.querySelector('.headd').classList.add('d-none');
    let html = "";
    for (let i = 0; i < arr.length; i++) {
        const meal = arr[i];
        html += `
        <div class="col-md-3">
            <div onclick="getMealDetails('${meal.idMeal}')" class="meal">
                <img src="${meal.strMealThumb}" class="w-100">
                <div class="meal-layer">
                    <h5 class="text-center">${meal.strMeal}</h5>
                </div>
            </div>
        </div>`;
    }
    rowData.innerHTML = html;
}

async function getCategories() {
    rowData.innerHTML = "";
    searchContainer.innerHTML = "";
    document.querySelector('.headd').classList.add('d-none');
    const res = await fetch('https://www.themealdb.com/api/json/v1/1/categories.php');
    const data = await res.json();
    displayCategories(data.categories);
}

function displayCategories(arr) {
    let html = "";
    for (let c of arr) {
        const desc = (c.strCategoryDescription || "").split(" ").slice(0, 20).join(" ");
        html += `
        <div class="col-md-3">
            <div onclick="getCategoryMeals('${c.strCategory}')" class="meal text-center cursor-pointer">
                <img class="w-100" src="${c.strCategoryThumb}">
                <div class="meal-layer">
                    <h5>${c.strCategory}</h5>
                    <p class="small">${desc}</p>
                </div>
            </div>
        </div>`;
    }
    rowData.innerHTML = html;
}
async function getCategoryMeals(categoryName) {
    rowData.innerHTML = "";
    searchContainer.innerHTML = "";
    document.querySelector('.headd').classList.add('d-none');

    try {
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${encodeURIComponent(categoryName)}`);
        const data = await res.json();


        displayMeals(data.meals || []);
    } catch (err) {
        console.error(err);
        rowData.innerHTML = `<div class="col-12"><p class="text-danger">Failed to load category meals.</p></div>`;
    }
}


async function getArea() {
    rowData.innerHTML = "";
    searchContainer.innerHTML = "";
    document.querySelector('.headd').classList.add('d-none');

    const res = await fetch('https://www.themealdb.com/api/json/v1/1/list.php?a=list');
    const data = await res.json();

    displayArea(data.meals);
}

function displayArea(arr) {
    let html = "";
    for (let area of arr) {
        html += `
        <div class="col-md-3">
            <div onclick="getAreaMeals('${area.strArea}')" class="rounded-2 text-center p-3" style="background:#111;">
                <i class="fa-solid fa-house-laptop fa-2x mb-2"></i>
                <h5>${area.strArea}</h5>
             </div>
        </div>`;
    }
    rowData.innerHTML = html;
}




// ==========================
async function getAreaMeals(areaName) {

    rowData.innerHTML = "";
    searchContainer.innerHTML = "";
    document.querySelector('.headd').classList.add('d-none');

    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${areaName}`);
    const data = await res.json();

    displayAreaMeals(data.meals);
}

function displayAreaMeals(arr) {
    let html = "";

    for (let meal of arr) {
        html += `
        <div class="col-md-3">
            <div onclick="getMealDetails('${meal.idMeal}')" class="meal position-relative overflow-hidden rounded-2 cursor-pointer">
                <img class="w-100" src="${meal.strMealThumb}" alt="">
                <div class="meal-layer position-absolute d-flex align-items-center justify-content-center">
                    <h3>${meal.strMeal}</h3>
                </div>
            </div>
        </div>`;
    }

    rowData.innerHTML = html;
}




// ==========================
async function getMealDetails(mealID) {

    rowData.innerHTML = "";
    if (searchContainer) searchContainer.innerHTML = "";

    const head = document.querySelector('.headd');
    if (head) head.classList.add('d-none');

    try {
        const url = `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealID}`;
        console.log("Fetching:", url);

        const res = await fetch(url);
        const data = await res.json();

        if (data.meals && data.meals[0]) {
            displayMealDetails(data.meals[0]);
        } else {
            rowData.innerHTML = `<div class="col-12"><p class="text-muted">No details found.</p></div>`;
        }
    } catch (err) {
        console.error("DETAILS ERROR:", err);
        rowData.innerHTML = `<div class="col-12"><p class="text-danger">Failed to fetch meal details.</p></div>`;
    }
}

// ==========================
function escapeHtml(text) {
    return text ?
        text.replace(/[&<>"']/g, m => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[m])) :
        "";
}

function escapeAttr(text) {
    return escapeHtml(text).replace(/"/g, '&quot;');
}


// ==========================
function displayMealDetails(meal) {

    searchContainer.innerHTML = "";

    let ingredientsHTML = "";
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`] || "";
        if (ingredient && ingredient.trim() !== "") {
            ingredientsHTML += `<li class="alert alert-info m-1 p-1">${escapeHtml(measure)} ${escapeHtml(ingredient)}</li>`;
        }
    }

    const tags = meal.strTags ? meal.strTags.split(",") : [];
    const tagsHTML = tags
        .map(t => `<li class="alert alert-danger m-1 p-1">${escapeHtml(t)}</li>`)
        .join("");

    const html = `
    <div class="col-md-4">
        <img class="w-100 rounded-3 mb-2" src="${meal.strMealThumb}" alt="${escapeHtml(meal.strMeal)}">
        <h3>${escapeHtml(meal.strMeal)}</h3>
    </div>

    <div class="col-md-8">
        <h5>Instructions</h5>
        <p>${escapeHtml(meal.strInstructions || "")}</p>

        <h6><strong>Area:</strong> ${escapeHtml(meal.strArea)}</h6>
        <h6><strong>Category:</strong> ${escapeHtml(meal.strCategory)}</h6>

        <h6>Ingredients:</h6>
        <ul class="list-unstyled d-flex flex-wrap">${ingredientsHTML}</ul>

        <h6>Tags:</h6>
        <ul class="list-unstyled d-flex flex-wrap">${tagsHTML}</ul>

        <div class="mt-2">
            ${meal.strSource ? `<a target="_blank" class="btn btn-success me-2" href="${escapeAttr(meal.strSource)}">Source</a>` : ""}
            ${meal.strYoutube ? `<a target="_blank" class="btn btn-danger" href="${escapeAttr(meal.strYoutube)}">Youtube</a>` : ""}
        </div>
    </div>`;

    rowData.innerHTML = html;
}


async function getIngredientsList() {
    rowData.innerHTML = "";
    searchContainer.innerHTML = "";
    document.querySelector('.headd').classList.add('d-none');

    const res = await fetch('https://www.themealdb.com/api/json/v1/1/list.php?i=list');
    const data = await res.json();
    displayIngredients(data.meals.slice(0, 20));
}

function displayIngredients(arr) {
    let html = "";
    for (let ing of arr) {
        const desc = (ing.strDescription || "").split(" ").slice(0, 40).join(" ");
        html += `
        <div class="col-md-3">
            <div onclick="getMealsByIngredient('${ing.strIngredient}')" class="rounded-2 text-center p-3 cursor" style="background:#111;">
                <i class="fa-solid fa-drumstick-bite fa-2x mb-2"></i>
                <h5>${ing.strIngredient}</h5>
                <p class="small">${desc}</p>
            </div>
        </div>`;
    }
    rowData.innerHTML = html;
}

async function getMealsByIngredient(ingredient) {
    rowData.innerHTML = "";
    searchContainer.innerHTML = "";

    try {
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`);
        const data = await res.json();
        displayMeals(data.meals || []);
    } catch (err) {
        console.error(err);
        rowData.innerHTML = "<p class='text-danger'>Failed to load meals.</p>";
    }
}

async function getMealDetails(mealID) {


    rowData.innerHTML = "";
    if (searchContainer) searchContainer.innerHTML = "";

    const head = document.querySelector('.headd');
    if (head) head.classList.add('d-none');

    try {
        const url = `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealID}`;
        console.log("Fetching:", url);

        const res = await fetch(url);
        const data = await res.json();

        if (data.meals && data.meals[0]) {
            displayMealDetails(data.meals[0]);
        } else {
            rowData.innerHTML = `<div class="col-12"><p class="text-muted">No details found.</p></div>`;
        }
    } catch (err) {
        console.error("DETAILS ERROR:", err);
        rowData.innerHTML = `<div class="col-12"><p class="text-danger">Failed to fetch meal details.</p></div>`;
    }

}

function escapeHtml(str) {
    if (!str) return "";
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function escapeAttr(str) {
    return escapeHtml(str).replace(/`/g, "&#96;");
}


function displayMealDetails(meal) {
    searchContainer.innerHTML = "";


    let ingredientsHTML = "";
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`] || "";
        if (ingredient && ingredient.trim() !== "") {
            ingredientsHTML += `<li class="alert alert-info m-1 p-1">${escapeHtml(measure)} ${escapeHtml(ingredient)}</li>`;
        }
    }

    const tags = meal.strTags ? meal.strTags.split(",") : [];
    const tagsHTML = tags.map(t => `<li class="alert alert-danger m-1 p-1">${escapeHtml(t)}</li>`).join("");

    const html = `
    <div class="col-md-4">
        <img class="w-100 rounded-3 mb-2" src="${meal.strMealThumb}" alt="${escapeHtml(meal.strMeal)}">
        <h3>${escapeHtml(meal.strMeal)}</h3>
    </div>
    <div class="col-md-8">
        <h5>Instructions</h5>
        <p>${escapeHtml(meal.strInstructions || "")}</p>
        <h6><strong>Area:</strong> ${escapeHtml(meal.strArea)}</h6>
        <h6><strong>Category:</strong> ${escapeHtml(meal.strCategory)}</h6>
        <h6>Ingredients:</h6>
        <ul class="list-unstyled d-flex flex-wrap">${ingredientsHTML}</ul>
        <h6>Tags:</h6>
        <ul class="list-unstyled d-flex flex-wrap">${tagsHTML}</ul>
        <div class="mt-2">
            ${meal.strSource ? `<a target="_blank" class="btn btn-success me-2" href="${escapeAttr(meal.strSource)}">Source</a>` : ""}
            ${meal.strYoutube ? `<a target="_blank" class="btn btn-danger" href="${escapeAttr(meal.strYoutube)}">Youtube</a>` : ""}
        </div>
    </div>
    `;

    rowData.innerHTML = html;
}

    rowData.innerHTML = html;
function showSearchInputs() {
  searchContainer.innerHTML = `
    <div class="row py-3">
      <div class="col-md-6">
        <input onkeyup="searchByName(this.value)" class="form-control bg-transparent text-black" type="text" placeholder="Search By Name">
      </div>
      <div class="col-md-6">
        <input onkeyup="searchByFLetter(this.value)" maxlength="1" class="form-control bg-transparent text-black" type="text" placeholder="Search By First Letter">
      </div>
    </div>`;
  rowData.innerHTML = "";
}

async function searchByName(term) {
  rowData.innerHTML = "";
  
  try {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(term)}`);
    const data = await res.json();
    displayMeals(data.meals || []);
  } catch (err) {
    showFetchError(err);
  } 
  }

window.getMealDetails = getMealDetails;
window.getCategoryMeals = getCategoryMeals;
window.getMealsByIngredient = getMealsByIngredient;
async function searchByFLetter(term) {

  rowData.innerHTML = "";

  try {
    if (!term) term = "a";
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?f=${term}`);
    const data = await res.json();
    displayMeals(data.meals);
  } catch (err) {
    showFetchError(err);
  } 
}
function showContacts() {
    document.querySelector('.headd').classList.add('d-none');
  rowData.innerHTML = `
    <div class="contact min-vh-100 d-flex align-items-center">
      <div class="container w-75 text-center">
        <div class="row g-4">
          <div class="col-md-6">
            <input id="nameInput" onkeyup="inputsValidation()" type="text" class="form-control" placeholder="Enter Your Name">
            <div id="nameAlert" class="alert alert-danger w-100 mt-2 d-none">Special characters and numbers not allowed</div>
          </div>
          <div class="col-md-6">
            <input id="emailInput" onkeyup="inputsValidation()" type="email" class="form-control" placeholder="Enter Your Email">
            <div id="emailAlert" class="alert alert-danger w-100 mt-2 d-none">Email not valid *example@yyy.zzz*</div>
          </div>
          <div class="col-md-6">
            <input id="phoneInput" onkeyup="inputsValidation()" type="text" class="form-control" placeholder="Enter Your Phone">
            <div id="phoneAlert" class="alert alert-danger w-100 mt-2 d-none">Enter valid Phone Number</div>
          </div>
          <div class="col-md-6">
            <input id="ageInput" onkeyup="inputsValidation()" type="number" class="form-control" placeholder="Enter Your Age">
            <div id="ageAlert" class="alert alert-danger w-100 mt-2 d-none">Enter valid age between 1 and 200</div>
          </div>
          <div class="col-md-6">
            <input id="passwordInput" onkeyup="inputsValidation()" type="password" class="form-control" placeholder="Enter Your Password">
            <div id="passwordAlert" class="alert alert-danger w-100 mt-2 d-none">Minimum eight characters, at least one letter and one number</div>
          </div>
          <div class="col-md-6">
            <input id="repasswordInput" onkeyup="inputsValidation()" type="password" class="form-control" placeholder="Repassword">
            <div id="repasswordAlert" class="alert alert-danger w-100 mt-2 d-none">Passwords do not match</div>
          </div>
        </div>
        <button id="submitBtn" disabled class="btn btn-outline-danger px-2 mt-3">Submit</button>
      </div>
    </div>`;

  submitBtn = document.getElementById("submitBtn");

 
  document.getElementById("nameInput").addEventListener("focus", () => (nameInputTouched = true));
  document.getElementById("emailInput").addEventListener("focus", () => (emailInputTouched = true));
  document.getElementById("phoneInput").addEventListener("focus", () => (phoneInputTouched = true));
  document.getElementById("ageInput").addEventListener("focus", () => (ageInputTouched = true));
  document.getElementById("passwordInput").addEventListener("focus", () => (passwordInputTouched = true));
  document.getElementById("repasswordInput").addEventListener("focus", () => (repasswordInputTouched = true));


  submitBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (!submitBtn.disabled) {
      alert("Form ready to submit (demo): " + document.getElementById("nameInput").value);
    }
  });
}


function inputsValidation() {
  if (nameInputTouched) {
   Alert("nameAlert", nameValidation());
  }
  if (emailInputTouched) {
   Alert("emailAlert", emailValidation());
  }
  if (phoneInputTouched) {
    Alert("phoneAlert", phoneValidation());
  }
  if (ageInputTouched) {
   Alert("ageAlert", ageValidation());
  }
  if (passwordInputTouched) {
    Alert("passwordAlert", passwordValidation());
  }
  if (repasswordInputTouched) {
   Alert("repasswordAlert", repasswordValidation());
  }


  if (
    nameValidation() &&
    emailValidation() &&
    phoneValidation() &&
    ageValidation() &&
    passwordValidation() &&
    repasswordValidation()
  ) {
    submitBtn?.removeAttribute("disabled");
  } else {
    submitBtn?.setAttribute("disabled", "true");
  }
}

function Alert(id, showOK) {
  const el = document.getElementById(id);
  if (!el) return;
  if (showOK) el.classList.replace("d-block", "d-none");
  else el.classList.replace("d-none", "d-block");
}


function nameValidation() {
  return /^[a-zA-Z ]+$/.test(document.getElementById("nameInput").value.trim());
}
function emailValidation() {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(document.getElementById("emailInput").value.trim());
}
function phoneValidation() {
  return /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(document.getElementById("phoneInput").value.trim());
}
function ageValidation() {
  const v = Number(document.getElementById("ageInput").value);
  return Number.isInteger(v) && v >= 1 && v <= 200;
}
function passwordValidation() {
 
  return /^(?=.*\d)(?=.*[a-zA-Z]).{8,}$/.test(document.getElementById("passwordInput").value);
}
function repasswordValidation() {
  return document.getElementById("repasswordInput").value === document.getElementById("passwordInput").value;
}