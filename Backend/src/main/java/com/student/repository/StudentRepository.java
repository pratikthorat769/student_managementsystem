package com.student.repository;

import com.student.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;

// JpaRepository provides built-in CRUD operations
public interface StudentRepository extends JpaRepository<Student, Long> {

}