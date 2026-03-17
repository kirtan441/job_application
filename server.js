const { urlencoded } = require('body-parser');
const express = require('express');
const bodyParser = require('body-parser');
const expressLayout = require('express-ejs-layouts');
const path = require('path');
const env = require('dotenv');
const db = require('./config/db');
const { log } = require('console');
const PORT = 3000;
const app = express();

app.set("view engine", 'ejs');
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extends: true }));
app.set('views', path.join(__dirname, 'views'));

app.get("/", async (req, res) => {
    const [languages] = await db.query("SELECT * FROM languages;");
    console.log(languages);

    const [technologies] = await db.query("SELECT * FROM technologies;");
    console.log(technologies);

    const [locations] = await db.query("SELECT * FROM locations");
    const result = res.json({
        languages: languages,
        technologies: technologies,
        locations: locations
    });
});

app.get("/form", (req, res) => {
    res.render("form");
});

app.post("/submit", async (req, res) => {
    try {
        const { fname, lname, designation, email, address1, phone, city, state, gender, zipcode, relationship_status, dob } = req.body;

        const query = 'INSERT INTO basic_info (first_name, last_name, designation, email, address1, phone, city, state, gender, zipcode, relationship, birth_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
        const [result] = await db.query(query, [fname, lname, designation, email, address1, phone, city, state, gender, zipcode, relationship_status, dob]);

        const applicant_id = result.insertId;
        console.log("New Applicant ID:", applicant_id);

        const courses = req.body['course[]'];
        console.log(courses);

        if (Array.isArray(courses)) {
            for (let i = 0; i < courses.length; i++) {

                await db.query('INSERT INTO education_details (applicant_id, course_name, passing_year, board_university, result) VALUES (?, ?, ?, ?, ?)',
                    [applicant_id, courses[i], req.body['passing_year[]'][i], req.body['university[]'][i], req.body['result[]'][i]]);
                console.log(applicant_id, courses[i], req.body['passing_year[]'][i], req.body['university[]'][i], req.body['result[]'][i]);
            }
        }

        const companies = req.body['company_name[]'];
        if (Array.isArray(companies)) {
            for (let i = 0; i < companies.length; i++) {
                await db.query('INSERT INTO work_details (applicant_id, company_name, work_designation, work_from, work_to) VALUES (?, ?, ?, ?, ?)',
                    [applicant_id, companies[i], req.body['designation[]'][i], req.body['from[]'][i], req.body['to[]'][i]]);
                console.log(applicant_id, companies[i], req.body['designation[]'][i], req.body['from[]'][i], req.body['to[]'][i]);

            }
        }

        const [langs] = await db.query('SELECT * FROM languages');
        for (const lang of langs) {
            const canRead = req.body[`lang_${lang.language_name}_Read`] === 'true';
            const canWrite = req.body[`lang_${lang.language_name}_Write`] === 'true';
            const canSpeak = req.body[`lang_${lang.language_name}_Speak`] === 'true';

            if (canRead || canWrite || canSpeak) {
                await db.query('INSERT INTO language_known (applicant_id, language_id, can_read, can_write, can_speak) VALUES (?, ?, ?, ?, ?)',
                    [applicant_id, lang.language_id, canRead, canWrite, canSpeak]);
            }
        }

        const [techs] = await db.query('SELECT * FROM technologies');

        for (const tech of techs) {
            const techValue = req.body[`tech_${tech.technology_name}`];

            let isBeginner = 0;
            let isIntermediate = 0;
            let isExpert = 0;

            if (techValue) {

                if (techValue.includes("Beginner")) isBeginner = 1;
                if (techValue.includes("Intermediate")) isIntermediate = 1;
                if (techValue.includes("Expert")) isExpert = 1;


                if (isBeginner || isIntermediate || isExpert) {
                    await db.query(
                        'INSERT INTO technology_known (applicant_id, technology_id, is_beginner, is_intermediate, is_expert) VALUES (?, ?, ?, ?, ?)',
                        [applicant_id, tech.technology_id, isBeginner, isIntermediate, isExpert]
                    );
                }
            } else {
                console.log(`No selection for ${tech.technology_name}`);
            }
        }

        const names = req.body['name[]'];
        console.log(names);

        const numbers = req.body['number[]'];
        const relations = req.body['relation[]'];

        if (!names) {
            return res.send('No reference data submitted.');
        }

        if (!Array.isArray(names)) {
            return res.send('No reference data submitted2.');
        }

        for (let i = 0; i < names.length; i++) {
            const name = names[i];
            const number = numbers[i];
            const relation = relations[i];
            await db.query('INSERT INTO reference_info (applicant_id, reference_name, contact_number, relation) VALUES (?, ?, ?, ?)',
                [applicant_id, name, number, relation], (err, result) => {
                    if (err) throw err;
                    let refer_id = result.insertId;
                    console.log(refer_id);
                }
            );
        }

        let [locations] =  await db.query(`SELECT * FROM locations`);
        console.log(locations);

        location_length = req.body.location.length;
        console.log(location_length);
        console.log(req.body.location[0]);


        for (let i = 0; i < location_length; i++) {
             await db.query('insert into pref_locations (applicant_id, location_id) values (?, ?)', [applicant_id, req.body.location[i]]);
        }

        const { notice_period, department, expected_ctc, current_ctc } = req.body;
        await db.query(`INSERT INTO preferences (applicant_id, notice_period, department, expected_ctc, current_ctc) VALUES (?, ?, ?, ?, ?)`,
            [applicant_id, notice_period, department, expected_ctc, current_ctc]);

        res.send('Data saved successfully!');

    } catch (err) {
        console.error("SQL Error:", err);
        res.status(500).send("Error saving data to database: " + err.message);
    }
});


app.get("/display", async (req, res) => {
    try {
        const [applicants] = await db.query("SELECT * FROM basic_info ORDER BY applicant_id DESC");
        res.render("display", { applicants: applicants });
    } catch (err) {
        console.error(err);
        res.status(500).send("Internal Server Error");
    }
});

app.get("/edit/:applicant_id", async (req, res) => {
    try {
        const id = req.params.applicant_id;

        const [basicInfo] = await db.query("SELECT * FROM basic_info WHERE applicant_id = ?", [id]);
        console.log(basicInfo);
        
        const [education] = await db.query("SELECT * FROM education_details WHERE applicant_id = ?", [id]);
        const [work] = await db.query("SELECT * FROM work_details WHERE applicant_id = ?", [id]);
        const [langKnown] = await db.query("SELECT * FROM language_known WHERE applicant_id = ?", [id]);
        const [techKnown] = await db.query("SELECT * FROM technology_known WHERE applicant_id = ?", [id]);
        const [references] = await db.query('SELECT * FROM reference_info WHERE applicant_id = ?', [id]);
        const [locations] = await db.query('SELECT * FROM pref_locations WHERE applicant_id = ?', [id]);
        const [pref] = await db.query("SELECT * FROM preferences WHERE applicant_id = ?", [id]);


        console.log(references, locations, pref);
        

        if (basicInfo.length === 0) return res.status(404).send("Applicant not found");
        education.forEach((edu, id) => {
            console.log("...", edu.course_name);
        });

        work.forEach((work, id) => {
            console.log("...", work.work_from);
        });

        langKnown.forEach((lang, id) => {
            console.log("...", lang);           
        });

        locations_name = [];
        for(const location of locations) {
            loc = await db.query('SELECT * FROM locations WHERE location_id = ?', [location.location_id]); 
            console.log(loc[0]);
            
            locations_name.push(loc[0]);
        };
        console.log(locations_name);
        console.log("Final", locations_name[0].location_name);
       
        

        res.render("update_form", { 
            applicant: basicInfo[0], 
            education, 
            work, 
            langKnown, 
            techKnown, 
            references,
            locations,
            preferences: pref[0] || {} 
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching data");
    }
});

app.post("/update/:id", async (req, res) => {
    const id = req.params.id;
    applicant_id = id.split(':')[1];
    console.log(typeof(applicant_id));
    
    try {
        const { fname, lname, designation, address1, phone, city, state, gender, zipcode, relationship_status, dob } = req.body;

        await db.query(
            `UPDATE basic_info SET first_name=?, last_name=?, designation=?, address1=?, 
             phone=?, city=?, state=?, gender=?, zipcode=?, relationship=?, birth_date=? WHERE applicant_id=?`,
            [fname, lname, designation, address1, phone, city, state, gender, zipcode, relationship_status, dob, parseInt(applicant_id)]
        );
        console.log("basic completed");
        


        await db.query("DELETE FROM education_details WHERE applicant_id = ?", [applicant_id]);
        const courses = req.body['course[]'];
        if (Array.isArray(courses)) {
            for (let i = 0; i < courses.length; i++) {
                await db.query('INSERT INTO education_details (applicant_id, course_name, passing_year, board_university, result) VALUES (?, ?, ?, ?, ?)',
                    [applicant_id, courses[i], req.body['passing_year[]'][i], req.body['university[]'][i], req.body['result[]'][i]]);
            }
        }

        await db.query("DELETE FROM work_details WHERE applicant_id = ?", [applicant_id]);
        const companies = req.body['company_name[]'];
        if (Array.isArray(companies)) {
            for (let i = 0; i < companies.length; i++) {
                await db.query('INSERT INTO work_details (applicant_id, company_name, work_designation, work_from, work_to) VALUES (?, ?, ?, ?, ?)',
                    [applicant_id, companies[i], req.body['designation[]'][i], req.body['from[]'][i], req.body['to[]'][i]]);
            }
        }

        const { notice_period, department, expected_ctc, current_ctc } = req.body;
        await db.query(
            `UPDATE preferences SET notice_period=?, department=?, expected_ctc=?, current_ctc=? WHERE applicant_id=?`,
            [notice_period, department, expected_ctc, current_ctc, applicant_id]
        );

        res.redirect("/display");
    } catch (err) {
        console.error(err);
        res.status(500).send("Update failed: " + err.message);
    }
});


app.get("/delete/:id", async (req, res) => {
    const applicant_id = req.params.id;
    // console.log(id);
    console.log(typeof(applicant_id));
    await db.query(`DELETE FROM basic_info WHERE applicant_id = ?`,[parseInt(applicant_id)]);
    res.redirect("/display");
});


app.get("/print/:applicant_id", async (req, res) => {
    try {
        const id = req.params.applicant_id;

        const [basicInfo] = await db.query("SELECT * FROM basic_info WHERE applicant_id = ?", [id]);
        console.log(basicInfo);
        
        const [education] = await db.query("SELECT * FROM education_details WHERE applicant_id = ?", [id]);
        const [work] = await db.query("SELECT * FROM work_details WHERE applicant_id = ?", [id]);
        const [langKnown] = await db.query("SELECT * FROM language_known WHERE applicant_id = ?", [id]);
        const [techKnown] = await db.query("SELECT * FROM technology_known WHERE applicant_id = ?", [id]);
        const [references] = await db.query('SELECT * FROM reference_info WHERE applicant_id = ?', [id]);
        const [locations] = await db.query('SELECT * FROM pref_locations WHERE applicant_id = ?', [id]);
        const [pref] = await db.query("SELECT * FROM preferences WHERE applicant_id = ?", [id]);


        console.log(references, locations, pref);
        

        if (basicInfo.length === 0) return res.status(404).send("Applicant not found");
        education.forEach((edu, id) => {
            console.log("...", edu.course_name);
        });

        work.forEach((work, id) => {
            console.log("...", work.work_from);
        });

        langKnown.forEach((lang, id) => {
          console.log(lang);
        });

        locations_name = [];
        for(const location of locations) {
            loc = await db.query('SELECT * FROM locations WHERE location_id = ?', [location.location_id]); 
            console.log(loc[0]);
            
            locations_name.push(loc[0]);
        };
        console.log(locations_name);
        console.log("Final", locations_name[0].location_name);
       
        

        res.render("print", { 
            applicant: basicInfo[0], 
            education, 
            work, 
            langKnown, 
            techKnown, 
            references,
            locations,
            preferences: pref[0] || {} 
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching data");
    }
});


app.listen(PORT, () => console.log(`Server Listening on http://localhost:${PORT}`));



