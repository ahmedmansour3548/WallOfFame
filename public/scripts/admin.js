const addNewMemberBtn = document.getElementById('addNewMember');
const overlay = document.getElementById('overlay');
const formPopup = document.getElementById('newMemberForm');
const closeFormBtn = document.getElementById('closeForm');
const memberForm = document.getElementById('new-member');
const formTitle = document.getElementById('formTitle'); // Reference to the title
const membersTableBody = document.getElementById('membersTableBody');

// Map model param JSON to HTML content
const serializeModelParam = (model) => {
  if (!model || typeof model !== 'object') return '';
  return Object.entries(model)
    .map(([key, value]) => `${key}: ${value}`)
    .join('<br>');
};

// Map HTML content to model param JSON
const deserializeModelParam = (param) => Object.fromEntries(
    param.split(/\r\n|\n|\r/)
    .map((prop) => prop.split(': ')));

// Show the form popup
addNewMemberBtn.addEventListener('click', () => {
    formTitle.innerText = 'Add New Member';
    memberForm.action = `/admin/actions/new`
    memberForm.reset(); // Clear form fields
    overlay.style.display = 'block';
    formPopup.style.display = 'block';
});

// Hide the form popup
closeFormBtn.addEventListener('click', () => {
    overlay.style.display = 'none';
    formPopup.style.display = 'none';
});

// ———————————————————————————————————————————————————————————————
// Populate the table on page load
// ———————————————————————————————————————————————————————————————
async function fetchMembers() {
  try {
    const response = await fetch('/members/');
    if (!response.ok) {
      throw new Error(`Error: ${response.status}`);
    }

    // 1. Grab raw payload
    const payload = await response.json();
    console.log('Raw /members/ payload:', payload);

    // 2. Drill into the real array:
    let members;
    if (Array.isArray(payload)) {
      // the API returned a bare array
      members = payload;
    } else if (Array.isArray(payload.params)) {
      // wrapped in { params: [...] }
      members = payload.params;
    } else {
      console.error('Unexpected shape for members payload:', payload);
      return;
    }

    // 3. Populate table
    membersTableBody.innerHTML = '';
    members.forEach(({ member, model }) => {
      const row = document.createElement('tr');
      const modelDetails = serializeModelParam(model);

      row.innerHTML = `
        <td>${member.labID    || ''}</td>
        <td>${member.name     || ''}</td>
        <td>${member.role     || ''}</td>
        <td>
          <a href="${member.link || '#'}" target="_blank">
            ${member.link || ''}
          </a>
        </td>
        <td>${member.startYear|| ''}</td>
        <td>${member.endYear  || 'Present'}</td>
        <td>${member.note     || ''}</td>
        <td>${member.audioFile|| ''}</td>
        <td>${model?.name     || ''}</td>
        <td>${modelDetails}</td>
        <td>
          <button class="btn-edit"   onclick="editMember(this)">Edit</button>
          <button class="btn-delete" onclick="deleteMember(this)">Delete</button>
        </td>
      `;

      row.dataset.index = member.labID;
      membersTableBody.appendChild(row);
    });

  } catch (error) {
    console.error('Failed to fetch members:', error);
  }
}

document.addEventListener('DOMContentLoaded', fetchMembers);





// Delete a member
async function deleteMember(button) {
    const row = button.parentElement.parentElement;
    const labID = row.children[0].innerText; 
    const memberIndex = row.dataset.index;
    const confirmation = confirm(`Are you sure you want to delete member with Lab ID: ${labID}?`);
    if (confirmation) {
        // Send delete request to server
        try {
            const response = await fetch(`/admin/actions/${memberIndex}`, { method: "DELETE" });
            if (!response.ok) {
                throw new Error(`Error: ${response.status}`);
            }
            row.remove();
        } catch (error) {
            console.error('Failed to delete members:', error);
            return;
        }
    }
}

// Edit a member
function editMember(button) {
    const row = button.parentElement.parentElement; // Get the row to edit
    const labID = row.children[0].innerText;
    const name = row.children[1].innerText;
    const role = row.children[2].innerText;
    const link = row.children[3].children[0].href;
    const startYear = row.children[4].innerText;
    const endYear = row.children[5].innerText;
    const note = row.children[6].innerText;
    //const modelFile = row.children[7].innerText;
    //const audioFile = row.children[8].innerText;
    const modelParameters = row.children[9].innerText;

    // Populate form fields with existing data
    document.getElementById('labID').value = labID;
    document.getElementById('name').value = name;
    document.getElementById('role').value = role;
    document.getElementById('link').value = link;
    document.getElementById('startYear').value = startYear;
    document.getElementById('endYear').value = endYear === 'Present' ? '' : endYear;
    document.getElementById('note').value = note;
    //document.getElementById('modelFile').value = modelFile;
    //document.getElementById('audioFile').value = audioFile;
    document.getElementById('modelParams').value = modelParameters;

    formTitle.innerText = 'Edit Member';
    memberForm.action = `/admin/actions/${labID}`

    // Show the form popup
    overlay.style.display = 'block';
    formPopup.style.display = 'block';
}

// Load data on page load
document.addEventListener('DOMContentLoaded', fetchMembers);

const errorText = document.getElementById('errorText');

// Handle form submission
memberForm.addEventListener('submit', async (event) => {
    event.preventDefault(); // Prevent default form submission behavior
    errorText.textContent = ''; // Clear any previous errors

    const formData = new FormData(memberForm);
    const formParam = formData.get("modelParams");
    if (formParam != "") {
        console.log("Deserializing");
        formData.set("modelParams", JSON.stringify(deserializeModelParam(formParam)));
    }

    try {
        const response = await fetch(memberForm.action, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.log(errorData);
            throw new Error(errorData.message || `Error: ${response.statusText}`);
        }

        // If the form submission is successful
        overlay.style.display = 'none';
        formPopup.style.display = 'none';
        await fetchMembers(); // Refresh the member table
    } catch (error) {
        // Display the error message in the errorText <p> tag
        errorText.textContent = error.message;
        errorText.style.color = 'red';
    }
});

