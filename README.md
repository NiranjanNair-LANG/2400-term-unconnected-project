TaskMate-AI
Website that tracks tasks and sends reminders.

Tools used: Codex, ChatGPT, FLUX.1 [dev]

Prompt used to generate image: 
Create a modern, minimalist logo for a productivity and task management web application called "TaskMate AI".  The logo should combine a simple checkmark with a subtle AI sparkle or calendar symbol.  Use a clean, friendly, professional SaaS design.  Color palette: soft lavender, deep purple, white, and a small amount of light blue.  Use simple geometric shapes, rounded edges, and a flat vector illustration style.  The logo should be recognizable at small sizes and work on both light and dark backgrounds.  Include the text "TaskMate AI" in a clean, modern sans-serif font.  Avoid complex details, gradients that reduce readability, and unnecessary decorations.  Create a polished app logo suitable for a website and favicon.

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

    I want to add an AI Task Breakdown Generator to my TaskMate AI dashboard using Hugging Face.



    The purpose is to help users divide large tasks into smaller, actionable steps.



    Example: User input: "Prepare for my final exam."



    Expected AI output:

    - Review lecture notes.
    - Create a study schedule.
    - Review important chapters.
    - Complete practice questions.
    - Take a practice exam.

    Requirements:

    1. Use the pre-existing ai-card's input area and button.
    2. Connect the feature to my chosen Hugging Face model or Space.
    3. Return a list of clear, actionable subtasks.
    4. Display the generated subtasks in a visually appealing format.
    5. Allow users to add generated subtasks to their task list.
    6. Include loading indicators and error messages.
    7. Keep the existing website design.

    Use a backend endpoint for requests requiring a private Hugging Face token. Never expose API tokens in browser JavaScript.



    Do not invent an API endpoint. Ask me for the Hugging Face model or Space URL and its API documentation before implementing the connection.



    Explain how the integration works and how I can test it.

- Nothing yet...?

    Use the [https://huggingface.co/spaces/BlinkDL/RWKV-Gradio-1](https://huggingface.co/spaces/BlinkDL/RWKV-Gradio-1) space. The API Documentation is as follows;

    # JavaScript API documentation for BlinkDL/RWKV-Gradio-1
    API Endpoints: 2

    1. Install the JavaScript client [docs](https://www.gradio.app/guides/getting-started-with-the-js-client) if you don't already have it installed. 

    ```bash
    npm i -D @gradio/client
    ```

    2. Find the API endpoint below corresponding to your desired function in the app. Copy the code snippet, replacing the placeholder values with your own input data. If this is a private Space, you may need to pass your Hugging Face token as well. [Read more](https://www.gradio.app/guides/getting-started-with-the-js-client#connecting-to-a-hugging-face-space).

    ### API Name: /evaluate


    ```javascript
    import { Client } from "@gradio/client";

    const client = await Client.connect("BlinkDL/RWKV-Gradio-1");
    const result = await client.predict("/evaluate", {
            ctx: "User: write python simulation of SpaceX mars landing

    Assistant: <think></think",
            token_count: 500,
            batch_size: 8,
            temperature: 1.0,
            top_p: 0.5,
            presencePenalty: 1,
            countPenalty: 0.1,
            penalty_decay: 0.99,
    });

    console.log(result.data);
    ```

    Accepts 8 parameters:

    ctx:
    - Type: string
    - Default: "User: write python simulation of SpaceX mars landing

    Assistant: <think></think"
    - The input value that is provided in the Prompt Textbox component. 

    token_count:
    - Type: number
    - Default: 500
    - The input value that is provided in the Max Tokens Slider component. 

    batch_size:
    - Type: number
    - Default: 8
    - The input value that is provided in the Batch Size Slider component. 

    temperature:
    - Type: number
    - Default: 1
    - The input value that is provided in the Temperature Slider component. 

    top_p:
    - Type: number
    - Default: 0.5
    - The input value that is provided in the Top P Slider component. 

    presencePenalty:
    - Type: number
    - Default: 1
    - The input value that is provided in the Presence Penalty Slider component. 

    countPenalty:
    - Type: number
    - Default: 0.1
    - The input value that is provided in the Count Penalty Slider component. 

    penalty_decay:
    - Type: number
    - Default: 0.99
    - The input value that is provided in the Penalty Decay Slider component. 

    Returns 1 element:

    - Type: string
    - The output value that appears in the "Output" Textbox component.


    ### API Name: /lambda


    ```javascript
    import { Client } from "@gradio/client";

    const client = await Client.connect("BlinkDL/RWKV-Gradio-1");
    const result = await client.predict("/lambda", {
            x: 0,
    });

    console.log(result.data);
    ```

    Accepts 1 parameter:

    x:
    - Type: any
    - Required
    - The input value that is provided in the Example Instructions Dataset component. 

    Returns list of 8 elements:

    [0]: - Type: string
    - The output value that appears in the "Prompt" Textbox component.

    [1]: - Type: number
    - The output value that appears in the "Max Tokens" Slider component.

    [2]: - Type: number
    - The output value that appears in the "Batch Size" Slider component.

    [3]: - Type: number
    - The output value that appears in the "Temperature" Slider component.

    [4]: - Type: number
    - The output value that appears in the "Top P" Slider component.

    [5]: - Type: number
    - The output value that appears in the "Presence Penalty" Slider component.

    [6]: - Type: number
    - The output value that appears in the "Count Penalty" Slider component.

    [7]: - Type: number
    - The output value that appears in the "Penalty Decay" Slider component.\

- Now works only with Blaze plan.

    Can this be made to work without artifactregistry.googleapis.com? I don't have a Blaze plan

- The dashboard calls the public BlinkDL/RWKV-Gradio-1 Space directly through the Gradio JavaScript client. No Firebase Cloud Function, Artifact Registry, Blaze plan, or Hugging Face token is needed for this public Space. Sign in and use the dashboard AI card to request a breakdown; add returned steps to save them to the current user's Firestore tasks. The public Space may have availability or rate limits.


How to run: well you'd probably need to set a firebase.js file with the api key for firestore and authentication on there, other than that i can't give a very good description because of procrastination