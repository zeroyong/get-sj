CREATE TABLE Task (
  task_id INT PRIMARY KEY,
  task_name VARCHAR(100) NOT NULL,
  project_id INT NOT NULL,
  level_id INT NOT NULL,
  status_id INT NOT NULL,
  executor_id INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  description TEXT,
  CONSTRAINT fk_project_id FOREIGN KEY (project_id) REFERENCES Project(project_id),
  CONSTRAINT fk_executor_id FOREIGN KEY (executor_id) REFERENCES Employee(employee_id),
  CONSTRAINT fk_level_id FOREIGN KEY (level_id) REFERENCES Level(level_id),
  CONSTRAINT fk_status_id FOREIGN KEY (status_id) REFERENCES Status(status_id)
);