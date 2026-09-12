package com.taskcanvas.taskcanvas_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class TaskcanvasBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(TaskcanvasBackendApplication.class, args);
	}

}
