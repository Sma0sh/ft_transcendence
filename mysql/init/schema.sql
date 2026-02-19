create database webapp;
use webapp;
-- NOT BEING USEED!!!! --
CREATE TABLE workspace
(
id INTEGER AUTO_INCREMENT,
name VARCHAR(255) NOT NULL,
PRIMARY KEY (id)
);

CREATE TABLE role
(
id INTEGER AUTO_INCREMENT,
name VARCHAR(10) NOT NULL,
PRIMARY KEY (id)
);

CREATE TABLE user
(
id INTEGER AUTO_INCREMENT,
name VARCHAR(255) NOT NULL,
email VARCHAR(255) NOT NULL,
password CHAR(10) NOT NULL,
role_id INTEGER,
PRIMARY KEY (id),
FOREIGN KEY (role_id) REFERENCES role(id),
workspace_id INTEGER,
PRIMARY KEY (id),
FOREIGN KEY (workspace_id) REFERENCES workspace(id)
);

CREATE TABLE project
(
id INTEGER AUTO_INCREMENT,
workspace_id INTEGER,
name VARCHAR(255) NOT NULL,
discription TEXT,
created_at  DATETIME NOT NULL,
PRIMARY KEY (id),
FOREIGN KEY (workspace_id) REFERENCES workspace(id)
);

CREATE TABLE project_membership
(
id INTEGER AUTO_INCREMENT,
user_id INTEGER,
project_id INTEGER,
project_role CHAR(11),
PRIMARY KEY (id),
FOREIGN KEY (user_id) REFERENCES user(id),
FOREIGN KEY (project_id) REFERENCES project(id)
);

CREATE TABLE task
(
id INTEGER AUTO_INCREMENT,
project_id INTEGER,
title VARCHAR(255) NOT NULL,
discription TEXT NOT NULL,
start_date DATETIME NOT NULL,
deadline DATETIME NOT NULL,
status CHAR(5),
assignee_id INTEGER,
reporter_id INTEGER,
created_at DATETIME NOT NULL,
updated_at DATETIME,
PRIMARY KEY (id),
FOREIGN KEY (project_id) REFERENCES project(id),
FOREIGN KEY (assignee_id) REFERENCES user(id),
FOREIGN KEY (reporter_id) REFERENCES user(id)
);
