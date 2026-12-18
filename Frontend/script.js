
const API_BASE = "https://student-managementsystem-n1uq.onrender.com/student";

// Store students fetched from the backend
let students = [];

// Load students when the page opens
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    loadStudents();
});


// GET: Fetch all students from Spring Boot
async function loadStudents() {
    const table = document.getElementById("studentTable");

    table.innerHTML = `
        <tr><td colspan="6" class="empty-state">Loading students...</td></tr>
    `;

    try {
       const response = await fetch(API_BASE);

        if (!response.ok) {
            throw new Error("Unable to fetch students");
        }

        students = await response.json();

        updateDashboard();
        updateCourseFilter();
        displayStudents(students);

    } catch (error) {
        table.innerHTML = `
            <tr><td colspan="6" class="empty-state">
                ${error.message}. Check whether Spring Boot is running.
            </td></tr>
        `;
        console.error(error);
    }
}


// Update dashboard statistics
function updateDashboard() {
    document.getElementById("totalStudents").textContent = students.length;

    // In this simple version, all registered students are considered active
    document.getElementById("activeStudents").textContent = students.length;

    // Find unique course names
    const courses = new Set(
        students.map(s => (s.course || "").trim().toLowerCase())
            .filter(Boolean)
    );

    document.getElementById("totalCourses").textContent = courses.size;

    // Count the latest five registrations
    document.getElementById("newStudents").textContent =
        Math.min(students.length, 5);
}


// Populate course dropdown
function updateCourseFilter() {
    const filter = document.getElementById("courseFilter");
    const selectedValue = filter.value;

    const courses = [...new Set(
        students.map(s => s.course).filter(Boolean)
    )].sort();

    filter.innerHTML = '<option value="">All Courses</option>';

    courses.forEach(course => {
        const option = document.createElement("option");
        option.value = course;
        option.textContent = course;
        filter.appendChild(option);
    });

    filter.value = selectedValue;
}


// Display student records
function displayStudents(data) {
    const table = document.getElementById("studentTable");

    document.getElementById("studentCount").textContent =
        `Showing ${data.length} students`;

    if (data.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    No students found.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = "";

    data.forEach(student => {
        const row = document.createElement("tr");

        // Create cells safely using textContent
        const idCell = document.createElement("td");
        idCell.textContent = student.id;

        const nameCell = document.createElement("td");
        const avatar = document.createElement("span");
        avatar.className = "student-avatar";
        avatar.textContent = (student.name || "?").charAt(0).toUpperCase();

        const name = document.createElement("span");
        name.className = "student-name";
        name.textContent = student.name;

        nameCell.append(avatar, name);

        const emailCell = document.createElement("td");
        emailCell.textContent = student.email;

        const courseCell = document.createElement("td");
        courseCell.textContent = student.course;

        const phoneCell = document.createElement("td");
        phoneCell.textContent = student.phone;

        const actionCell = document.createElement("td");

        // Edit button
        const editButton = document.createElement("button");
        editButton.className = "action-btn edit-action";
        editButton.innerHTML = '<i class="fa-solid fa-pen"></i>';
        editButton.title = "Edit student";
        editButton.addEventListener("click", () => editStudent(student.id));

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-action";
        deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';
        deleteButton.title = "Delete student";
        deleteButton.addEventListener("click", () => deleteStudent(student.id));

        actionCell.append(editButton, deleteButton);

        row.append(
            idCell,
            nameCell,
            emailCell,
            courseCell,
            phoneCell,
            actionCell
        );

        table.appendChild(row);
    });
}


// Open modal for adding a student
function openModal() {
    document.getElementById("studentForm").reset();
    document.getElementById("studentId").value = "";

    document.getElementById("modalTitle").textContent = "Add New Student";
    document.getElementById("saveBtn").textContent = "Save Student";

    document.getElementById("studentModal").classList.add("show");
}


// Close modal
function closeModal() {
    document.getElementById("studentModal").classList.remove("show");
}


// Save or update student
document.getElementById("studentForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const id = document.getElementById("studentId").value;

    const student = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        course: document.getElementById("course").value.trim(),
        phone: document.getElementById("phone").value.trim()
    };

    const saveButton = document.getElementById("saveBtn");
    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        // Use POST for new students and PUT for existing students
        const response = await fetch(
            id ? `${API_BASE}/${id}` : API_BASE,
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(student)
            }
        );

        if (!response.ok) {
            throw new Error("Unable to save student");
        }

        closeModal();
        await loadStudents();

        alert(id ? "Student updated successfully!" :
            "Student added successfully!");

    } catch (error) {
        alert(error.message);
        console.error(error);
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = id ? "Update Student" : "Save Student";
    }
});


// Edit student details
function editStudent(id) {
    const student = students.find(s => s.id === id);

    if (!student) return;

    document.getElementById("studentId").value = student.id;
    document.getElementById("name").value = student.name;
    document.getElementById("email").value = student.email;
    document.getElementById("course").value = student.course;
    document.getElementById("phone").value = student.phone;

    document.getElementById("modalTitle").textContent = "Update Student";
    document.getElementById("saveBtn").textContent = "Update Student";

    document.getElementById("studentModal").classList.add("show");
}


// Delete student
async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete student");
        }

        await loadStudents();

        alert("Student deleted successfully!");

    } catch (error) {
        alert(error.message);
    }
}


// Search and course filter
function filterStudents() {
    const searchValue =
        document.getElementById("searchInput").value.toLowerCase();

    const selectedCourse =
        document.getElementById("courseFilter").value;

    const filtered = students.filter(student => {
        const matchesSearch =
            (student.name || "").toLowerCase().includes(searchValue) ||
            (student.email || "").toLowerCase().includes(searchValue);

        const matchesCourse =
            !selectedCourse || student.course === selectedCourse;

        return matchesSearch && matchesCourse;
    });

    displayStudents(filtered);
}


// Search input event
document.getElementById("searchInput").addEventListener("input", filterStudents);

// Course filter event
document.getElementById("courseFilter").addEventListener("change", filterStudents);


// Toggle sidebar on mobile
function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
}
