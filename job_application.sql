CREATE DATABASE job_application;
USE job_application;

CREATE TABLE basic_info (
	applicant_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    designation VARCHAR(100) NOT NULL,
    email VARCHAR(200) NOT NULL,
    address1  VARCHAR(255) NOT NULL,
    address2 VARCHAR(255),
    phone VARCHAR(25) NOT NULL,
    city VARCHAR(50) NOT NULL,
    state VARCHAR(100) DEFAULT 'Gujarat',
    gender ENUM('Male','Female') DEFAULT 'Male',
    zipcode VARCHAR(10) NOT NULL,
    relationship VARCHAR(200) NOT NULL,
    birth_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_email UNIQUE KEY(email)
);

CREATE TABLE education_details (
	applicant_id INT UNSIGNED NOT NULL,
	education_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    course_name VARCHAR(255) NOT NULL,
    passing_year YEAR NOT NULL,
    board_university VARCHAR(255) NOT NULL,
    result DECIMAL(5,2) NOT NULL,
    CONSTRAINT fk_education_applicant FOREIGN KEY (applicant_id) REFERENCES basic_info(applicant_id) ON DELETE CASCADE,
    CONSTRAINT uk_applicant_course_passing UNIQUE KEY (applicant_id, course_name, passing_year)
);

CREATE TABLE work_details (
	applicant_id INT UNSIGNED NOT NULL,
    work_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(100) NOT NULL,
    work_designation VARCHAR(255) NOT NULL,
    work_from DATE NOT NULL,
    work_to DATE NOT NULL,
    CONSTRAINT fk_work_applicant FOREIGN KEY (applicant_id) REFERENCES  basic_info (applicant_id) ON DELETE CASCADE,
    CONSTRAINT uk_applicant_company_designation UNIQUE KEY(applicant_id, company_name, work_designation)
);

CREATE TABLE languages (
	language_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    language_name VARCHAR (200) NOT NULL,
    CONSTRAINT uk_language_name UNIQUE KEY (language_name)
);

CREATE TABLE language_known (
	applicant_id INT UNSIGNED NOT NULL,
	language_id INT UNSIGNED NOT NULL,
    can_read BOOLEAN DEFAULT FALSE,
    can_write BOOLEAN DEFAULT FALSE,
    can_speak BOOLEAN DEFAULT FALSE,
    CONSTRAINT pk_applicant_language PRIMARY KEY(applicant_id, language_id) ,
    CONSTRAINT fk_language_applicant FOREIGN KEY (applicant_id) REFERENCES basic_info (applicant_id) ON DELETE CASCADE,
    CONSTRAINT fk_language_id FOREIGN KEY (language_id) REFERENCES languages (language_id)
);

CREATE TABLE technologies (
	technology_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    technology_name VARCHAR(255) NOT NULL,
    CONSTRAINT uk_technology_name UNIQUE KEY (technology_name)
);

CREATE TABLE technology_known (
	applicant_id INT UNSIGNED NOT NULL,
    technology_id INT UNSIGNED NOT NULL,
    is_beginner BOOLEAN DEFAULT FALSE,
	is_intermediate BOOLEAN DEFAULT FALSE,
    is_expert BOOLEAN DEFAULT FALSE,
    CONSTRAINT pk_applicant_technology PRIMARY KEY (applicant_id, technology_id),
    CONSTRAINT fk_technology_id FOREIGN KEY (technology_id) REFERENCES technologies (technology_id) ON DELETE CASCADE,
    CONSTRAINT fk_technology_applicant FOREIGN KEY (applicant_id) REFERENCES basic_info (applicant_id) ON DELETE CASCADE
);

CREATE TABLE reference_info (
	applicant_id INT UNSIGNED NOT NULL,
    refer_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    reference_name VARCHAR(255) NOT NULL,
    contact_number VARCHAR(20) NOT NULL,
    relation VARCHAR(20) NOT NULL,
    CONSTRAINT fk_reference_applicant FOREIGN KEY (applicant_id) REFERENCES basic_info(applicant_id) ON DELETE CASCADE
);

CREATE TABLE locations (
	location_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    location_name VARCHAR(255) NOT NULL
);

CREATE TABLE preferences (
	applicant_id INT UNSIGNED NOT NULL,
    department VARCHAR(100) NOT NULL,
    expected_ctc DECIMAL(10,2) NOT NULL,
    current_ctc DECIMAL(10,2) NOT NULL,
    notice_period INT UNSIGNED NOT NULL,    
    CONSTRAINT pk_preference_location_applicant PRIMARY KEY (applicant_id),
    CONSTRAINT fk_preferences_applicant FOREIGN KEY (applicant_id) REFERENCES basic_info(applicant_id) ON DELETE CASCADE
);

CREATE TABLE pref_locations (
	applicant_id INT UNSIGNED NOT NULL,
    location_id INT UNSIGNED NOT NULL,
    CONSTRAINT fk_applicant_location FOREIGN KEY (applicant_id) REFERENCES basic_info(applicant_id) ON DELETE CASCADE,
    CONSTRAINT fk_location_id FOREIGN KEY (location_id) REFERENCES locations (location_id) ON DELETE CASCADE
);

INSERT INTO locations (location_name) VALUES ('Vadodara'), ('Surat'), ('Nadiad');
INSERT INTO languages (language_name) VALUES ('Hindi'), ('English'), ('Gujarati'), ('French');
INSERT INTO technologies (technology_name) VALUES ('PHP'), ('JAVA'), ('Javascript'), ('Dart');

SELECT * FROM basic_info;
SELECT * FROM education_details;
SELECT * FROM work_details;
SELECT * FROM language_known;
SELECT * FROM technology_known;
SELECT * FROM locations;
SELECT * FROM languages;
SELECT * FROM pref_locations;
SELECT * FROM reference_info;
SELECT * FROM preferences;

DELETE FROM basic_info;

UPDATE basic_info SET first_name='Virat' WHERE applicant_id = 51; 
