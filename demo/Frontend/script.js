
const API_URL = "http://localhost:8081/api/certificates";

const form = document.getElementById("certificateForm");
const tableBody = document.getElementById("certificateTableBody");
const formMessage = document.getElementById("formMessage");

let certificates = [];

// Display message
function showMessage(message, isError = false) {
    formMessage.textContent = message;
    formMessage.classList.toggle("error", isError);
}

// Format date
function formatDate(date) {
    if (!date) return "—";

    return new Date(date + "T00:00:00")
        .toLocaleDateString("en-IN");
}

// Load all certificates (GET)
async function loadCertificates() {

    document.getElementById("loading").hidden = false;
    document.getElementById("errorBox").hidden = true;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch certificates");
        }

        certificates = await response.json();

        displayCertificates(certificates);

        document.getElementById("totalCount").textContent =
            certificates.length;

        const dates = certificates
            .map(c => c.issueDate)
            .filter(Boolean)
            .sort();

        document.getElementById("latestDate").textContent =
            dates.length ? formatDate(dates[dates.length - 1]) : "—";

        document.getElementById("loading").hidden = true;

    } catch (error) {

        document.getElementById("loading").hidden = true;

        const errorBox = document.getElementById("errorBox");
        errorBox.textContent =
            error.message +
            ". Check whether Spring Boot is running and CORS is enabled.";

        errorBox.hidden = false;
    }
}

// Display certificates
function displayCertificates(data) {

    tableBody.innerHTML = "";

    const tableWrap = document.getElementById("tableWrap");
    const noResults = document.getElementById("noResults");

    if (data.length === 0) {
        tableWrap.hidden = true;
        noResults.hidden = false;
        return;
    }

    noResults.hidden = true;
    tableWrap.hidden = false;

    data.forEach(certificate => {

        const row = document.createElement("tr");

        const values = [
            certificate.certificateNumber,
            certificate.studentName,
            certificate.courseName,
            certificate.issueDate,
            certificate.grade
        ];

        const safe = value => String(value ?? "—")
            .replace(/[&<>"']/g, char => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[char]);

        row.innerHTML = `
            <td>
                <span class="cert-number">
                    ${safe(values[0])}
                </span>
            </td>

            <td>
                <span class="student">
                    ${safe(values[1])}
                </span>

                <span class="course">
                    ${safe(values[2])}
                </span>
            </td>

            <td>${formatDate(values[3])}</td>

            <td>
                <span class="grade-pill">
                    ${safe(values[4])}
                </span>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

// Add certificate (POST)
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const certificate = {

        certificateNumber:
            document.getElementById("certificateNumber").value.trim(),

        studentName:
            document.getElementById("studentName").value.trim(),

        courseName:
            document.getElementById("courseName").value.trim(),

        certificateType:
            document.getElementById("certificateType").value.trim(),

        issueDate:
            document.getElementById("issueDate").value,

        grade:
            document.getElementById("grade").value.trim(),

        issuedBy:
            document.getElementById("issuedBy").value.trim()
    };

    const button = document.getElementById("submitButton");

    button.disabled = true;
    button.textContent = "Saving...";

    try {

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(certificate)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "Failed to save certificate");
        }

        showMessage("Certificate added successfully!");

        form.reset();

        await loadCertificates();

    } catch (error) {

        showMessage(error.message, true);

    } finally {

        button.disabled = false;
        button.textContent = "Save Certificate →";
    }
});

// Search certificates
document.getElementById("searchInput")
    .addEventListener("input", function() {

        const searchValue = this.value.toLowerCase();

        const filtered = certificates.filter(certificate => {

            return (
                (certificate.studentName || "")
                    .toLowerCase().includes(searchValue) ||

                (certificate.certificateNumber || "")
                    .toLowerCase().includes(searchValue) ||

                (certificate.courseName || "")
                    .toLowerCase().includes(searchValue)
            );
        });

        displayCertificates(filtered);
    });

// Refresh button
document.getElementById("refreshButton")
    .addEventListener("click", loadCertificates);

// Initial loading
loadCertificates();
