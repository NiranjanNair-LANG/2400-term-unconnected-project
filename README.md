TaskMate-AI
Website that tracks tasks and sends reminders.

Tools used: Codex, ChatGPT, FLUX.1 [dev]

One major ChatGPT prompt used: I have this following project for my AI design tools class, give me a step by step plan and prompts to complete it.
My idea is to have a to do list website that sends email reminders.

AI Web Project Requirements... (Entire requirements pdf, scrubbed of identifying information)

Codex prompts used:

    I am building a beginner-friendly AI-powered to-do list website called TaskMate AI for my AI Design Tools class.



    I want to build it using HTML, CSS, and vanilla JavaScript.



    Before writing any code, help me plan the project structure.



    The website must have three pages:

    1. Login and Sign Up page.
    2. Main Task Dashboard.
    3. Contact page.

    The project will use:

    - Firebase Authentication for user registration and login.
    - Firebase Firestore to save user information and tasks.
    - Hugging Face for an AI feature that breaks large tasks into smaller steps.
    - n8n for optional automated email reminders.
    - Git and GitHub for version control.

    Create a clean, organized folder structure suitable for a beginner.



    Separate HTML, CSS, and JavaScript files. Include a README.md file.



    Do not build the entire website yet. First explain the purpose of each file and wait for me to approve the structure.

- Primed it, I assume, I'm rushing this

    Build the Login and Sign Up page for my TaskMate AI website.



    Use HTML, CSS, and vanilla JavaScript.



    Requirements:

    - Display my TaskMate AI logo at the top.
    - Create a modern, professional, minimal design.
    - Use a light lavender and white color palette with purple buttons.
    - Include an email input.
    - Include a password input.
    - Include a Login button.
    - Include a Sign Up option for new users.
    - Include a way to switch between Login and Sign Up forms.
    - Include basic client-side input validation.
    - Include helpful error message areas.
    - Make the page responsive on desktop, tablet, and mobile.

    Do not implement Firebase yet. Focus on the design and front-end interactions.



    Use the existing project folder structure and explain which files you created or changed.

- self explanatory

    Create the main dashboard for my TaskMate AI to-do list website.



    Use HTML, CSS, and vanilla JavaScript.



    Design requirements:

    - Modern productivity dashboard.
    - Light lavender and white background.
    - Purple primary buttons.
    - Display the TaskMate AI logo.
    - Include a sidebar or navigation menu.
    - Include a welcome message for the logged-in user.
    - Include task statistics: Total Tasks, Completed Tasks, and Pending Tasks.
    - Include a task creation form with:
    - Task title.
    - Task description.
    - Due date.
    - Due time.
    - Email reminder option.
    - Display tasks as clean cards.
    - Add buttons to edit, delete, and complete tasks.
    - Add filters for All, Pending, and Completed tasks.
    - Include an AI task breakdown section.
    - Add a logout button.
    - Make everything responsive.

    Use sample tasks for now. Do not connect Firebase or Hugging Face yet.



    Keep the code organized and explain how the different sections work.

- self explanatory

    Create the Contact page for my TaskMate AI website using...

- created the contacts page.

    Now integrate Firebase Authentication into my existing TaskMate AI project.



    I have already created a Firebase project and enabled Email/Password authentication.



    Use Firebase's modular JavaScript SDK.



    Requirements:

    1. Create or update firebase.js to initialize Firebase.
    2. Use my Firebase web configuration, which I will provide separately.
    3. Connect the Login form to Firebase signInWithEmailAndPassword.
    4. Connect the Sign Up form to Firebase createUserWithEmailAndPassword.
    5. Add logout functionality.
    6. Display clear success and error messages.
    7. Redirect authenticated users to dashboard.html.
    8. Redirect unauthenticated users away from dashboard.html to index.html.
    9. Use Firebase onAuthStateChanged to monitor authentication state.

    Do not store passwords in Firestore or anywhere else in my application.



    Do not rewrite the entire project. Preserve the existing design and functionality.



    Explain which Firebase settings and files I need to configure manually.

- Made logging in and signing in work. Tasks still didn't save.

    Now connect the TaskMate AI dashboard to Firebase Firestore.



    Requirements:

    1. Allow authenticated users to add tasks.
    2. Save each task under users/{uid}/tasks.
    3. Allow users to edit their tasks.
    4. Allow users to delete their tasks.
    5. Allow users to mark tasks as completed or pending.
    6. Display tasks from Firestore instead of sample data.
    7. Add filters for All, Pending, and Completed.
    8. Display task statistics dynamically.
    9. Save task titles, descriptions, due dates, due times, reminder preferences, and reminder status.
    10. Make sure users can only read, update, and delete their own tasks.

    Use the Firebase modular SDK.



    Preserve the existing dashboard design and explain how to test each feature.

- Tasks now save.
