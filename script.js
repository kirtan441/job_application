function replaceLastNum(str, num) {
    return str.replace(/_\d+$/, '_' + num);
}

function cloneRow(tbody, counter) {
    const firstRow = tbody.rows[0];
    const clone = firstRow.cloneNode(true);

    clone.querySelectorAll('input').forEach(input => {
        input.value = '';
        const errSpan = input.parentElement ? input.parentElement.querySelector('.error') : null;

        if (errSpan) { errSpan.textContent = ''; errSpan.style.display = 'none'; }

        if (input.name) {
            input.name = replaceLastNum(input.name, counter);
        }

        if (input.id) {
            input.id = replaceLastNum(input.id, counter);
        }
    });

    clone.querySelectorAll('.error').forEach(span => {
        if (span.id) span.id = replaceLastNum(span.id, counter);
    });

    tbody.appendChild(clone);
    clone.querySelectorAll('input[type="text"], input[type="date"]').forEach(attachValidation);
}


function buildEducationRow(n) {
    const tr1 = document.createElement('tr');
    tr1.innerHTML = `
            <td><label>Course</label><br><input type="text" name='course[]' id="course_${n}"></td>
            <td><label>Passing Year</label><br><input type="text" name="passing_year[]" id="passing_year_${n}"></td>
            <td><label>University/Board</label><br><input type="text" name="university[]" id="university_${n}"></td>
            <td><label>Result</label><br><input type="text" name="result[]" id="result_${n}"></td>
        `;
    return tr1;
}

function buildExperienceRow(n) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
            <td><label>Company Name</label><br><input type="text" name="company_name[]" id="company_name_${n}"></td>
            <td><label>Designation</label><br><input type="text" name="designation[]" id="designation_${n}"></td>
            <td><label>From</label><br><input type="date" name="from[]" id="from_${n}"></td>
            <td><label>To</label><br><input type="date" name="to[]" id="to_${n}"></td>
        `;
    return tr;
}

function buildContactRow(n) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
            <td><label>Name</label><br><input type="text" name="name[]" id="name_${n}"></td>
            <td><label>Contact Number</label><br><input type="text" name="number[]" id="number_${n}"></td>
            <td><label>Relation</label><br><input type="text" name="relation[]" id="relation_${n}"></td>
        `;
    return tr;
}

let eduCount = 1;
function addEducation() {
    eduCount++;
    const row = buildEducationRow(eduCount);
    document.getElementById('education').appendChild(row);
    row.querySelectorAll('input').forEach(attachValidation);
}

function removeEducation() {
    const tbody = document.getElementById('education');
    if (tbody.rows.length > 1) tbody.deleteRow(tbody.rows.length - 1);
    if (eduCount > 1) eduCount--;
}

let expCount = 1;
function addRow() {
    expCount++;
    const row = buildExperienceRow(expCount);
    document.getElementById('experience').appendChild(row);
    row.querySelectorAll('input').forEach(attachValidation);
}

function removeRow() {
    const tbody = document.getElementById('experience');
    if (tbody.rows.length > 1) tbody.deleteRow(tbody.rows.length - 1);
    if (expCount > 1) expCount--;
}

let contactCount = 1;
function addContact() {
    contactCount++;
    const row = buildContactRow(contactCount);
    document.getElementById('contacts').appendChild(row);
    row.querySelectorAll('input').forEach(attachValidation);
}

function removeContact() {
    const tbody = document.getElementById('contacts');
    if (tbody.rows.length > 1) tbody.deleteRow(tbody.rows.length - 1);
    if (contactCount > 1) contactCount--;
}

const langTableBody = document.getElementById("languages"); 
const langOptions = ['Read', 'Write', 'Speak']; 

async function fetchAndRenderLanguages() {
    try {
        
        const res = await fetch("/"); 
        const data = await res.json(); 
        console.log("From script.js" + JSON.stringify(data));
        
        
        langTableBody.innerHTML = '';
        
        data.languages.forEach((languageObj) => {
            const language = languageObj.language_name; 
            const tr = document.createElement("tr");
            let html = `<td><input type="checkbox" value="${language}" name="lang_${language}">${language}</td>`;
        
            langOptions.forEach(opt => {
                html += `<td><input type="checkbox" value="true" name="lang_${language}_${opt}">${opt}</td>`;
            });
            
            tr.innerHTML = html;
            langTableBody.appendChild(tr);
        });
    } catch (error) {
        console.error("Error fetching languages:", error);
    }
}

fetchAndRenderLanguages();

const techTableBody = document.getElementById("technologies"); 
const techOptions = ["Beginner", "Intermediate", "Expert"];

async function fetchAndRenderTechnology() {
    try {
        const res = await fetch("/"); 
        const tech_data = await res.json(); 
        techTableBody.innerHTML = '';
        
        tech_data.technologies.forEach((technologyObj) => {
            const technology = technologyObj.technology_name; 
            const tr = document.createElement("tr");
            let html = `<td><input type="checkbox" value="${technology}" name="tech_${technology}">${technology}</td>`;
            
            techOptions.forEach(opt => {
                 html += `<td><input type="radio" value="${opt}" name="tech_${technology}">${opt}</td>`;
            });
            
            tr.innerHTML = html;
            techTableBody.appendChild(tr);
        });
    } catch (error) {
        console.error("Error fetching languages:", error);
    }
}
fetchAndRenderTechnology();

const locationBody = document.getElementById("location");
async function fetchPreferedLocation() {
    try {
        const res = await fetch ("/");
        const location_data = await res.json();

        let optionsHtml = '';
        
        location_data.locations.forEach((locationObj) => {
            const location = locationObj.location_name; 
            console.log("Location name",location);
            optionsHtml += `<option value="${locationObj.location_id}">${location}</option>`;
        });
            locationBody.innerHTML = optionsHtml;
    } catch (err) {
        console.error("Error fetching locations:", err);
    }
}
fetchPreferedLocation();

const validationRules = {
    fname: {
        regex: /^[a-zA-Z]+$/,
        message: "Enter a valid first name"
    },
    lname: {
        regex: /^[a-zA-Z]+$/,
        message: "Enter a valid last name"
    },
    designation: {
        regex: /^[a-zA-Z0-9\s\-\.]{2,}$/,
        message: "Enter a valid designation"
    },
    address1: {
        regex: /^[a-zA-Z0-9\s,.'\-]{3,}$/,
        message: "Enter a valid address"
    },
    email: {
        regex: /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/,
        message: "Enter a valid email"
    },
    city: {
        regex: /^[a-zA-Z\s]+$/,
        message: "Enter a valid city"
    },
    phone: {
        regex: /^\+?[0-9]{7,15}$/,
        message: "Enter a valid phone number"
    },
    zipcode: {
        regex: /^\d{6}$/,
        message: "Enter a valid 6-digit zip code"
    },
    dob: {
        required: true,
        message: "Date of birth is required"
    },
    notice_period: {
        regex: /^\d+$/,
        message: "Enter notice period in days (numbers only)"
    },
    expected_ctc: {
        regex: /^\d+(\.\d{1,2})?$/,
        message: "Enter a valid CTC amount"
    },
    current_ctc: {
        regex: /^\d+(\.\d{1,2})?$/,
        message: "Enter a valid CTC amount"
    },
    course: {
        regex: /^[a-zA-Z0-9\s\-\.]{2,}$/,
        message: "Enter a valid course name"
    },
    passing_year: {
        regex: /^\d{4}$/,
        message: "Enter a valid 4-digit year"
    },
    university: {
        regex: /^[a-zA-Z0-9\s\-\.&,]{2,}$/,
        message: "Enter a valid university/board name"
    },
    result: {
        regex: /^[a-zA-Z0-9\s\%\.\/]+$/,
        message: "Enter a valid result"
    },
    company_name: {
        regex: /^[a-zA-Z0-9\s\-\.&,]{2,}$/,
        message: "Enter a valid company name"
    },
    name: {
        regex: /^[a-zA-Z\s]+$/,
        message: "Enter a valid name"
    },
    number: {
        regex: /^\+?[0-9]{7,15}$/,
        message: "Enter a valid contact number"
    },
    relation: {
        regex: /^[a-zA-Z\s]+$/,
        essage: "Enter a valid relation"
    },
};

function getRuleForInput(input) {
    if (input.id && validationRules[input.id]) {
        return {
            rule: validationRules[input.id],
            key: input.id
        };
    }

    if (validationRules[input.name]) {
        return {
            rule: validationRules[input.name],
            key: input.name
        };
    }

    const baseName = input.name.replace(/_\d+$/, '');
    if (validationRules[baseName]) {
        return {
            rule: validationRules[baseName],
            key: baseName
        };
    }
    return null;
}

function validateField(input) {
    const match = getRuleForInput(input);

    if (!match) return true;
    const { rule } = match;
    const value = input.value.trim();
    let errorEl = getOrCreateErrorSpan(input);

    if (value === '') {
        showError(errorEl, 'Field is required');
        return false;
    }

    if (input.type === 'date') {
        const max = input.getAttribute('max');
        if (max && input.value > max) {
            showError(errorEl, 'You must be at least 18 years old');
            return false;
        }
        hideError(errorEl);
        return true;
    }

    if (rule.regex && !rule.regex.test(value)) {
        showError(errorEl, rule.message);
        return false;
    }
    hideError(errorEl);
    return true;
}

function showError(el, msg) {
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'inline';
}

function hideError(el) {
    if (!el) return;
    el.textContent = '';
    el.style.display = 'none';
}

function getOrCreateErrorSpan(input) {
    const htmlSpan = document.getElementById(input.id + 'Error') || document.getElementById(input.name + 'Error');
    if (htmlSpan) return htmlSpan;

    const td = input.parentElement;
    let span = td ? td.querySelector('.error') : null;
    if (!span && td) {
        span = document.createElement('span');
        span.className = 'error';
        span.style.display = 'none';
        td.appendChild(span);
    }
    return span;
}

function attachValidation(input) {
    if (input._validationAttached) return;
    input._validationAttached = true;
    input.addEventListener('input', () => validateField(input));
    input.addEventListener('change', () => validateField(input));
}

function attachAllStaticValidation() {
    document.querySelectorAll('#form input[type="text"], #form input[type="date"]')
        .forEach(attachValidation);
}

function validateAll() {
    let valid = true;
    document.querySelectorAll('#form input[type="text"], #form input[type="date"]')
        .forEach(input => {
            if (!validateField(input)) valid = false;
        });
    return valid;
}

window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('education').appendChild(buildEducationRow(1));
    document.getElementById('experience').appendChild(buildExperienceRow(1));
    document.getElementById('contacts').appendChild(buildContactRow(1));
    attachAllStaticValidation();
});

document.getElementById('form').addEventListener('submit', (event) => {
    const formIsValid = validateAll();
    if (!formIsValid) {
        event.preventDefault();
        const firstError = document.querySelector('.error[style*="inline"]');
        if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } 
});

function confirmReset() {
  if (confirm("Are you sure you want to clear the form?")) {
    document.getElementById("myForm").reset();
  }
}