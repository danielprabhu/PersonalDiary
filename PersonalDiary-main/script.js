// --- DOM Elements ---
const notesList = document.getElementById('notes-list');
const newNoteBtn = document.getElementById('new-note-btn');
const saveNoteBtn = document.getElementById('save-note-btn');
const deleteNoteBtn = document.getElementById('delete-note-btn');
const noteTitle = document.getElementById('note-title');
const noteBody = document.getElementById('note-body');

// --- Global State ---
let notes = []; // Array to hold all note objects
let currentNoteId = null; // ID of the currently selected note

// --- Utility Functions ---

/**
 * Loads notes from localStorage and initializes the app.
 */
function loadNotes() {
    const notesJson = localStorage.getItem('personalDiaryNotes');
    notes = notesJson ? JSON.parse(notesJson) : [];
    renderNotesList();

    // Select the first note or create a new one if none exist
    if (notes.length > 0) {
        selectNote(notes[0].id);
    } else {
        newNote();
    }
}

/**
 * Saves the current 'notes' array to localStorage.
 */
function saveNotesToStorage() {
    localStorage.setItem('personalDiaryNotes', JSON.stringify(notes));
}

/**
 * Renders the list of notes in the sidebar.
 */
function renderNotesList() {
    notesList.innerHTML = ''; // Clear existing list
    
    // Sort notes by last modified date (most recent first)
    notes.sort((a, b) => b.modified - a.modified);

    notes.forEach(note => {
        const li = document.createElement('li');
        li.className = 'note-item';
        // Add 'selected' class if it's the active note
        if (note.id === currentNoteId) {
            li.classList.add('selected');
        }
        li.dataset.id = note.id;

        // Display the title and a snippet of the body
        const titleText = note.title || 'Untitled';
        const bodySnippet = note.body.substring(0, 40) + (note.body.length > 40 ? '...' : '');

        li.innerHTML = `
            <h4>${titleText}</h4>
            <p>${bodySnippet || 'No content'}</p>
        `;

        li.addEventListener('click', () => selectNote(note.id));
        notesList.appendChild(li);
    });
}

/**
 * Creates a new, empty note and selects it.
 */
function newNote() {
    // 1. Save the currently open note first (if any)
    if (currentNoteId) {
        saveCurrentNote();
    }

    // 2. Create the new note object
    const newId = Date.now(); // Simple unique ID based on timestamp
    const now = newId;

    const newNote = {
        id: newId,
        title: '',
        body: '',
        created: now,
        modified: now
    };

    notes.unshift(newNote); // Add to the beginning of the array
    saveNotesToStorage();
    selectNote(newId);
}

/**
 * Selects a note by its ID, updating the main editor.
 * @param {number} id - The ID of the note to select.
 */
function selectNote(id) {
    // 1. Save the currently open note before switching
    if (currentNoteId && currentNoteId !== id) {
        saveCurrentNote();
    }

    const note = notes.find(n => n.id === id);
    if (!note) return;

    // 2. Update editor fields
    noteTitle.value = note.title;
    noteBody.value = note.body;
    currentNoteId = id;

    // 3. Update UI (sidebar selection)
    document.querySelectorAll('.note-item').forEach(item => {
        item.classList.remove('selected');
    });
    const selectedItem = document.querySelector(`.note-item[data-id="${id}"]`);
    if (selectedItem) {
        selectedItem.classList.add('selected');
    }
    
    noteBody.focus(); // Focus on the body for immediate writing
}


/**
 * Saves the content from the editor into the current note object.
 */
function saveCurrentNote() {
    if (!currentNoteId) return;

    const noteIndex = notes.findIndex(n => n.id === currentNoteId);

    if (noteIndex > -1) {
        const note = notes[noteIndex];
        
        // Only save if content has changed (or if it's empty but being saved)
        if (note.title !== noteTitle.value || note.body !== noteBody.value) {
            note.title = noteTitle.value.trim();
            note.body = noteBody.value;
            note.modified = Date.now(); // Update modification time
            
            // Re-render the list to update the title/snippet and sort order
            renderNotesList();
            saveNotesToStorage();
            console.log(`Note ${currentNoteId} saved.`);
        }
    }
}

/**
 * Deletes the currently selected note.
 */
function deleteCurrentNote() {
    if (!currentNoteId || !confirm('Are you sure you want to delete this diary entry?')) {
        return;
    }

    notes = notes.filter(n => n.id !== currentNoteId); // Remove the note
    saveNotesToStorage();
    currentNoteId = null;

    // Go to the next note or create a new one
    if (notes.length > 0) {
        selectNote(notes[0].id);
    } else {
        newNote();
    }
}

// --- Event Listeners ---
newNoteBtn.addEventListener('click', newNote);
saveNoteBtn.addEventListener('click', saveCurrentNote);
deleteNoteBtn.addEventListener('click', deleteCurrentNote);

// Auto-save on input change for a smoother experience
noteTitle.addEventListener('input', saveCurrentNote);
noteBody.addEventListener('input', saveCurrentNote);

// Auto-save when the user leaves the page or editor fields (blur event)
noteTitle.addEventListener('blur', saveCurrentNote);
noteBody.addEventListener('blur', saveCurrentNote);
window.addEventListener('beforeunload', saveCurrentNote);


// --- Initialization ---
loadNotes();