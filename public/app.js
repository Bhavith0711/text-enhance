// Paste your firebaseConfig here
const firebaseConfig = {
    apiKey: "AIzaSyAH5jdQYKHAVBTz8nO5Ix5xAJd9svV-Ds0",
    authDomain: "story-enhance-b7ec1.firebaseapp.com",
    databaseURL: "https://story-enhance-b7ec1-default-rtdb.firebaseio.com",
    projectId: "story-enhance-b7ec1",
    storageBucket: "story-enhance-b7ec1.firebasestorage.app",
    messagingSenderId: "743894145264",
    appId: "1:743894145264:web:74428c8a73ab5a1ea7ca35",
    measurementId: "G-9YK1XF357T"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// NEW: Reference the main 'stories' node
const storiesRef = database.ref('stories');

// Get references to HTML elements
const createStoryForm = document.getElementById('create-story-form');
const storyTitleInput = document.getElementById('story-title-input');
const storiesListEl = document.getElementById('stories-list');

// --- 1. CREATE A NEW STORY ---
createStoryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = storyTitleInput.value.trim();
    if (title) {
        // Push a new story object to the 'stories' node
        storiesRef.push({
            title: title,
            content: `The story of "${title}" begins...` // Start with some initial content
        });
        storyTitleInput.value = ''; // Clear the input
    }
});

// --- 2. DISPLAY ALL STORIES (LISTENER) ---
storiesRef.on('value', (snapshot) => {
    storiesListEl.innerHTML = ''; // Clear the list before re-rendering
    const allStories = snapshot.val();

    if (allStories) {
        // Loop through each story from the database
        for (const storyId in allStories) {
            const storyData = allStories[storyId];
            
            // Create the HTML card for the story
            const card = document.createElement('div');
            card.classList.add('story-card');
            card.innerHTML = `
                <h3>${storyData.title}</h3>
                <div class="story-content">${storyData.content || 'This story is empty.'}</div>
                <form class="add-sentence-form" data-story-id="${storyId}">
                    <input type="text" class="sentence-input" placeholder="Add to this story..." required>
                    <button type="submit">Add</button>
                </form>
                <button class="clear-btn" data-story-id="${storyId}">Clear Story</button>
            `;
            storiesListEl.appendChild(card);
        }
    } else {
        storiesListEl.innerHTML = '<p>No stories yet. Create the first one!</p>';
    }
});

// --- 3. HANDLE INTERACTIONS (UPDATING AND CLEARING) ---
// We use one event listener on the whole list to handle all button clicks inside it.
storiesListEl.addEventListener('click', (e) => {
    // Check if a 'Clear Story' button was clicked
    if (e.target.classList.contains('clear-btn')) {
        const storyId = e.target.dataset.storyId;
        if (confirm("Are you sure you want to clear this story's content?")) {
            // Remove just the content of the specific story
            database.ref(`stories/${storyId}/content`).remove();
        }
    }
});

storiesListEl.addEventListener('submit', (e) => {
    e.preventDefault();
    // Check if a form for adding text was submitted
    if (e.target.classList.contains('add-sentence-form')) {
        const storyId = e.target.dataset.storyId;
        const inputEl = e.target.querySelector('.sentence-input');
        const newText = inputEl.value.trim();

        if (newText) {
            const specificStoryRef = database.ref(`stories/${storyId}/content`);
            // Get the current content, append the new text, and set it back
            specificStoryRef.once('value').then((snapshot) => {
                const currentContent = snapshot.val() || "";
                const updatedContent = currentContent ? `${currentContent} ${newText}` : newText;
                specificStoryRef.set(updatedContent);
            });
            inputEl.value = '';
        }
    }
});