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

