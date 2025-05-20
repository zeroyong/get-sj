USE proj_management_db;

CREATE TABLE Project (
  project_id INT PRIMARY KEY,
  project_name VARCHAR(50) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  description TEXT,
  manager_id INT NOT NULL,
  CONSTRAINT fk_manager_id FOREIGN KEY (manager_id) REFERENCES Employee(employee_id)
);