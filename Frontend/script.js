const API_BASE = "https://student-managementsystem-n1uq.onrender.com/api/students";

let students = [];


// Page Load
document.addEventListener("DOMContentLoaded", () => {

    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    document.getElementById("studentForm").addEventListener("submit", saveStudent);

    document.getElementById("searchInput").addEventListener("input", filterStudents);

    document.getElementById("courseFilter").addEventListener("change", filterStudents);

    loadStudents();
});


// GET ALL STUDENTS
async function loadStudents() {

    const table = document.getElementById("studentTable");

    table.innerHTML = `
        <tr>
            <td colspan="6" class="empty-state">Loading students...</td>
        </tr>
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
            <tr>
                <td colspan="6" class="empty-state">
                    ${error.message}
                </td>
            </tr>
        `;

        console.error(error);
    }
}


// DASHBOARD STATISTICS
function updateDashboard() {

    document.getElementById("totalStudents").textContent = students.length;

    document.getElementById("activeStudents").textContent = students.length;

    const courses = new Set(
        students.map(s => (s.course || "").trim().toLowerCase())
            .filter(Boolean)
    );

    document.getElementById("totalCourses").textContent = courses.size;

    document.getElementById("newStudents").textContent =
        Math.min(students.length, 5);
}


// COURSE FILTER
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


// DISPLAY STUDENTS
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

        // EDIT BUTTON
        const editButton = document.createElement("button");

        editButton.className = "action-btn edit-action";
        editButton.innerHTML = '<i class="fa-solid fa-pen"></i>';
        editButton.title = "Edit student";

        editButton.addEventListener("click", () => {
            editStudent(student.id);
        });


        // DELETE BUTTON
        const deleteButton = document.createElement("button");

        deleteButton.className = "action-btn delete-action";
        deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';
        deleteButton.title = "Delete student";

        deleteButton.addEventListener("click", () => {
            deleteStudent(student.id);
        });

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


// OPEN ADD MODAL
function openModal() {

    document.getElementById("studentForm").reset();

    document.getElementById("studentId").value = "";

    document.getElementById("modalTitle").textContent = "Add New Student";

    document.getElementById("saveBtn").textContent = "Save Student";

    document.getElementById("studentModal").classList.add("show");
}


// CLOSE MODAL
function closeModal() {

    document.getElementById("studentModal").classList.remove("show");
}


// ADD OR UPDATE STUDENT
async function saveStudent(event) {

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

            const errorMessage = await response.text();

            throw new Error(errorMessage || "Unable to save student");
        }

        closeModal();

        await loadStudents();

        alert(
            id
                ? "Student updated successfully!"
                : "Student added successfully!"
        );

    } catch (error) {

        alert(error.message);

        console.error(error);

    } finally {

        saveButton.disabled = false;

        saveButton.textContent = id ? "Update Student" : "Save Student";
    }
}


// EDIT STUDENT
function editStudent(id) {

    const student = students.find(s => String(s.id) === String(id));

    if (!student) return;

    document.getElementById("studentId").value = student.id;

    document.getElementById("name").value = student.name || "";

    document.getElementById("email").value = student.email || "";

    document.getElementById("course").value = student.course || "";

    document.getElementById("phone").value = student.phone || "";

    document.getElementById("modalTitle").textContent = "Update Student";

    document.getElementById("saveBtn").textContent = "Update Student";

    document.getElementById("studentModal").classList.add("show");
}


// DELETE STUDENT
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

        console.error(error);
    }
}


// SEARCH AND COURSE FILTER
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


// SIDEBAR TOGGLE
function toggleSidebar() {

    document.getElementById("sidebar").classList.toggle("open");
}